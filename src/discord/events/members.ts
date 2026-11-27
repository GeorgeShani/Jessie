import { DiscordAPIError, type Guild, type GuildMember } from "discord.js";
import { isInstructor, type Ctx } from "../../core/context.ts";

export type AssignResult = "added" | "has-role" | "skipped" | "no-role" | "forbidden";

/**
 * Gives the Student role to a member. Bots and the Instructor (or server owner) are
 * left alone. The role is what lets people post and speak in the public channels.
 */
export async function assignStudent(
  member: GuildMember,
  ctx: Pick<Ctx, "config">,
): Promise<AssignResult> {
  if (member.user.bot || isInstructor(member, ctx.config)) return "skipped";

  const role = member.guild.roles.cache.find((r) => r.name === ctx.config.roles.student.name);
  if (!role) return "no-role";
  if (member.roles.cache.has(role.id)) return "has-role";

  try {
    await member.roles.add(role, "Joined the server");
    return "added";
  } catch (error) {
    if (error instanceof DiscordAPIError && error.code === 50013) return "forbidden";
    throw error;
  }
}

// Say each problem once, not once per joiner.
const warned = new Set<AssignResult>();
function warnOnce(result: AssignResult, ctx: Pick<Ctx, "config">) {
  if (warned.has(result)) return;
  if (result === "no-role") {
    warned.add(result);
    console.warn(
      `⚠️  The "${ctx.config.roles.student.name}" role doesn't exist yet, so new members can't be given it. Run \`bun run setup --apply\`.`,
    );
  } else if (result === "forbidden") {
    warned.add(result);
    console.warn(
      `⚠️  I can't give the "${ctx.config.roles.student.name}" role: it sits above my own role. Server Settings → Roles → drag my role above it.`,
    );
  }
}

/** A new member joined (through the invite link): make them a Student. */
export async function handleMemberAdd(ctx: Ctx, member: GuildMember) {
  const result = await assignStudent(member, ctx);
  if (result === "added")
    console.log(`🎓 Gave the ${ctx.config.roles.student.name} role to ${member.user.tag}.`);
  else warnOnce(result, ctx);
}

/**
 * At startup, catch up on anyone who joined while Jessie was offline (or before
 * this feature existed). Returns how many members were given the role.
 */
export async function sweepStudents(guild: Guild, ctx: Ctx): Promise<number> {
  const members = await guild.members.fetch();
  let added = 0;
  for (const member of members.values()) {
    const result = await assignStudent(member, ctx).catch((error) => {
      console.error(`Could not give the Student role to ${member.user.tag}:`, (error as Error).message);
      return "skipped" as const;
    });
    if (result === "added") added++;
    else warnOnce(result, ctx);
  }
  return added;
}
