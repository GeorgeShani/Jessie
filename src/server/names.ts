/** Between the emoji and the name in a channel: 📣┃announcements */
export const SEPARATOR = "┃";

/**
 * Compares channel and category names the way people think of them:
 * case, spaces/underscores/hyphens and any leading emoji or symbols are ignored.
 * "📣┃announcements", "announcements" and "Announcements" are the same channel, so
 * adding or changing an emoji renames a channel instead of creating a duplicate.
 */
export const normalizeName = (name: string) =>
  name
    .trim()
    .toLowerCase()
    .replace(/[\s_-]+/g, "-")
    .replace(/^[^\p{L}\p{N}]+/u, "");

/** "👋 Welcome" — category names keep their case and spaces. */
export const categoryDisplayName = (c: { name: string; emoji?: string }) =>
  c.emoji ? `${c.emoji} ${c.name}` : c.name;

/**
 * The exact name Discord will store. Text channels and forums are lower-cased with
 * hyphens for spaces; voice channels keep their case and spaces. Matching what
 * Discord stores is what lets a second `setup --apply` see "nothing to rename".
 */
export function channelDisplayName(c: {
  name: string;
  emoji?: string;
  type: "text" | "voice" | "forum";
}): string {
  const full = c.emoji ? `${c.emoji}${SEPARATOR}${c.name}` : c.name;
  return c.type === "voice" ? full : full.toLowerCase().replace(/\s+/g, "-");
}
