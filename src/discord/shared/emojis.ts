import { REST, Routes } from "discord.js";
import { EMOJI_KEYS, type EmojiKey, type ServerConfig } from "../../core/config.ts";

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
  sad: "😢",
  sleepy: "😴",
  trophy: "🏆",
  rocket: "🚀",
  searching: "🔎",
  thumbsUp: "👍",
  lightbulb: "💡",
  oops: "😅",
  bug: "🐛",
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

/** The face for a badge award: the rocket for the last session (S10 · Shipped), a trophy otherwise. */
export const badgeFace = (session: number): string => e(session === 10 ? "rocket" : "trophy");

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
 * The emojis the model may use in an answer, and when each one fits. Deliberately a subset:
 * no trophy (it suggests a badge, which only George decides) and no sleepy (the cooldown face).
 */
export const MODEL_EMOJI: Partial<Record<EmojiKey, string>> = {
  wave: "greeting someone, or a first hello",
  happy: "good news, encouragement, a student got something right",
  thumbsUp: "confirming something is correct",
  lightbulb: "a hint or an idea that unlocks the problem",
  thinking: "reasoning through something tricky, or being honestly unsure",
  coding: "when the answer is mostly about code",
  searching: "pointing at where to look (logs, docs, a line of code)",
  oops: "a common mistake, said kindly",
  bug: "an actual bug or error in their code",
  error: "a serious pitfall (security, losing data)",
  sad: "sorry, you can't help with that or it's out of scope",
  celebrate: "a real milestone: they finished or got something working",
  rocket: "shipping or deploying",
};

/** What the model writes to show an emoji: `:jessie_happy:` (thumbsUp → `:jessie_thumbsup:`). */
export const shortcode = (key: EmojiKey): string => `:jessie_${key.toLowerCase()}:`;

const MAX_EMOJI_PER_ANSWER = 2;

/**
 * Turns the shortcodes the model wrote (`:jessie_happy:`) into Jessie's real emojis. The model never
 * sees an emoji ID, so it can't invent or spoof one. Code (fences and `inline`) is left untouched;
 * a shortcode that isn't allowed, doesn't exist or is over the per-answer limit is removed.
 */
export function renderShortcodes(text: string): string {
  const byName = new Map(
    (Object.keys(MODEL_EMOJI) as EmojiKey[]).map((k) => [k.toLowerCase(), k] as const),
  );
  let used = 0;
  return text
    .split(/(```[\s\S]*?```|`[^`\n]*`)/g)
    .map((part, i) => {
      if (i % 2 === 1) return part; // a code span or fence
      return part.replace(/(\s?):jessie_([a-z]+):/gi, (_m, space: string, name: string) => {
        const key = byName.get(name.toLowerCase());
        if (!key || used >= MAX_EMOJI_PER_ANSWER) return "";
        used++;
        return `${space}${e(key)}`;
      });
    })
    .join("");
}

/**
 * Model output must never contain custom-emoji codes we didn't put there:
 * strip any `<:name:id>` that isn't one of Jessie's own loaded emojis.
 */
export function stripUnknownCustomEmoji(text: string): string {
  const own = new Set([...resolved.values()].map((x) => x.id));
  return text.replace(/<a?:\w+:(\d+)>/g, (m, id: string) => (own.has(id) ? m : ""));
}
