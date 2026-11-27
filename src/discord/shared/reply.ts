import {
  AttachmentBuilder,
  type ChatInputCommandInteraction,
  type Message,
} from "discord.js";
import { APICallError } from "ai";
import { e } from "./emojis.ts";

const MAX = 1900; // Discord's limit is 2000; leave room for fence repair.
const MAX_PARTS = 5;

/**
 * Splits text into Discord-sized messages on line boundaries. A code block that
 * is cut in two is closed in the first part and re-opened in the next, so
 * formatting survives.
 */
export function splitMessage(text: string, max = MAX): string[] {
  if (text.length <= max) return [text];

  // Hard-split any single line that is itself too long.
  const lines: string[] = [];
  for (const raw of text.split("\n")) {
    for (let i = 0; i < Math.max(raw.length, 1); i += max - 10) {
      lines.push(raw.slice(i, i + max - 10));
    }
  }

  const parts: string[] = [];
  let fence: string | null = null; // opening fence line while inside a code block
  let current: string[] = [];
  let size = 0;
  const CLOSE = "\n```";

  const start = () => {
    current = fence ? [fence] : [];
    size = fence ? fence.length : 0;
  };
  const flush = () => {
    const hasContent = current.length > (fence ? 1 : 0);
    if (hasContent) parts.push(current.join("\n") + (fence ? CLOSE : ""));
    start();
  };

  start();
  for (const line of lines) {
    if (size + line.length + 1 + CLOSE.length > max) flush();
    current.push(line);
    size += line.length + 1;
    const trimmed = line.trim();
    if (trimmed.startsWith("```")) fence = fence ? null : trimmed;
  }
  const hasContent = current.length > (fence ? 1 : 0);
  if (hasContent) parts.push(current.join("\n"));
  return parts;
}

const noMentions = { parse: [] as never[] };

/** Sends a long answer as a reply to a message: several messages, or one file if it is huge. */
export async function replyToMessage(message: Message, text: string) {
  const parts = splitMessage(text);
  if (parts.length > MAX_PARTS) {
    await message.reply({
      content: "That answer is long, so I put it in a file:",
      files: [new AttachmentBuilder(Buffer.from(text), { name: "answer.md" })],
      allowedMentions: { ...noMentions, repliedUser: false },
    });
    return;
  }
  const [first, ...rest] = parts;
  await message.reply({
    content: first ?? "...",
    allowedMentions: { ...noMentions, repliedUser: false },
  });
  for (const part of rest) {
    if ("send" in message.channel)
      await message.channel.send({ content: part, allowedMentions: noMentions });
  }
}

/** Finishes a deferred slash-command reply with a long answer. */
export async function replyLong(
  interaction: ChatInputCommandInteraction,
  text: string,
) {
  const parts = splitMessage(text);
  if (parts.length > MAX_PARTS) {
    await interaction.editReply({
      content: "That answer is long, so I put it in a file:",
      files: [new AttachmentBuilder(Buffer.from(text), { name: "answer.md" })],
      allowedMentions: noMentions,
    });
    return;
  }
  const [first, ...rest] = parts;
  await interaction.editReply({
    content: first ?? "...",
    allowedMentions: noMentions,
  });
  for (const part of rest)
    await interaction.followUp({ content: part, allowedMentions: noMentions });
}

/**
 * Turns an error into something a student can read, and logs ONE line: the full
 * AI SDK error object includes request headers and must never reach the logs.
 */
export function explainError(error: unknown): string {
  const face = e("error");
  if (APICallError.isInstance(error)) {
    console.error(`AI API error ${error.statusCode ?? "?"}: ${error.message.slice(0, 200)}`);
    const data = error.data as { error?: { code?: string } } | undefined;
    if (error.statusCode === 401)
      return `${face} OpenAI rejected my API key. Please tell George.`;
    if (error.statusCode === 429 && data?.error?.code === "insufficient_quota")
      return `${face} My OpenAI credit has run out. Please tell George.`;
    if (error.statusCode === 429)
      return `${face} Too many requests right now — try again in a minute.`;
    if (error.statusCode === 404)
      return `${face} The AI model I'm configured with isn't available. Please tell George.`;
  } else {
    console.error(
      "Handler error:",
      error instanceof Error ? error.message : String(error),
    );
  }
  return `${e("bug")} Something went wrong — try again in a moment. · რაღაც შეფერხდა, სცადე ცოტა ხანში თავიდან.`;
}
