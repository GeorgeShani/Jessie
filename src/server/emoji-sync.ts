import { PermissionFlagsBits, type Guild } from "discord.js";
import type { AppEmoji } from "../discord/shared/emojis.ts";

/**
 * Jessie's emojis are APPLICATION emojis: only she can use them. Copying them into the server as
 * ordinary server emojis lets everyone use them too (the emoji picker, reactions). The copies are
 * separate: Jessie keeps using her application emojis in her own messages, so nothing here changes
 * how she looks.
 */

/** Which application emojis the server doesn't have yet. Names are compared ignoring case. */
export function planEmojiSync(appEmojis: readonly AppEmoji[], serverEmojiNames: Iterable<string | null>): AppEmoji[] {
  const have = new Set([...serverEmojiNames].map((n) => (n ?? "").toLowerCase()));
  return appEmojis.filter((e) => !have.has(e.name.toLowerCase()));
}

const imageUrl = (e: AppEmoji) =>
  `https://cdn.discordapp.com/emojis/${e.id}.${e.animated ? "gif" : "png"}?size=128`;

/** Discord's error code for "this server has no free emoji slots". */
const MAX_EMOJIS = 30008;

/**
 * Adds the missing ones to the server. Idempotent (a second run finds nothing to add) and never
 * deletes or renames anything, so emojis added by hand survive. With `apply: false` it only reports.
 * Returns report lines using the same symbols as the rest of setup: `+` add, `!` needs attention.
 */
export async function ensureServerEmojis(guild: Guild, appEmojis: readonly AppEmoji[], apply: boolean): Promise<string[]> {
  const lines: string[] = [];
  if (appEmojis.length === 0) return lines;

  await guild.emojis.fetch();
  const missing = planEmojiSync(appEmojis, guild.emojis.cache.map((e) => e.name));
  if (missing.length === 0) return lines;

  const me = guild.members.me;
  if (!me?.permissions.has(PermissionFlagsBits.CreateGuildExpressions)) {
    lines.push(
      `! Jessie can't add the ${missing.length} server emoji(s) (${missing.map((e) => e.name).join(", ")}) yet: her role lacks "Create Expressions". Re-invite her with the link printed below (it now includes it), or tick it on her role, then run setup again.`,
    );
    return lines;
  }

  for (const emoji of missing) {
    lines.push(`+ server emoji :${emoji.name}:`);
    if (!apply) continue;
    try {
      await guild.emojis.create({
        attachment: imageUrl(emoji),
        name: emoji.name,
        reason: "Jessie's emojis, copied from the application so everyone can use them",
      });
    } catch (error) {
      const code = (error as { code?: number }).code;
      if (code === MAX_EMOJIS) {
        lines.push(
          "! The server is out of emoji slots, so the rest were skipped. Delete a few emojis you don't use (or boost the server) and run setup again.",
        );
        break; // every further one would fail the same way
      }
      lines.push(`! Couldn't add :${emoji.name}: — ${(error as Error).message}`);
    }
  }
  return lines;
}
