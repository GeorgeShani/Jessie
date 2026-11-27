import { ChannelType, type Message } from "discord.js";
import { runTracked } from "../../ai/tracked.ts";
import { buildTutorInput, type ContextLine } from "../../ai/prompts.ts";
import { repoTools } from "../../ai/tools.ts";
import type { Ctx } from "../../core/context.ts";
import { parseRepoUrl, type RepoRef } from "../../ai/github.ts";
import { normalizeName } from "../../server/names.ts";
import { resolveSession } from "../../workshop/sessions.ts";
import { aiGate } from "../shared/ai-gate.ts";
import { e, emojiId } from "../shared/emojis.ts";
import { explainError, replyToMessage } from "../shared/reply.ts";

/**
 * Where Jessie answers: anywhere people can talk. That is every text channel, the text chat
 * of voice rooms, and every thread (a student's #homework post additionally enables the
 * pre-check). The one exception is the read-only channels (announcements, faq, start-here),
 * where only she and you can post anyway.
 */
function allowedPlace(ctx: Ctx, message: Message): { homework: boolean } | undefined {
  const channel = message.channel;
  const name = (n: string) => normalizeName(n);
  if (channel.isThread()) {
    const parent = channel.parent;
    const inHomework =
      parent?.type === ChannelType.GuildForum && name(parent.name) === name(ctx.config.channels.homework);
    return { homework: inHomework };
  }
  const answerable = [ChannelType.GuildText, ChannelType.GuildVoice, ChannelType.GuildStageVoice];
  if (!answerable.includes(channel.type) || !("name" in channel) || !channel.name) return undefined;

  const readOnly = ctx.config.categories
    .flatMap((c) => c.channels)
    .filter((c) => c.readOnly)
    .map((c) => name(c.name));
  return readOnly.includes(name(channel.name)) ? undefined : { homework: false };
}

// ───────────────────────── being addressed ─────────────────────────

/** A typed "@Jessie" that was never picked from Discord's autocomplete, so it isn't a real mention. */
const TYPED_MENTION = /(^|[\s(])@jessie\b/i;

export type Addressing = "mention" | "role" | "text" | "reply";

/**
 * Whether a message is meant for Jessie, and how. All four count:
 *  - mention: a real @Jessie (the bot user);
 *  - role:    the "Jessie" ROLE, which Discord's autocomplete lists right next to the bot;
 *  - text:    "@Jessie" typed without choosing from the list;
 *  - reply:   a reply to one of her plain-text answers (including /ask), no mention needed.
 */
export function addressedTo(opts: {
  content: string;
  userMentioned: boolean;
  /** IDs of Jessie's own (bot-managed) roles. */
  roleIds: readonly string[];
  /** The message being replied to, if any. */
  parent: ChainMessage | null;
  botId: string;
}): Addressing | undefined {
  if (opts.userMentioned) return "mention";
  if (opts.roleIds.some((id) => opts.content.includes(`<@&${id}>`))) return "role";
  if (TYPED_MENTION.test(opts.content)) return "text";
  if (isReplyToJessieAnswer(opts.parent, opts.botId)) return "reply";
  return undefined;
}

/** The question without the "@Jessie" part, however it was written. */
export function stripAddress(content: string, botId: string, roleIds: readonly string[]): string {
  let text = content.replace(new RegExp(`<@!?${botId}>`, "g"), "");
  for (const id of roleIds) text = text.split(`<@&${id}>`).join("");
  return text
    .replace(/(^|[\s(])@jessie\b/gi, "$1")
    .replace(/^[\s,:;\-–—]+/, "") // "@Jessie, why..." → "why..."
    .trim();
}

// ───────────────────────── reply chains ─────────────────────────

/** The few parts of a Discord message we read, so this can be tested without Discord. */
export type ChainMessage = {
  id: string;
  author: { id: string; bot: boolean; username: string };
  member?: { displayName: string } | null;
  content: string;
  /** `data.type` is "rich" for embeds a bot built, and "link"/"image"/... for Discord's automatic previews. */
  embeds?: readonly { title?: string | null; description?: string | null; data?: { type?: string } }[];
  attachments?: { values(): Iterable<{ name: string }> };
  reference?: { messageId?: string | null } | null;
  fetchReference(): Promise<ChainMessage>;
};

export type ChainLine = ContextLine & { id: string };

const MAX_REPLIED_CHARS = 1500;

/**
 * Embeds a bot built (kits, announcements, reminders). Discord also adds automatic
 * "link preview" embeds to any message that contains a URL; those are NOT rich embeds. They
 * are ignored here: they'd wrongly make an answer containing a link look like an announcement,
 * and they carry text from an outside web page that we don't want to feed the model.
 */
const richEmbeds = (m: Pick<ChainMessage, "embeds">) =>
  (m.embeds ?? []).filter((e) => (e.data?.type ?? "rich") === "rich");

/**
 * One message as text the model can read. Newlines are kept (code needs them). A message
 * with no text still says what it had: Jessie's own kit and announcements are embeds, and
 * students reply to them ("explain this homework").
 */
export function describeMessage(m: ChainMessage): ChainLine {
  const parts: string[] = [];
  if (m.content.trim()) parts.push(m.content.trim());
  for (const embed of richEmbeds(m)) {
    const text = [embed.title, embed.description].filter(Boolean).join(" — ");
    if (text) parts.push(`[embed: ${text}]`);
  }
  const files = [...(m.attachments?.values() ?? [])].map((a) => a.name);
  if (files.length) parts.push(`[attached: ${files.join(", ")}]`);

  return {
    id: m.id,
    author: m.author.bot ? "Jessie" : (m.member?.displayName ?? m.author.username),
    text: (parts.join("\n") || "(no text — maybe an image)").slice(0, MAX_REPLIED_CHARS),
  };
}

/**
 * The messages this one replies to, following the chain upward (a reply to a reply ...),
 * oldest first, so the LAST item is the message that was replied to directly.
 */
export async function collectReplyChain(message: ChainMessage, depth = 4): Promise<ChainLine[]> {
  const chain: ChainLine[] = [];
  let current = message;
  for (let i = 0; i < depth && current.reference?.messageId; i++) {
    const parent = await current.fetchReference().catch(() => null);
    if (!parent) break; // deleted, or in a channel we can't read
    chain.push(describeMessage(parent));
    current = parent;
  }
  return chain.reverse();
}

/**
 * True when someone replied to one of Jessie's plain-text ANSWERS (a mention reply or
 * /ask), so they can carry on the conversation without mentioning her again. Replies to
 * her embeds (reminders, kits, announcements) don't count: "thanks!" under a reminder
 * shouldn't cost an AI call.
 */
export function isReplyToJessieAnswer(parent: ChainMessage | null, botId: string): boolean {
  return Boolean(parent && parent.author.id === botId && richEmbeds(parent).length === 0);
}

const firstRepo = (texts: string[]): RepoRef | undefined => {
  for (const t of texts) {
    const repo = parseRepoUrl(t);
    if (repo) return repo;
  }
  return undefined;
};

async function recentContext(message: Message, skipIds: Set<string>): Promise<ContextLine[]> {
  const page = await message.channel.messages.fetch({ limit: 10, before: message.id }).catch(() => null);
  if (!page) return [];
  return [...page.values()]
    .filter((m) => !skipIds.has(m.id)) // already shown in full as part of the reply chain
    .sort((a, b) => a.createdTimestamp - b.createdTimestamp)
    .filter((m) => m.content.trim())
    .map((m) => ({
      author: m.author.bot ? "Jessie" : (m.member?.displayName ?? m.author.username),
      text: m.content.replace(/\s+/g, " ").slice(0, 500),
    }));
}

/**
 * Answers when someone @mentions Jessie, or replies to one of her answers. Stateless:
 * nothing is stored. Her context is, in order of importance:
 *   1. the message(s) the student replied to (the reply chain),
 *   2. the last few messages in the channel (background),
 * and in a #homework post, a GitHub link (in the message or in what it replies to)
 * turns it into a pre-check.
 */
export async function handleMention(ctx: Ctx, message: Message<true>) {
  const client = message.client;
  if (message.author.bot || !client.user) return;
  if (message.mentions.everyone) return;

  const place = allowedPlace(ctx, message);
  if (!place) return;

  // Jessie's own bot-managed role(s): picking the "Jessie" ROLE from the autocomplete counts too.
  const roleIds = [...(message.guild.members.me?.roles.cache.values() ?? [])]
    .filter((r) => r.managed)
    .map((r) => r.id);
  const parent = message.reference?.messageId ? await message.fetchReference().catch(() => null) : null;
  const how = addressedTo({
    content: message.content,
    userMentioned: message.mentions.users.has(client.user.id),
    roleIds,
    parent,
    botId: client.user.id,
  });
  if (!how) return;

  const member = message.member ?? (await message.guild.members.fetch(message.author.id).catch(() => null));
  if (!member) return;

  const chain = await collectReplyChain(message);
  let question = stripAddress(message.content, client.user.id, roleIds);
  if (!question && chain.length)
    // "@Jessie" on its own, as a reply: they want her take on the message they replied to.
    question = "Please explain the message I replied to, or tell me what's wrong with it.";
  if (!question) {
    await message.reply({
      content: `${e("wave")} Yes? Ask me a Node.js question — in English or Georgian. · კითხე რაც გაინტერესებს!`,
      allowedMentions: { repliedUser: false },
    });
    return;
  }

  const gate = aiGate(ctx, member);
  if (!gate.ok) {
    await message.reply({ content: gate.message, allowedMentions: { repliedUser: false } });
    return;
  }

  // "thinking" reaction + typing indicator while the model works.
  const reaction = await message.react(emojiId("thinking")).catch(() => null);
  const typing = setInterval(() => void message.channel.sendTyping().catch(() => {}), 8_000);
  void message.channel.sendTyping().catch(() => {});

  try {
    const author = member.displayName;
    const newestFirst = [...chain].reverse().map((l) => l.text);
    const repo = place.homework ? firstRepo([question, ...newestFirst]) : undefined;

    if (repo) {
      // The session can come from the message or from what it replies to ("S2 — my repo ...").
      const session = resolveSession(
        [question, ...newestFirst].join("\n"),
        message.createdAt,
        ctx.config.sessions,
        ctx.config.timezone,
      );
      if (!session) {
        await message.reply({
          content: `${e("oops")} Which session is this for? Say it like "S2" and mention me again.`,
          allowedMentions: { repliedUser: false },
        });
        return;
      }
      const { text } = await runTracked(ctx, member.id, {
        mode: "precheck",
        tools: repoTools(repo),
        maxSteps: 10,
        input: buildTutorInput({
          question: `Please pre-check this session ${session} homework in https://github.com/${repo.owner}/${repo.repo}.\n\nMy message: ${question}`,
          author,
          session,
          replyChain: chain,
        }),
      });
      await replyToMessage(message, `${e("searching")} **Pre-check — session ${session}**\n\n${text}`);
    } else {
      const skip = new Set(chain.map((l) => l.id));
      const { text } = await runTracked(ctx, member.id, {
        mode: "tutor",
        input: buildTutorInput({
          question,
          author,
          replyChain: chain,
          context: await recentContext(message, skip),
        }),
      });
      await replyToMessage(message, text);
    }
  } catch (error) {
    const content = explainError(error);
    await message.reply({ content, allowedMentions: { repliedUser: false } }).catch((replyError) => {
      // Never swallow this silently: it usually means Jessie can't post here (a lost "Bot" role).
      const where = "name" in message.channel ? `#${message.channel.name}` : "this channel";
      console.error(`Couldn't answer in ${where}: ${(replyError as Error).message} — does Jessie have Send Messages there? (selfCheck / bun run setup)`);
    });
  } finally {
    clearInterval(typing);
    if (reaction) await reaction.users.remove(client.user.id).catch(() => {});
  }
}
