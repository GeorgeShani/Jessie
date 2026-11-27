import { beforeAll, describe, expect, test } from "bun:test";
import { ChannelType, Collection, MessageFlags } from "discord.js";
import { AiGuard } from "../../src/ai/guard.ts";
import { loadFaq, loadServerConfig } from "../../src/core/config.ts";
import type { Ctx } from "../../src/core/context.ts";
import { openDb } from "../../src/core/db.ts";
import { handleHomework, handleKit, postKit } from "../../src/discord/scheduled/kits.ts";
import { handleBadge, handleProgress } from "../../src/discord/commands/interactions.ts";
import { announceGraduation } from "../../src/workshop/graduate.ts";
import { handleDraftFeedback, handlePending } from "../../src/discord/commands/review.ts";
import { handleUsage } from "../../src/discord/commands/usage.ts";
import { ensureServer } from "../../src/server/ensure.ts";
import { normalizeName } from "../../src/server/names.ts";
import { recordUsage } from "../../src/workshop/usage.ts";
import { fakeGuild, fakeMember } from "../helpers/fakeGuild.ts";

// The handlers below stop before any OpenAI call; this only lets them get past "is AI configured?".
beforeAll(() => void (process.env.OPENAI_API_KEY ||= "test-key"));

const config = loadServerConfig();

function makeCtx(): Ctx {
  const db = openDb(":memory:");
  return { config, faq: loadFaq(), db, guard: new AiGuard(db, { dailyLimit: 15, cooldownSeconds: 0 }) };
}

async function server() {
  const fake = fakeGuild();
  await ensureServer(fake.guild, config, true);
  const find = (plain: string, type = ChannelType.GuildText) =>
    [...fake.channels.values()].find((c) => c.type === type && normalizeName(c.name) === normalizeName(plain))!;
  return { ...fake, find };
}

/** Just enough of a slash-command interaction, recording what the handler says. */
function interaction(guild: any, member: any, opts: { options?: Record<string, unknown>; channel?: unknown } = {}) {
  const calls: { kind: string; payload: any }[] = [];
  const get = (n: string) => (opts.options?.[n] ?? null) as any;
  return {
    guild, member, user: { id: member.id }, channel: opts.channel,
    options: { getInteger: get, getString: get, getBoolean: get, getUser: get },
    reply: async (p: any) => void calls.push({ kind: "reply", payload: p }),
    deferReply: async (p: any) => void calls.push({ kind: "defer", payload: p }),
    editReply: async (p: any) => void calls.push({ kind: "edit", payload: p }),
    followUp: async (p: any) => void calls.push({ kind: "followUp", payload: p }),
    calls,
    text: () => calls.map((c) => (typeof c.payload === "string" ? c.payload : (c.payload?.content ?? ""))).join("\n"),
  } as any;
}

const teacher = (guild: any) => fakeMember(guild, { id: "teacher", roleNames: ["Instructor"] });
const student = (guild: any, id = "nino") => fakeMember(guild, { id, roleNames: ["Student"] });

describe("session kit", () => {
  test("postKit posts the kit in #session-N, pins it, and links #homework", async () => {
    const { guild, find } = await server();
    expect(await postKit(guild, makeCtx(), 1)).toBe("posted");
    const message = [...find("session-1").posted.values()][0];
    expect(message.embeds[0].title).toBe("📘 Session 1 kit — What Node.js Actually Is, and How a Project Is Put Together");
    expect(message.embeds[0].description).toContain(`<#${find("homework", ChannelType.GuildForum).id}>`);
    expect(message.embeds[0].description).toContain("**S1 —**");
    expect(message.pinned).toBe(true);
  });

  test("it still posts when pinning isn't allowed", async () => {
    const { guild, find } = await server();
    const ch = find("session-2");
    const send = ch.send;
    ch.send = async (p: any) => {
      const m = await send(p);
      m.pin = async () => {
        throw new Error("Missing Permissions");
      };
      return m;
    };
    expect(await postKit(guild, makeCtx(), 2)).toBe("posted");
    expect(ch.posted.size).toBe(1);
  });

  test("reports a missing channel or curriculum file instead of failing", async () => {
    const { guild } = await server();
    expect(await postKit(guild, makeCtx(), 11)).toBe("no-kit"); // there is no session 11
    expect(await postKit(fakeGuild().guild, makeCtx(), 1)).toBe("no-channel"); // setup never ran
  });

  test("/homework shows a session's spec privately to any student", async () => {
    const { guild } = await server();
    const i = interaction(guild, student(guild), { options: { session: 3 } });
    await handleHomework(makeCtx(), i);
    expect(i.calls[0].payload.flags).toBe(MessageFlags.Ephemeral);
    expect(i.calls[0].payload.embeds[0].data.title).toContain("Session 3 kit");
  });

  test("/kit is Instructor-only", async () => {
    const { guild, find } = await server();
    const ctx = makeCtx();
    const denied = interaction(guild, student(guild), { options: { session: 1 } });
    await handleKit(ctx, denied);
    expect(denied.text()).toContain("Only the Instructor");
    expect(find("session-1").posted.size).toBe(0);
  });

  test("/kit posts now and records it, so the automatic post won't repeat it", async () => {
    const { guild, find } = await server();
    const ctx = makeCtx();
    const i = interaction(guild, teacher(guild), { options: { session: 4 } });
    await handleKit(ctx, i);
    expect(find("session-4").posted.size).toBe(1);
    expect(ctx.db.query("SELECT session FROM kits_sent").all()).toEqual([{ session: 4 }]);
    expect(i.text()).toContain("Posted the session 4 kit");
  });
});

describe("graduation", () => {
  const badgeNames = config.roles.badges.map((b) => b.name);
  const GRADUATE = config.roles.graduate.name;
  const fakeThread = () => {
    const posts: any[] = [];
    return { posts, send: async (p: unknown) => void posts.push(p) };
  };

  test("a new graduate is congratulated in their thread, pinging only them", async () => {
    const { guild } = await server();
    const thread = fakeThread();
    await announceGraduation({ guild, config, outcome: "granted", studentId: "nino", thread });
    expect(thread.posts).toHaveLength(1);
    expect(thread.posts[0].content).toContain("🎓");
    expect(thread.posts[0].content).toContain("<@nino>");
    expect(thread.posts[0].allowedMentions.users).toEqual(["nino"]);
  });

  test("nothing is said when they were already a graduate, or aren't one yet", async () => {
    const { guild, sent } = await server();
    const thread = fakeThread();
    for (const outcome of ["already", "not-yet"] as const)
      await announceGraduation({ guild, config, outcome, studentId: "nino", thread });
    expect(thread.posts).toHaveLength(0);
    expect(sent.filter((s) => s.channel.includes("instructor-notes"))).toHaveLength(0);
  });

  test("a missing role or a too-low Jessie role is reported to #instructor-notes", async () => {
    const { guild, sent } = await server();
    await announceGraduation({ guild, config, outcome: "no-role", studentId: "nino" });
    await announceGraduation({ guild, config, outcome: "forbidden", studentId: "nino" });
    const notes = sent.filter((s) => s.channel.includes("instructor-notes")).map((s: any) => s.payload.content);
    expect(notes).toHaveLength(2);
    expect(notes[0]).toContain("setup");
    expect(notes[1]).toContain(GRADUATE);
  });

  test("/progress lists Graduate for a graduate and not for anyone else", async () => {
    const { guild } = await server();
    const grad = fakeMember(guild, { id: "nino", roleNames: ["Student", ...badgeNames, GRADUATE] });
    const other = fakeMember(guild, { id: "gio", roleNames: ["Student", badgeNames[0]!] });
    const a = interaction(guild, grad);
    const b = interaction(guild, other);
    await handleProgress(makeCtx(), a);
    await handleProgress(makeCtx(), b);
    expect(a.text()).toContain(GRADUATE);
    expect(b.text()).not.toContain(GRADUATE);
  });

  test("/badge for the last session tells the Instructor the student graduated", async () => {
    const { guild } = await server();
    const nino = fakeMember(guild, { id: "nino", roleNames: ["Student", ...badgeNames.slice(0, 9)] });
    (guild as any).members.fetch = async () => nino;
    const i = interaction(guild, teacher(guild), {
      options: { student: { id: "nino", toString: () => "<@nino>" }, session: 10 },
    });
    await handleBadge(makeCtx(), i);
    expect(i.text()).toContain(badgeNames[9]!);
    expect(i.text()).toContain(GRADUATE);
  });
});

describe("/usage", () => {
  test("is Instructor-only", async () => {
    const { guild } = await server();
    const i = interaction(guild, student(guild));
    await handleUsage(makeCtx(), i);
    expect(i.text()).toContain("Only the Instructor");
  });

  test("shows recorded usage, privately and without pinging anyone", async () => {
    const { guild } = await server();
    const ctx = makeCtx();
    const today = new Intl.DateTimeFormat("en-CA", { timeZone: config.timezone }).format(new Date());
    recordUsage(ctx.db, { userId: "nino", mode: "tutor", day: today, usage: { inputTokens: 5000, outputTokens: 400, cachedTokens: 0 } });
    const i = interaction(guild, teacher(guild));
    await handleUsage(ctx, i);
    expect(i.calls[0].payload.flags).toBe(MessageFlags.Ephemeral);
    expect(i.calls[0].payload.allowedMentions).toEqual({ parse: [] });
    expect(i.text()).toContain("AI usage");
    expect(i.text()).toContain("<@nino> · 1 req");
  });
});

/** A #homework post: a fake thread with messages, attached to the forum's thread list. */
function homeworkPost(forum: any, ownerId: string, messages: { content: string; iso: string; by?: string }[]) {
  let n = 0;
  const thread: any = {
    id: `thread-${ownerId}`, ownerId, parentId: forum.id, parent: forum, url: `https://discord.com/channels/1/${ownerId}`,
    isThread: () => true,
    messages: {
      fetch: async () =>
        new Collection(
          messages.map((m) => {
            const id = `${ownerId}-${++n}`;
            return [id, { id, content: m.content, createdAt: new Date(m.iso), createdTimestamp: Date.parse(m.iso), url: `https://discord.com/channels/1/${ownerId}/${id}`, author: { id: m.by ?? ownerId, bot: false } }];
          }),
        ),
    },
  };
  return thread;
}

function withThreads(forum: any, threads: any[]) {
  forum.threads = {
    fetchActive: async () => ({ threads: new Collection(threads.map((t) => [t.id, t])) }),
    fetchArchived: async () => ({ threads: new Collection() }),
  };
}

describe("/pending", () => {
  test("lists unapproved submissions and nothing else", async () => {
    const { guild, find } = await server();
    const forum = find("homework", ChannelType.GuildForum);
    withThreads(forum, [
      homeworkPost(forum, "nino", [
        { content: "S1 — https://github.com/nino/info", iso: "2026-11-11T10:00:00Z" },
        { content: "thanks for the feedback!", iso: "2026-11-12T10:00:00Z" }, // chatter
      ]),
      homeworkPost(forum, "gio", [{ content: "S1 — mine", iso: "2026-11-11T11:00:00Z" }]),
    ]);
    (guild as any).members.fetch = async (id: string) => fakeMember(guild, { id });
    const i = interaction(guild, teacher(guild));
    await handlePending(makeCtx(), i);

    expect(i.calls[0].kind).toBe("defer");
    const text = i.text();
    expect(text).toContain("2 submission(s) waiting");
    expect(text).toContain("<@nino>");
    expect(text).toContain("<@gio>");
    expect(text).toContain("**S1**");
  });

  test("skips a student whose badge is already recorded or held", async () => {
    const { guild, find } = await server();
    const ctx = makeCtx();
    const forum = find("homework", ChannelType.GuildForum);
    withThreads(forum, [
      homeworkPost(forum, "nino", [{ content: "S1 — done", iso: "2026-11-11T10:00:00Z" }]),
      homeworkPost(forum, "gio", [{ content: "S1 — done", iso: "2026-11-11T10:00:00Z" }]),
    ]);
    ctx.db.query("INSERT INTO badge_awards VALUES ('nino', 1, 'S1', 'teacher', 'reaction', NULL, 'x')").run();
    // gio got the role by hand in Discord's role menu: no database row.
    (guild as any).members.fetch = async (id: string) =>
      fakeMember(guild, { id, roleNames: id === "gio" ? [config.roles.badges[0]!.name] : [] });
    const i = interaction(guild, teacher(guild));
    await handlePending(ctx, i);
    expect(i.text()).toContain("Nothing is waiting");
  });

  test("another student's comment in someone's post is not their submission", async () => {
    const { guild, find } = await server();
    const forum = find("homework", ChannelType.GuildForum);
    withThreads(forum, [homeworkPost(forum, "nino", [{ content: "S1 — https://github.com/gio/x", iso: "2026-11-11T10:00:00Z", by: "gio" }])]);
    (guild as any).members.fetch = async (id: string) => fakeMember(guild, { id });
    const i = interaction(guild, teacher(guild));
    await handlePending(makeCtx(), i);
    expect(i.text()).toContain("Nothing is waiting");
  });

  test("is Instructor-only", async () => {
    const { guild } = await server();
    const i = interaction(guild, student(guild));
    await handlePending(makeCtx(), i);
    expect(i.text()).toContain("Only the Instructor");
    expect(i.calls.some((c: { kind: string }) => c.kind === "defer")).toBe(false);
  });
});

describe("/draft-feedback (everything before the AI call)", () => {
  test("is Instructor-only", async () => {
    const { guild } = await server();
    const i = interaction(guild, student(guild));
    await handleDraftFeedback(makeCtx(), i);
    expect(i.text()).toContain("Only the Instructor");
  });

  test("must be run inside a #homework post", async () => {
    const { guild, find } = await server();
    const i = interaction(guild, teacher(guild), { channel: find("general-chat") });
    await handleDraftFeedback(makeCtx(), i);
    expect(i.text()).toContain("inside a student's post");
  });

  test("a post in some other forum doesn't count", async () => {
    const { guild, find } = await server();
    const showcase = find("showcase", ChannelType.GuildForum);
    const i = interaction(guild, teacher(guild), { channel: homeworkPost(showcase, "nino", []) });
    await handleDraftFeedback(makeCtx(), i);
    expect(i.text()).toContain("inside a student's post");
  });

  test("says so when the student hasn't shared a GitHub link", async () => {
    const { guild, find } = await server();
    const post = homeworkPost(find("homework", ChannelType.GuildForum), "nino", [{ content: "S1 — I'll upload it tonight", iso: "2026-11-11T10:00:00Z" }]);
    const i = interaction(guild, teacher(guild), { channel: post });
    await handleDraftFeedback(makeCtx(), i);
    expect(i.text()).toContain("couldn't find a GitHub link");
  });

  test("asks for the session when the post doesn't say and no dates are set", async () => {
    const { guild, find } = await server();
    const post = homeworkPost(find("homework", ChannelType.GuildForum), "nino", [{ content: "https://github.com/nino/api", iso: "2026-11-11T10:00:00Z" }]);
    const i = interaction(guild, teacher(guild), { channel: post });
    await handleDraftFeedback(makeCtx(), i);
    expect(i.text()).toContain("which session");
  });
});
