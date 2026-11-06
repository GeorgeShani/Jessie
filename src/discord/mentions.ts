import { ChannelType, type Message } from "discord.js";
import { runTracked } from "../ai/tracked.ts";
import { buildTutorInput, type ContextLine } from "../ai/prompts.ts";
import { repoTools } from "../ai/tools.ts";
import type { Ctx } from "../context.ts";
import { parseRepoUrl, type RepoRef } from "../github.ts";
import { normalizeName } from "../server/names.ts";
import { resolveSession } from "../sessions.ts";
import { aiGate } from "./ai-gate.ts";
import { e, emojiId } from "./emojis.ts";
import { explainError, replyToMessage } from "./reply.ts";

/** Where Jessie answers when mentioned: #general-chat, #session-N, and #homework posts. */
function allowedPlace(ctx: Ctx, message: Message): { homework: boolean } | undefined {
  const channel = message.channel;
  const name = (n: string) => normalizeName(n);
  if (channel.isThread()) {
    const parent = channel.parent;
    if (parent?.type === ChannelType.GuildForum && name(parent.name) === name(ctx.config.channels.homework))
      return { homework: true };
    return undefined;
  }
  if (channel.type !== ChannelType.GuildText) return undefined;
  const n = name(channel.name);
  if (n === name(ctx.config.channels.generalChat) || /^session-[1-8]$/.test(n))
    return { homework: false };
  return undefined;
}

// ───────────────────────── reply chains ─────────────────────────

/** The few parts of a Discord message we read, so this can be tested without Discord. */
export type ChainMessage = {
  id: string;
  author: { id: string; bot: boolean; username: string };
  member?: { displayName: string } | null;
  content: string;
  embeds?: readonly { title?: string | null; description?: string | null }[];
  attachments?: { values(): Iterable<{ name: string }> };
  reference?: { messageId?: string | null } | null;
  fetchReference(): Promise<ChainMessage>;
};

export type ChainLine = ContextLine & { id: string };

const MAX_REPLIED_CHARS = 1500;

/**
 * One message as text the model can read. Newlines are kept (code needs them). A message
 * with no text still says what it had: Jessie's own kit and announcements are embeds, and
 * students reply to them ("explain this homework").
 */
export function describeMessage(m: ChainMessage): ChainLine {
  const parts: string[] = [];
  if (m.content.trim()) parts.push(m.content.trim());
  for (const embed of m.embeds ?? []) {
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
 * The messages this one replies to, following the chain upward (a reply to a reply …),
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
  return Boolean(parent && parent.author.id === botId && !(parent.embeds?.length ?? 0));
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

  const mentioned = message.mentions.users.has(client.user.id);
  const parent = message.reference?.messageId ? await message.fetchReference().catch(() => null) : null;
  if (!mentioned && !isReplyToJessieAnswer(parent, client.user.id)) return;

  const member = message.member ?? (await message.guild.members.fetch(message.author.id).catch(() => null));
  if (!member) return;

  const chain = await collectReplyChain(message);
  let question = message.content.replace(new RegExp(`<@!?${client.user.id}>`, "g"), "").trim();
  if (!question && chain.length)
    // "@Jessie" on its own, as a reply: they want her take on the message they replied to.
    question = "Please explain the message I replied to, or tell me what's wrong with it.";
  if (!question) {
    await message.reply({
      content: `${e("happy")} Yes? Ask me a Node.js question — in English or Georgian. · კითხე რაც გაინტერესებს!`,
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
      // The session can come from the message or from what it replies to ("S2 — my repo …").
      const session = resolveSession(
        [question, ...newestFirst].join("\n"),
        message.createdAt,
        ctx.config.sessions,
        ctx.config.timezone,
      );
      if (!session) {
        await message.reply({
          content: `${e("thinking")} Which session is this for? Say it like "S2" and mention me again.`,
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
      await replyToMessage(message, `${e("coding")} **Pre-check — session ${session}**\n\n${text}`);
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
    await message
      .reply({ content: explainError(error), allowedMentions: { repliedUser: false } })
      .catch(() => {});
  } finally {
    clearInterval(typing);
    if (reaction) await reaction.users.remove(client.user.id).catch(() => {});
  }
}
