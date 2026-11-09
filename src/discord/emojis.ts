import { REST, Routes } from "discord.js";
import { EMOJI_KEYS, type EmojiKey, type ServerConfig } from "../config.ts";

/** What Discord returns for an application emoji (the fields we use). */
export type AppEmoji = { id: string; name: string; animated?: boolean };

/** Shown instead whenever an application emoji can't be resolved, so students never see `:name:` text. */
export const FALLBACK: Record<EmojiKey, string> = {
  thinking: "🤔",
  happy: "😊",
  coding: "💻",
  celebrate: "🎉",
  error: "⚠️",
  wave: "👋",
};

const resolved = new Map<EmojiKey, AppEmoji>();

/**
 * Picks the application emoji for each key. A candidate matches an emoji whose
 * name equals it OR starts with it (case-insensitive) — portal names get
 * truncated in the UI, so a prefix is enough. Candidates are tried in order.
 */
export function resolveEmojis(
  wanted: ServerConfig["emojis"],
  available: AppEmoji[],
): { found: Map<EmojiKey, AppEmoji>; missing: EmojiKey[] } {
  const found = new Map<EmojiKey, AppEmoji>();
  const missing: EmojiKey[] = [];
  for (const key of EMOJI_KEYS) {
    let hit: AppEmoji | undefined;
    for (const candidate of wanted[key]) {
      const c = candidate.toLowerCase();
      hit =
        available.find((e) => e.name.toLowerCase() === c) ??
        available.find((e) => e.name.toLowerCase().startsWith(c));
      if (hit) break;
    }
    if (hit) found.set(key, hit);
    else missing.push(key);
  }
  return { found, missing };
}

export const emojiString = (e: AppEmoji) =>
  `<${e.animated ? "a" : ""}:${e.name}:${e.id}>`;

/** Lists the application's emojis over REST (no gateway session needed). */
export async function fetchApplicationEmojis(rest: REST): Promise<AppEmoji[]> {
  const app = (await rest.get(Routes.oauth2CurrentApplication())) as {
    id: string;
  };
  const body = (await rest.get(Routes.applicationEmojis(app.id))) as {
    items: AppEmoji[];
  };
  return body.items;
}

/** Loads emojis once at startup. Never throws: a failure just means Unicode fallbacks. */
export async function loadEmojis(rest: REST, wanted: ServerConfig["emojis"]) {
  try {
    const { found, missing } = resolveEmojis(
      wanted,
      await fetchApplicationEmojis(rest),
    );
    resolved.clear();
    for (const [k, v] of found) resolved.set(k, v);
    if (missing.length)
      console.warn(
        `⚠️  Application emojis not found for: ${missing.join(", ")} — using Unicode fallbacks. Run \`bun run emojis:list\`.`,
      );
  } catch (error) {
    console.warn(
      `⚠️  Could not load application emojis (${(error as Error).message}) — using Unicode fallbacks.`,
    );
  }
}

/** Test hook. */
export function setEmojisForTest(map: Partial<Record<EmojiKey, AppEmoji>>) {
  resolved.clear();
  for (const [k, v] of Object.entries(map)) resolved.set(k as EmojiKey, v);
}

/** `<:name:id>` for message content / embed descriptions, or the Unicode fallback. */
export const e = (key: EmojiKey): string => {
  const hit = resolved.get(key);
  return hit ? emojiString(hit) : FALLBACK[key];
};

/** For `.setEmoji()` on buttons and `message.react()`: the ID, or the Unicode fallback. */
export const emojiId = (key: EmojiKey): string =>
  resolved.get(key)?.id ?? FALLBACK[key];

/** CDN image for embed thumbnails, or undefined when the emoji isn't loaded. */
export const emojiUrl = (key: EmojiKey, size = 128): string | undefined => {
  const hit = resolved.get(key);
  return hit
    ? `https://cdn.discordapp.com/emojis/${hit.id}.${hit.animated ? "gif" : "png"}?size=${size}`
    : undefined;
};

/**
 * Model output must never contain custom-emoji codes we didn't put there:
 * strip any `<:name:id>` that isn't one of Jessie's own loaded emojis.
 */
export function stripUnknownCustomEmoji(text: string): string {
  const own = new Set([...resolved.values()].map((x) => x.id));
  return text.replace(/<a?:\w+:(\d+)>/g, (m, id: string) => (own.has(id) ? m : ""));
}
