import {
  ChannelType,
  MessageFlags,
  type ChatInputCommandInteraction,
  type ForumChannel,
  type Guild,
  type ThreadChannel,
} from "discord.js";
import { aiEnabled } from "../../ai/client.ts";
import { buildTutorInput } from "../../ai/prompts.ts";
import { repoTools } from "../../ai/tools.ts";
import { runTracked } from "../../ai/tracked.ts";
import { badgeNameFor } from "../../core/config.ts";
import { findTextChannel, isInstructor, type Ctx } from "../../core/context.ts";
import { parseRepoUrl } from "../../ai/github.ts";
import { formatPending, pendingSubmissions, type Submission } from "../../workshop/review.ts";
import { normalizeName } from "../../server/names.ts";
import { resolveSession } from "../../workshop/sessions.ts";
import { e } from "../shared/emojis.ts";
import { splitMessage } from "../shared/reply.ts";

type Interaction = ChatInputCommandInteraction<"cached">;
const ephemeral = { flags: MessageFlags.Ephemeral } as const;
const noMentions = { parse: [] as never[] };

function homeworkForum(guild: Guild, ctx: Ctx): ForumChannel | undefined {
  return guild.channels.cache.find(
    (c): c is ForumChannel =>
      c.type === ChannelType.GuildForum && normalizeName(c.name) === normalizeName(ctx.config.channels.homework),
  );
}

/** A student's post in #homework (not a thread somewhere else). */
function isHomeworkThread(guild: Guild, ctx: Ctx, channel: unknown): channel is ThreadChannel {
  const t = channel as ThreadChannel | null;
  return Boolean(
    t?.isThread?.() && t.parent?.type === ChannelType.GuildForum && homeworkForum(guild, ctx)?.id === t.parentId,
  );
}

/** "authorId:session" for every badge already held, from our records AND the actual roles. */
async function awardedSet(guild: Guild, ctx: Ctx, authorIds: string[]): Promise<Set<string>> {
  const awarded = new Set(
    ctx.db
      .query<{ student_id: string; session: number }, []>("SELECT student_id, session FROM badge_awards")
      .all()
      .map((r) => `${r.student_id}:${r.session}`),
  );
  // A badge given by hand in Discord's role menu leaves no record, so check the roles too.
  for (const id of authorIds) {
    const member = await guild.members.fetch(id).catch(() => null);
    if (!member) continue;
    for (const badge of ctx.config.roles.badges) {
      const n = Number(badge.id.slice(1));
      if (member.roles.cache.some((r) => r.name === badgeNameFor(ctx.config, n))) awarded.add(`${id}:${n}`);
    }
  }
  return awarded;
}

/**
 * /pending — Instructor, private. Every student submission in #homework that hasn't
 * been approved yet, grouped by session. Only messages by the post's own student that
 * say which session they're for ("S2 — ...") or carry a GitHub link count, so a
 * "thanks!" under your feedback never shows up as work to review.
 */
export async function handlePending(ctx: Ctx, interaction: Interaction) {
  if (!isInstructor(interaction.member, ctx.config)) {
    await interaction.reply({ content: "Only the Instructor can do that.", ...ephemeral });
    return;
  }
  const forum = homeworkForum(interaction.guild, ctx);
  if (!forum) {
    await interaction.reply({ content: `${e("error")} I can't find #${ctx.config.channels.homework}. Run \`bun run setup --apply\`.`, ...ephemeral });
    return;
  }
  await interaction.deferReply(ephemeral);

  const [active, archived] = await Promise.all([
    forum.threads.fetchActive(),
    forum.threads.fetchArchived({ limit: 100 }),
  ]);
  const subs: Submission[] = [];
  for (const thread of [...active.threads.values(), ...archived.threads.values()]) {
    if (!thread.ownerId) continue;
    const messages = await thread.messages.fetch({ limit: 100 });
    for (const m of messages.values())
      if (m.author.id === thread.ownerId && !m.author.bot)
        subs.push({ id: m.id, authorId: m.author.id, content: m.content, createdAt: m.createdAt, url: m.url });
  }

  const authors = [...new Set(subs.map((s) => s.authorId))];
  const pending = pendingSubmissions(subs, await awardedSet(interaction.guild, ctx, authors), ctx.config.sessions, ctx.config.timezone);

  if (pending.length === 0) {
    await interaction.editReply(`${e("thumbsUp")} Nothing is waiting for your ✅.`);
    return;
  }
  const [first, ...rest] = splitMessage(`📝 **${pending.length} submission(s) waiting for your ✅**\n\n${formatPending(pending)}`);
  await interaction.editReply({ content: first!, allowedMentions: noMentions });
  for (const part of rest) await interaction.followUp({ content: part, allowedMentions: noMentions, ...ephemeral });
}

/**
 * /draft-feedback — Instructor. Run it inside a student's #homework post: Jessie reads
 * their latest GitHub link and drafts the "one thing right, one thing to fix" comment
 * into #instructor-notes for you to edit and post yourself. It never posts to the student.
 */
export async function handleDraftFeedback(ctx: Ctx, interaction: Interaction) {
  if (!isInstructor(interaction.member, ctx.config)) {
    await interaction.reply({ content: "Only the Instructor can do that.", ...ephemeral });
    return;
  }
  if (!aiEnabled()) {
    await interaction.reply({ content: `${e("error")} OPENAI_API_KEY isn't set.`, ...ephemeral });
    return;
  }
  const thread = interaction.channel;
  if (!isHomeworkThread(interaction.guild, ctx, thread) || !thread.ownerId) {
    await interaction.reply({ content: `${e("thinking")} Run this inside a student's post in #${ctx.config.channels.homework}.`, ...ephemeral });
    return;
  }
  const notes = findTextChannel(interaction.guild, ctx.config.channels.instructorNotes);
  if (!notes) {
    await interaction.reply({ content: `${e("error")} I can't find #${ctx.config.channels.instructorNotes}.`, ...ephemeral });
    return;
  }
  await interaction.deferReply(ephemeral);

  const owner = thread.ownerId;
  const messages = [...(await thread.messages.fetch({ limit: 50 })).values()]
    .filter((m) => m.author.id === owner && !m.author.bot)
    .sort((a, b) => b.createdTimestamp - a.createdTimestamp);
  const withRepo = messages.find((m) => parseRepoUrl(m.content));
  const repo = withRepo && parseRepoUrl(withRepo.content);
  if (!withRepo || !repo) {
    await interaction.editReply(`${e("oops")} I couldn't find a GitHub link in this student's messages.`);
    return;
  }
  const session =
    interaction.options.getInteger("session") ??
    resolveSession(withRepo.content, withRepo.createdAt, ctx.config.sessions, ctx.config.timezone);
  if (!session) {
    await interaction.editReply(`${e("oops")} I can't tell which session this is for. Run it again with the \`session\` option.`);
    return;
  }

  const student = (await interaction.guild.members.fetch(owner).catch(() => null))?.displayName ?? "the student";
  const { text } = await runTracked(ctx, interaction.user.id, {
    mode: "draft",
    tools: repoTools(repo),
    maxSteps: 10,
    input: buildTutorInput({
      question: `Draft my feedback on this student's session ${session} homework: https://github.com/${repo.owner}/${repo.repo}\n\nTheir message: ${withRepo.content}`,
      author: student,
      session,
    }),
  });

  const [first, ...rest] = splitMessage(
    `${e("coding")} **Draft feedback — session ${session} · <@${owner}>** ([open the post](${thread.url}))\n\n${text}`,
  );
  await notes.send({ content: first!, allowedMentions: noMentions });
  for (const part of rest) await notes.send({ content: part, allowedMentions: noMentions });
  await interaction.editReply(`${e("happy")} Draft posted in ${notes}. Edit it, then post it yourself.`);
}
