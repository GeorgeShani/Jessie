import {
  ChannelType,
  type MessageReaction,
  type PartialMessageReaction,
  type PartialUser,
  type User,
} from "discord.js";
import { awardBadge } from "../../workshop/badges.ts";
import { APPROVE_EMOJI } from "../../core/constants.ts";
import { announceGraduation } from "../../workshop/graduate.ts";
import { isInstructor, notifyInstructor, type Ctx } from "../../core/context.ts";
import { normalizeName } from "../../server/names.ts";
import { resolveSession } from "../../workshop/sessions.ts";
import { badgeFace, e } from "../shared/emojis.ts";

/**
 * The Instructor's ✅ on a student's message inside a #homework post awards that
 * session's badge. The session comes from the message itself ("S2 ...", "session 3")
 * and falls back to the date window. A ✅ from anyone else does nothing.
 */
export async function handleReactionAdd(
  ctx: Ctx,
  reaction: MessageReaction | PartialMessageReaction,
  user: User | PartialUser,
) {
  if (user.bot || reaction.emoji.name !== APPROVE_EMOJI) return;

  const message = reaction.message.partial ? await reaction.message.fetch() : reaction.message;
  const channel = message.channel;
  if (!channel.isThread()) return;
  const parent = channel.parent;
  if (
    !parent ||
    parent.type !== ChannelType.GuildForum ||
    normalizeName(parent.name) !== normalizeName(ctx.config.channels.homework)
  )
    return;

  const guild = message.guild;
  if (!guild) return;
  const reactor = await guild.members.fetch(user.id).catch(() => null);
  if (!reactor || !isInstructor(reactor, ctx.config)) return;

  const author = message.author;
  if (!author || author.bot || author.id === reactor.id) return;

  const session = resolveSession(
    message.content ?? "",
    message.createdAt,
    ctx.config.sessions,
    ctx.config.timezone,
  );
  if (!session) {
    await notifyInstructor(
      guild,
      ctx.config,
      `${e("oops")} I couldn't tell which session <@${author.id}>'s message in ${channel} is for (no "S2"-style mention and no session dates set). Use \`/badge\` to award it.`,
    );
    return;
  }

  const result = await awardBadge({
    guild,
    config: ctx.config,
    db: ctx.db,
    studentId: author.id,
    session,
    awardedBy: reactor.id,
    source: "reaction",
    messageId: message.id,
  });

  switch (result.status) {
    case "awarded":
      await channel.send({
        content: `${badgeFace(session)} Badge awarded to <@${author.id}>: **${result.badge}**`,
        allowedMentions: { users: [author.id] },
      });
      break;
    case "forbidden":
      await notifyInstructor(
        guild,
        ctx.config,
        `${e("error")} I can't give **${result.badge}**: it sits above my role. Server Settings → Roles → drag my role above the badge roles.`,
      );
      break;
    case "no-role":
      await notifyInstructor(
        guild,
        ctx.config,
        `${e("error")} The role **${result.badge}** doesn't exist yet. Run \`bun run setup --apply\`.`,
      );
      break;
    default:
      break; // already awarded, student left, or no badge configured: nothing to say
  }

  // After the badge line, so the thread reads "badge awarded", then "🎓 graduate". A badge that was
  // already held can still complete the set (one added by hand), so it is checked too.
  if (result.status === "awarded" || result.status === "already")
    await announceGraduation({
      guild,
      config: ctx.config,
      outcome: result.graduate,
      studentId: author.id,
      thread: channel,
    });
}
