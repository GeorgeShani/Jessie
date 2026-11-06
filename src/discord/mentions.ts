import { ChannelType, type Message } from "discord.js";
import { runTracked } from "../ai/tracked.ts";
import { buildTutorInput, type ContextLine } from "../ai/prompts.ts";
import { repoTools } from "../ai/tools.ts";
import type { Ctx } from "../context.ts";
import { parseRepoUrl } from "../github.ts";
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

async function recentContext(message: Message): Promise<ContextLine[]> {
  const page = await message.channel.messages.fetch({ limit: 10, before: message.id }).catch(() => null);
  if (!page) return [];
  return [...page.values()]
    .sort((a, b) => a.createdTimestamp - b.createdTimestamp)
    .filter((m) => m.content.trim())
    .map((m) => ({
      author: m.author.bot ? "Jessie" : (m.member?.displayName ?? m.author.username),
      text: m.content.replace(/\s+/g, " ").slice(0, 500),
    }));
}

/**
 * Answers when someone @mentions Jessie. Stateless: context is the last few
 * messages in the channel, nothing is stored. In a #homework post, a GitHub link
 * turns it into a pre-check.
 */
export async function handleMention(ctx: Ctx, message: Message<true>) {
  const client = message.client;
  if (message.author.bot || !client.user) return;
  if (!message.mentions.users.has(client.user.id)) return;
  if (message.mentions.everyone) return;

  const place = allowedPlace(ctx, message);
  if (!place) return;

  const member = message.member ?? (await message.guild.members.fetch(message.author.id).catch(() => null));
  if (!member) return;

  const question = message.content
    .replace(new RegExp(`<@!?${client.user.id}>`, "g"), "")
    .trim();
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
    const repo = place.homework ? parseRepoUrl(question) : undefined;
    const author = member.displayName;

    if (repo) {
      const session = resolveSession(question, message.createdAt, ctx.config.sessions, ctx.config.timezone);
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
          question: `Please pre-check my session ${session} homework in https://github.com/${repo.owner}/${repo.repo}.\n\nMy message: ${question}`,
          author,
          session,
        }),
      });
      await replyToMessage(message, `${e("coding")} **Pre-check — session ${session}**\n\n${text}`);
    } else {
      const { text } = await runTracked(ctx, member.id, {
        mode: "tutor",
        input: buildTutorInput({ question, author, context: await recentContext(message) }),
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
