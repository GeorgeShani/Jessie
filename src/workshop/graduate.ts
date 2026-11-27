import { DiscordAPIError, type Guild, type GuildMember } from "discord.js";
import type { ServerConfig } from "../core/config.ts";
import { notifyInstructor } from "../core/context.ts";
import { e } from "../discord/shared/emojis.ts";

export type GraduateOutcome =
  | "granted" // the member just earned the Graduate role
  | "already" // they already had it
  | "not-yet" // they don't hold every badge
  | "no-role" // they hold every badge, but setup hasn't created the Graduate role
  | "forbidden" // Jessie's role is below Graduate
  | "error"; // Discord or the network failed; the badge itself is unaffected

/**
 * Gives the Graduate role to a member who holds every configured badge role. Safe to call
 * any time: it is a no-op until the last badge is held. Reached only from `awardBadge`.
 */
export async function grantGraduateIfComplete(
  guild: Guild,
  config: ServerConfig,
  member: GuildMember,
): Promise<GraduateOutcome> {
  try {
    if (guild.roles.cache.size <= 1) await guild.roles.fetch();

    const holdsEveryBadge = config.roles.badges.every((badge) => {
      const role = guild.roles.cache.find((r) => r.name === badge.name);
      return role && member.roles.cache.has(role.id);
    });
    if (!holdsEveryBadge) return "not-yet";

    const graduate = guild.roles.cache.find((r) => r.name === config.roles.graduate.name);
    if (!graduate) return "no-role";
    if (member.roles.cache.has(graduate.id)) return "already";

    await member.roles.add(graduate, "All session badges earned");
    return "granted";
  } catch (error) {
    if (error instanceof DiscordAPIError && error.code === 50013) return "forbidden";
    // The badge was already given (and saved) by the caller; a Graduate hiccup must not hide that.
    console.error(`Could not check or give the ${config.roles.graduate.name} role:`, (error as Error).message);
    return "error";
  }
}

/**
 * Says what a graduation attempt means to whoever needs to know. A new graduate is congratulated in
 * `thread` (when there is one, i.e. a ✅ in #homework); a missing role or a Jessie role that sits too
 * low is a note to the Instructor. Everything else is silent.
 */
export async function announceGraduation(opts: {
  guild: Guild;
  config: ServerConfig;
  outcome: GraduateOutcome;
  studentId: string;
  thread?: { send(payload: unknown): Promise<unknown> };
}): Promise<void> {
  const { guild, config, outcome, studentId, thread } = opts;
  const role = config.roles.graduate.name;
  switch (outcome) {
    case "granted":
      await thread?.send({
        content: `🎓 <@${studentId}> has earned every badge and is now a **${role}**. Congratulations!`,
        allowedMentions: { users: [studentId] },
      });
      break;
    case "no-role":
      await notifyInstructor(
        guild,
        config,
        `${e("error")} <@${studentId}> earned every badge, but the **${role}** role doesn't exist yet. Run \`bun run setup --apply\`, then ✅ or \`/badge\` again.`,
      );
      break;
    case "forbidden":
      await notifyInstructor(
        guild,
        config,
        `${e("error")} <@${studentId}> earned every badge, but I can't give **${role}**: it sits above my role. Server Settings → Roles → drag my role above ${role}.`,
      );
      break;
    case "error":
      await notifyInstructor(
        guild,
        config,
        `${e("error")} <@${studentId}> may have earned every badge, but I couldn't check or give **${role}** just now. ✅ or \`/badge\` again to retry.`,
      );
      break;
    default:
      break; // already a graduate, or not complete yet
  }
}
