import { beforeAll, describe, expect, test } from "bun:test";
import { ChannelType, Collection } from "discord.js";
import { AiGuard } from "../../src/ai/guard.ts";
import { buildTutorInput } from "../../src/ai/prompts.ts";
import { loadFaq, loadServerConfig } from "../../src/core/config.ts";
import type { Ctx } from "../../src/core/context.ts";
import { openDb } from "../../src/core/db.ts";
import {
  addressedTo,
  collectReplyChain,
  describeMessage,
  handleMention,
  isReplyToJessieAnswer,
  stripAddress,
  type ChainMessage,
} from "../../src/discord/events/mentions.ts";
import { fakeGuild, fakeMember } from "../helpers/fakeGuild.ts";

beforeAll(() => void (process.env.OPENAI_API_KEY ||= "test-key"));

const BOT = "bot-1";
type Opts = Partial<Omit<ChainMessage, "fetchReference">> & { parent?: ChainMessage };

/** A fake message that can point at a parent, like a Discord reply. */
function msg(id: string, by: string, content: string, opts: Opts = {}): ChainMessage {
  const m: ChainMessage = {
    id,
    author: { id: by, bot: by === BOT, username: by },
    member: by === BOT ? null : { displayName: by.toUpperCase() },
    content,
    embeds: opts.embeds ?? [],
    attachments: opts.attachments,
    reference: opts.parent ? { messageId: opts.parent.id } : null,
    fetchReference: async () => {
      if (!opts.parent) throw new Error("no reference");
      return opts.parent;
    },
  };
  return m;
}

describe("describeMessage", () => {
  test("uses the display name, keeps newlines, and calls the bot Jessie", () => {
    expect(describeMessage(msg("1", "gio", "const a = 1;\nconsole.log(a)"))).toEqual({
      id: "1",
      author: "GIO",
      text: "const a = 1;\nconsole.log(a)",
    });
    expect(describeMessage(msg("2", BOT, "hi")).author).toBe("Jessie");
  });

  test("includes embeds (Jessie's kits and announcements are embeds) and attachments", () => {
    const m = msg("3", BOT, "", {
      embeds: [{ title: "📘 Session 2 kit", description: "Make it faster" }],
      attachments: { values: () => [{ name: "app.js" }, { name: "err.png" }] },
    });
    const text = describeMessage(m).text;
    expect(text).toContain("[embed: 📘 Session 2 kit — Make it faster]");
    expect(text).toContain("[attached: app.js, err.png]");
  });

  test("an empty message says so, and long ones are cut", () => {
    expect(describeMessage(msg("4", "gio", "")).text).toContain("no text");
    expect(describeMessage(msg("5", "gio", "x".repeat(5000))).text).toHaveLength(1500);
  });
});

describe("collectReplyChain", () => {
  test("no reply: nothing", async () => {
    expect(await collectReplyChain(msg("a", "nino", "hello"))).toEqual([]);
  });

  test("a direct reply gives the message replied to", async () => {
    const code = msg("c", "gio", "my code is broken");
    const chain = await collectReplyChain(msg("q", "nino", "@Jessie why?", { parent: code }));
    expect(chain.map((l) => l.text)).toEqual(["my code is broken"]);
  });

  test("follows the chain upward and returns it oldest first (the last item is the direct parent)", async () => {
    const first = msg("1", "gio", "readFile returns undefined");
    const answer = msg("2", BOT, "you forgot await", { parent: first });
    const follow = msg("3", "gio", "where?", { parent: answer });
    const chain = await collectReplyChain(msg("4", "gio", "@Jessie still stuck", { parent: follow }));
    expect(chain.map((l) => l.id)).toEqual(["1", "2", "3"]);
    expect(chain.at(-1)!.text).toBe("where?");
    expect(chain[1]!.author).toBe("Jessie");
  });

  test("stops at the depth limit", async () => {
    let parent = msg("m0", "gio", "root");
    for (let i = 1; i <= 8; i++) parent = msg(`m${i}`, "gio", `reply ${i}`, { parent });
    const chain = await collectReplyChain(msg("q", "nino", "?", { parent }), 3);
    expect(chain).toHaveLength(3);
    expect(chain.at(-1)!.id).toBe("m8");
  });

  test("a deleted parent just ends the chain", async () => {
    const m = msg("q", "nino", "?", { parent: msg("gone", "gio", "x") });
    m.fetchReference = async () => {
      throw new Error("Unknown Message");
    };
    expect(await collectReplyChain(m)).toEqual([]);
  });
});

describe("isReplyToJessieAnswer", () => {
  test("a plain-text answer from Jessie counts", () => {
    expect(isReplyToJessieAnswer(msg("1", BOT, "an answer"), BOT)).toBe(true);
  });
  test("her embeds (reminders, kits, announcements) don't", () => {
    expect(isReplyToJessieAnswer(msg("1", BOT, "", { embeds: [{ title: "Session 2 is tomorrow" }] }), BOT)).toBe(false);
  });
  test("other people's messages and no reply don't", () => {
    expect(isReplyToJessieAnswer(msg("1", "gio", "hi"), BOT)).toBe(false);
    expect(isReplyToJessieAnswer(null, BOT)).toBe(false);
  });
});

describe("buildTutorInput with a reply chain", () => {
  const input = buildTutorInput({
    question: "why?",
    author: "Nino",
    replyChain: [
      { author: "Gio", text: "my fetch returns a Promise" },
      { author: "Jessie", text: "add await" },
    ],
    context: [{ author: "Someone", text: "unrelated" }],
  });
  test("labels the chain and says the last message is the one being asked about", () => {
    expect(input).toContain("<reply_chain>");
    expect(input).toContain("Gio: my fetch returns a Promise");
    expect(input).toContain("Jessie: add await");
    expect(input).toContain("LAST message is the one they replied to directly");
  });
  test("puts the chain before the background and the question last", () => {
    expect(input.indexOf("<reply_chain>")).toBeLessThan(input.indexOf("<recent_channel_messages>"));
    expect(input.indexOf("<recent_channel_messages>")).toBeLessThan(input.indexOf("<student_question"));
  });
  test("no chain, no block", () => {
    expect(buildTutorInput({ question: "q", author: "a" })).not.toContain("<reply_chain>");
  });
});

// ── handleMention: who gets an answer ────────────────────────────────
// The guard allows 0 requests, so anything that would reach the AI stops at the limit message
// instead; that is how these tests see that Jessie decided to answer, without calling OpenAI.

const config = loadServerConfig();
function makeCtx(): Ctx {
  const db = openDb(":memory:");
  return { config, faq: loadFaq(), db, guard: new AiGuard(db, { dailyLimit: 0, cooldownSeconds: 0 }) };
}

const ROLE = "role-jessie"; // Jessie's bot-managed role

function discordMessage(opts: {
  content: string;
  mentionsBot?: boolean;
  parent?: ChainMessage;
  channelName?: string;
  channelType?: ChannelType;
  /** Make it a thread under a forum with this name. */
  threadIn?: string;
}) {
  const { guild } = fakeGuild();
  const replies: any[] = [];
  const base = {
    sendTyping: async () => {},
    messages: { fetch: async () => new Collection() },
  };
  const channel: any = opts.threadIn
    ? { ...base, type: ChannelType.PublicThread, name: "nino's post", isThread: () => true, parent: { type: ChannelType.GuildForum, name: opts.threadIn } }
    : { ...base, type: opts.channelType ?? ChannelType.GuildText, name: opts.channelName ?? "💬┃general-chat", isThread: () => false };
  const student = fakeMember(guild, { id: "nino", roleNames: [] });
  const message: any = {
    id: "q1",
    content: opts.content,
    author: { id: "nino", bot: false, username: "nino" },
    member: student,
    guild: {
      members: {
        fetch: async () => student,
        me: { roles: { cache: new Collection([[ROLE, { id: ROLE, managed: true }], ["role-bot", { id: "role-bot", managed: false }]]) } },
      },
    },
    channel,
    createdAt: new Date("2026-11-12T10:00:00Z"),
    client: { user: { id: BOT } },
    mentions: { everyone: false, users: { has: (id: string) => Boolean(opts.mentionsBot) && id === BOT } },
    reference: opts.parent ? { messageId: opts.parent.id } : null,
    fetchReference: async () => opts.parent,
    reply: async (p: any) => void replies.push(p.content ?? p),
    react: async () => ({ users: { remove: async () => {} } }),
  };
  return { message, replies };
}

describe("addressedTo: every way of talking to Jessie", () => {
  const base = { content: "", userMentioned: false, roleIds: [ROLE], parent: null, botId: BOT };

  test("a real @Jessie", () => {
    expect(addressedTo({ ...base, content: `<@${BOT}> hi`, userMentioned: true })).toBe("mention");
  });
  test("the Jessie ROLE, which autocomplete offers next to the bot", () => {
    expect(addressedTo({ ...base, content: `<@&${ROLE}> why does this fail?` })).toBe("role");
  });
  test("some other role is not her", () => {
    expect(addressedTo({ ...base, content: "<@&somebody-elses-role> hi" })).toBeUndefined();
  });
  test('"@Jessie" typed without picking from the list', () => {
    expect(addressedTo({ ...base, content: "@Jessie what is a promise" })).toBe("text");
    expect(addressedTo({ ...base, content: "hey (@jessie) help" })).toBe("text");
    expect(addressedTo({ ...base, content: "კითხვა @Jessie, რა არის async?" })).toBe("text");
  });
  test("talking ABOUT Jessie, or an email address, is not talking TO her", () => {
    expect(addressedTo({ ...base, content: "Jessie is a nice bot" })).toBeUndefined();
    expect(addressedTo({ ...base, content: "mail me at nino@jessie.com" })).toBeUndefined();
    expect(addressedTo({ ...base, content: "I like jessie" })).toBeUndefined();
  });
  test("a reply to her answer, with no mention at all", () => {
    expect(addressedTo({ ...base, content: "and why?", parent: msg("a", BOT, "answer") })).toBe("reply");
  });
  test("the plain real mention wins over the others", () => {
    expect(addressedTo({ ...base, content: `<@&${ROLE}> @jessie`, userMentioned: true, parent: msg("a", BOT, "x") })).toBe("mention");
  });
});

describe("stripAddress", () => {
  const strip = (s: string) => stripAddress(s, BOT, [ROLE]);
  test("removes every form of the address", () => {
    expect(strip(`<@${BOT}> why?`)).toBe("why?");
    expect(strip(`<@!${BOT}> why?`)).toBe("why?");
    expect(strip(`<@&${ROLE}> why?`)).toBe("why?");
    expect(strip("@Jessie why?")).toBe("why?");
    expect(strip("why? @jessie")).toBe("why?");
  });
  test("drops the comma after it", () => {
    expect(strip("@Jessie, why does this fail?")).toBe("why does this fail?");
    expect(strip(`<@${BOT}>: explain`)).toBe("explain");
  });
  test("keeps the rest, including code and line breaks", () => {
    expect(strip(`<@${BOT}> fix this:\n\`\`\`js\nawait x\n\`\`\``)).toBe("fix this:\n```js\nawait x\n```");
  });
  test("an address on its own leaves nothing", () => {
    expect(strip(`<@${BOT}>`)).toBe("");
  });
  test("does not eat other mentions or the word in an email", () => {
    expect(strip(`<@${BOT}> ask <@222> about nino@jessie.com`)).toBe("ask <@222> about nino@jessie.com");
  });
});

describe("link previews are not announcements", () => {
  const linkPreview = { title: "Node.js docs", description: "page text", data: { type: "link" } };
  test("an answer that contains a link (so Discord added a preview) can still be replied to", () => {
    expect(isReplyToJessieAnswer(msg("a", BOT, "see https://nodejs.org", { embeds: [linkPreview] }), BOT)).toBe(true);
  });
  test("a real rich embed (kit, reminder) still is not", () => {
    expect(isReplyToJessieAnswer(msg("a", BOT, "", { embeds: [{ title: "Kit", data: { type: "rich" } }] }), BOT)).toBe(false);
  });
  test("text from a link preview is never fed to the model", () => {
    const text = describeMessage(msg("a", "gio", "look: https://x.dev", { embeds: [linkPreview] })).text;
    expect(text).toBe("look: https://x.dev");
    expect(text).not.toContain("page text");
  });
});

describe("handleMention answers in more places and for more kinds of tag", () => {
  const answered = (replies: any[]) => replies.join(" ").includes("today's 0 questions");

  test("the Jessie role instead of the bot", async () => {
    const { message, replies } = discordMessage({ content: `<@&${ROLE}> what is a Promise?` });
    await handleMention(makeCtx(), message);
    expect(answered(replies)).toBe(true);
  });

  test('a typed "@Jessie"', async () => {
    const { message, replies } = discordMessage({ content: "@Jessie what is a Promise?" });
    await handleMention(makeCtx(), message);
    expect(answered(replies)).toBe(true);
  });

  test("the text chat of the voice room", async () => {
    const { message, replies } = discordMessage({ content: `<@${BOT}> hi`, mentionsBot: true, channelType: ChannelType.GuildVoice, channelName: "🔊┃Workshop Voice" });
    await handleMention(makeCtx(), message);
    expect(answered(replies)).toBe(true);
  });

  test("#instructor-notes and channels you add yourself", async () => {
    for (const channelName of ["📋┃instructor-notes", "my-own-room"]) {
      const { message, replies } = discordMessage({ content: `<@${BOT}> hi`, mentionsBot: true, channelName });
      await handleMention(makeCtx(), message);
      expect(answered(replies)).toBe(true);
    }
  });

  test("any thread, such as a post in #showcase", async () => {
    const { message, replies } = discordMessage({ content: `<@${BOT}> hi`, mentionsBot: true, threadIn: "🏆┃showcase" });
    await handleMention(makeCtx(), message);
    expect(answered(replies)).toBe(true);
  });

  test("a reply to an /ask-style answer that contains a link, without a mention", async () => {
    const answer = msg("a1", BOT, "> why?\n\nSee https://nodejs.org/api/fs.html", {
      embeds: [{ title: "File system", description: "Node.js docs", data: { type: "link" } }],
    });
    const { message, replies } = discordMessage({ content: "and what about readFile?", parent: answer });
    await handleMention(makeCtx(), message);
    expect(answered(replies)).toBe(true);
  });

  test("read-only channels stay ignored even when tagged", async () => {
    for (const channelName of ["📣┃announcements", "❓┃faq", "📌┃start-here"]) {
      const { message, replies } = discordMessage({ content: `<@${BOT}> hi`, mentionsBot: true, channelName });
      await handleMention(makeCtx(), message);
      expect(replies).toEqual([]);
    }
  });

  test('a message that merely talks about Jessie is ignored', async () => {
    const { message, replies } = discordMessage({ content: "Jessie is really helpful" });
    await handleMention(makeCtx(), message);
    expect(replies).toEqual([]);
  });
});

describe("handleMention decides who to answer", () => {
  test("an ordinary message is ignored", async () => {
    const { message, replies } = discordMessage({ content: "just chatting" });
    await handleMention(makeCtx(), message);
    expect(replies).toEqual([]);
  });

  test("a plain mention is answered", async () => {
    const { message, replies } = discordMessage({ content: `<@${BOT}> what is a Promise?`, mentionsBot: true });
    await handleMention(makeCtx(), message);
    expect(replies.join(" ")).toContain("today's 0 questions"); // reached the AI gate
  });

  test("a reply to one of Jessie's answers continues the conversation WITHOUT a mention", async () => {
    const jessie = msg("a1", BOT, "You forgot `await`.");
    const { message, replies } = discordMessage({ content: "where exactly?", parent: jessie });
    await handleMention(makeCtx(), message);
    expect(replies.join(" ")).toContain("today's 0 questions");
  });

  test("a reply to one of Jessie's embeds (a reminder) is ignored", async () => {
    const reminder = msg("r1", BOT, "", { embeds: [{ title: "Session 3 is tomorrow" }] });
    const { message, replies } = discordMessage({ content: "thanks!", parent: reminder });
    await handleMention(makeCtx(), message);
    expect(replies).toEqual([]);
  });

  test("a reply to another student with no mention is ignored", async () => {
    const gio = msg("g1", "gio", "my code fails");
    const { message, replies } = discordMessage({ content: "same here", parent: gio });
    await handleMention(makeCtx(), message);
    expect(replies).toEqual([]);
  });

  test("replying to someone's message with just '@Jessie' asks about THAT message", async () => {
    const gio = msg("g1", "gio", "const x = await");
    const { message, replies } = discordMessage({ content: `<@${BOT}>`, mentionsBot: true, parent: gio });
    await handleMention(makeCtx(), message);
    expect(replies.join(" ")).not.toContain("Yes?"); // not the "ask me something" prompt
    expect(replies.join(" ")).toContain("today's 0 questions");
  });

  test("a bare '@Jessie' with nothing replied to still asks what they want", async () => {
    const { message, replies } = discordMessage({ content: `<@${BOT}>`, mentionsBot: true });
    await handleMention(makeCtx(), message);
    expect(replies.join(" ")).toContain("Yes?");
  });

  test("channels where Jessie doesn't answer are ignored, even with a mention", async () => {
    const { message, replies } = discordMessage({ content: `<@${BOT}> hi`, mentionsBot: true, channelName: "📣┃announcements" });
    await handleMention(makeCtx(), message);
    expect(replies).toEqual([]);
  });
});
