import { DiscordAPIError, type Guild, type GuildMember } from "discord.js";
import { badgeNameFor, type ServerConfig } from "../core/config.ts";
import type { Db } from "../core/db.ts";
import { grantGraduateIfComplete, type GraduateOutcome } from "./graduate.ts";

export type AwardResult =
  | { status: "awarded"; badge: string; graduate: GraduateOutcome }
  | { status: "already"; badge: string; graduate: GraduateOutcome }
  | { status: "no-badge" } // nothing configured for that session number
  | { status: "no-role"; badge: string } // setup hasn't created the role yet
  | { status: "no-member" } // the student left the server
  | { status: "forbidden"; badge: string }; // role order: Jessie's role is below the badge

/**
 * The ONLY place a badge role is ever granted. It is reached from exactly two
 * triggers: the Instructor's ✅ on a homework message, and the Instructor's /badge
 * command. AI code never calls it.
 */
export async function awardBadge(opts: {
  guild: Guild;
  config: ServerConfig;
  db: Db;
  studentId: string;
  session: number;
  awardedBy: string;
  source: "reaction" | "command";
  messageId?: string;
}): Promise<AwardResult> {
  const { guild, config, db, studentId, session } = opts;
  const badge = badgeNameFor(config, session);
  if (!badge) return { status: "no-badge" };

  if (guild.roles.cache.size <= 1) await guild.roles.fetch();
  const role = guild.roles.cache.find((r) => r.name === badge);
  if (!role) return { status: "no-role", badge };

  const member = await guild.members.fetch(studentId).catch(() => null);
  if (!member) return { status: "no-member" };
  // A badge added by hand in Discord leaves Graduate unchecked, so a re-run catches up here too.
  if (member.roles.cache.has(role.id))
    return { status: "already", badge, graduate: await grantGraduateIfComplete(guild, config, member) };

  let updated: GuildMember;
  try {
    // discord.js leaves `member` untouched and returns a copy that has the new role.
    updated = await member.roles.add(role, `Session ${session} homework approved`);
  } catch (error) {
    if (error instanceof DiscordAPIError && error.code === 50013)
      return { status: "forbidden", badge };
    throw error;
  }

  db.query(
    `INSERT OR REPLACE INTO badge_awards (student_id, session, badge, awarded_by, source, message_id, at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
  ).run(
    studentId,
    session,
    badge,
    opts.awardedBy,
    opts.source,
    opts.messageId ?? null,
    new Date().toISOString(),
  );
  return { status: "awarded", badge, graduate: await grantGraduateIfComplete(guild, config, updated) };
}
