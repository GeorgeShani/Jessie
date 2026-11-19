import { DiscordAPIError, type Guild, type GuildMember } from "discord.js";
import type { ServerConfig } from "./config.ts";
import { notifyInstructor } from "./context.ts";
import { e } from "./discord/emojis.ts";

export type GraduateOutcome =
  | "granted" // the member just earned the Graduate role
  | "already" // they already had it
  | "not-yet" // they don't hold every badge
  | "no-role" // they hold every badge, but setup hasn't created the Graduate role
  | "forbidden"; // Jessie's role is below Graduate

/**
 * Gives the Graduate role to a member who holds every configured badge role. Safe to call
 * any time: it is a no-op until the last badge is held. Reached only from `awardBadge`.
 */
export async function grantGraduateIfComplete(
  guild: Guild,
  config: ServerConfig,
  member: GuildMember,
): Promise<GraduateOutcome> {
  if (guild.roles.cache.size <= 1) await guild.roles.fetch();

  const holdsEveryBadge = config.roles.badges.every((badge) => {
    const role = guild.roles.cache.find((r) => r.name === badge.name);
    return role && member.roles.cache.has(role.id);
  });
  if (!holdsEveryBadge) return "not-yet";

  const graduate = guild.roles.cache.find((r) => r.name === config.roles.graduate.name);
  if (!graduate) return "no-role";
  if (member.roles.cache.has(graduate.id)) return "already";

  try {
    await member.roles.add(graduate, "All session badges earned");
  } catch (error) {
    if (error instanceof DiscordAPIError && error.code === 50013) return "forbidden";
    throw error;
  }
  return "granted";
}
