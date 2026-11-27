import { describe, expect, test } from "bun:test";
import { ChannelType, Collection, PermissionFlagsBits as P, type Guild } from "discord.js";
import { loadServerConfig } from "../../src/core/config.ts";
import { selfCheck } from "../../src/discord/shared/health.ts";
import { channelDisplayName } from "../../src/server/names.ts";

const config = loadServerConfig();
const ALL = new Set([P.ViewChannel, P.ReadMessageHistory, P.SendMessages, P.SendMessagesInThreads]);

/** A guild where Jessie can do everything, built from the real config, ready to be broken. */
function world(opts: { hasBotRole?: boolean; botRoleExists?: boolean; addFails?: boolean } = {}) {
  const { hasBotRole = true, botRoleExists = true, addFails = false } = opts;
  const roles = new Collection<string, any>();
  roles.set("jessie", { id: "jessie", name: "Jessie", managed: true });
  if (botRoleExists) roles.set("bot", { id: "bot", name: config.roles.bot.name, managed: false });

  const added: string[] = [];
  const myRoles = new Collection<string, any>([["jessie", roles.get("jessie")]]);
  if (hasBotRole && botRoleExists) myRoles.set("bot", roles.get("bot"));

  const perms = new Map<string, Set<bigint>>(); // channel name → what Jessie may do there
  const channels = new Collection<string, any>();
  let n = 0;
  for (const cat of config.categories)
    for (const c of cat.channels) {
      const type = c.type === "text" ? ChannelType.GuildText : c.type === "voice" ? ChannelType.GuildVoice : ChannelType.GuildForum;
      const name = channelDisplayName(c);
      perms.set(c.name, new Set(ALL));
      channels.set(String(++n), {
        id: String(n), name, type,
        permissionsFor: () => ({ has: (f: bigint) => perms.get(c.name)!.has(f) }),
      });
    }

  const guild = {
    roles: { cache: roles },
    channels: { cache: channels },
    members: {
      me: {
        roles: {
          cache: myRoles,
          add: async (role: any) => {
            if (addFails) throw new Error("Missing Permissions");
            added.push(role.name);
            myRoles.set(role.id, role);
          },
        },
      },
    },
  } as unknown as Guild;
  return { guild, perms, added, myRoles };
}

describe("selfCheck", () => {
  test("a healthy server has no problems", async () => {
    expect(await selfCheck(world().guild, config)).toEqual([]);
  });

  test("a lost Bot role is put back and reported", async () => {
    const w = world({ hasBotRole: false });
    const problems = await selfCheck(w.guild, config);
    expect(w.added).toEqual([config.roles.bot.name]);
    expect(w.myRoles.has("bot")).toBe(true);
    expect(problems).toHaveLength(1);
    expect(problems[0]).toContain("put it back");
  });

  test("if she can't put it back she says how you can", async () => {
    const problems = await selfCheck(world({ hasBotRole: false, addFails: true }).guild, config);
    expect(problems[0]).toContain("couldn't re-add it");
    expect(problems[0]).toContain("bun run setup --apply");
  });

  test("a deleted Bot role is reported with the fix", async () => {
    const problems = await selfCheck(world({ botRoleExists: false }).guild, config);
    expect(problems[0]).toContain("doesn't exist");
    expect(problems[0]).toContain("bun run setup --apply");
  });

  test("a channel where she can't post is named", async () => {
    const w = world();
    w.perms.get("general-chat")!.delete(P.SendMessages);
    const problems = await selfCheck(w.guild, config);
    expect(problems).toHaveLength(1);
    expect(problems[0]).toMatch(/can't post in it: #💬┃general-chat/);
  });

  test("a channel she can't even see is named", async () => {
    const w = world();
    w.perms.set("instructor-notes", new Set());
    const problems = await selfCheck(w.guild, config);
    expect(problems.some((p) => p.includes("see it") && p.includes("instructor-notes"))).toBe(true);
  });

  test("in a forum, posting means posting in its threads", async () => {
    const w = world();
    w.perms.get("homework")!.delete(P.SendMessagesInThreads);
    expect((await selfCheck(w.guild, config)).some((p) => p.includes("homework"))).toBe(true);
    // SendMessages alone is not enough there, and its absence is fine when the thread right is present.
    const ok = world();
    ok.perms.get("homework")!.delete(P.SendMessages);
    expect(await selfCheck(ok.guild, config)).toEqual([]);
  });

  test("voice channels are not checked, and channels that don't exist yet are skipped", async () => {
    const w = world();
    w.perms.set("Workshop Voice", new Set());
    for (const [id, ch] of w.guild.channels.cache as Collection<string, any>)
      if (ch.name.includes("showcase")) (w.guild.channels.cache as Collection<string, any>).delete(id);
    expect(await selfCheck(w.guild, config)).toEqual([]);
  });

  test("the reported cause: slash commands work but she can post nowhere", async () => {
    const w = world();
    for (const [, set] of w.perms) {
      set.delete(P.SendMessages);
      set.delete(P.SendMessagesInThreads);
    }
    const problems = await selfCheck(w.guild, config);
    expect(problems.length).toBeGreaterThan(10); // every text channel and forum
  });
});
