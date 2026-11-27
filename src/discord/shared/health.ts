import { ChannelType, PermissionFlagsBits as P, type Guild } from "discord.js";
import type { ServerConfig } from "../../core/config.ts";
import { normalizeName } from "../../server/names.ts";

/**
 * Start-up self-check. Jessie only has the permission to post because of her "Bot" role
 * (every channel denies @everyone the right to post). If that role is deleted or removed,
 * slash commands keep working (they bypass channel permissions) while every normal reply
 * fails silently. So at start-up she:
 *  1. puts the role back on herself if it exists but she lost it, and
 *  2. lists every channel where she can't read or post, so it shows in the log.
 * Returns human-readable problems (empty = all good).
 */
export async function selfCheck(guild: Guild, config: ServerConfig): Promise<string[]> {
  const me = guild.members.me;
  if (!me) return [];
  const problems: string[] = [];

  const role = guild.roles.cache.find((r) => r.name === config.roles.bot.name && !r.managed);
  if (!role) {
    problems.push(
      `The "${config.roles.bot.name}" role doesn't exist, so I can't post in most channels. Run \`bun run setup --apply\` to recreate it.`,
    );
  } else if (!me.roles.cache.has(role.id)) {
    try {
      await me.roles.add(role, "Jessie's own role was missing; restoring it so she can post");
      problems.push(`I had lost my "${role.name}" role and put it back.`);
    } catch (error) {
      problems.push(
        `I'm missing my "${role.name}" role and couldn't re-add it (${(error as Error).message}). Give it to me in Server Settings → Members, or run \`bun run setup --apply\`.`,
      );
    }
  }

  for (const cfg of config.categories.flatMap((c) => c.channels)) {
    if (cfg.type === "voice") continue; // she never talks in voice
    const channel = guild.channels.cache.find(
      (c) => c.type !== ChannelType.GuildCategory && normalizeName(c.name) === normalizeName(cfg.name),
    );
    if (!channel) continue; // setup hasn't created it
    const perms = channel.permissionsFor(me);
    const missing: string[] = [];
    if (!perms?.has(P.ViewChannel)) missing.push("see it");
    else {
      if (!perms.has(P.ReadMessageHistory)) missing.push("read its history");
      // Posting inside a forum means posting in its threads.
      if (!perms.has(cfg.type === "forum" ? P.SendMessagesInThreads : P.SendMessages)) missing.push("post in it");
    }
    if (missing.length) problems.push(`I can't ${missing.join(" or ")}: #${channel.name}`);
  }
  return problems;
}
