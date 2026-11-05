import { describe, expect, test } from "bun:test";
import {
  ChannelType,
  Collection,
  OverwriteType,
  PermissionFlagsBits,
  PermissionsBitField,
  type Guild,
} from "discord.js";
import { loadServerConfig } from "../src/config.ts";
import { ensureServer } from "../src/server/ensure.ts";

/** A just-enough in-memory guild: same shapes ensureServer reads and writes. */
function fakeGuild() {
  let nextId = 1000;
  const id = () => String(nextId++);
  const sent: { channel: string; payload: unknown }[] = [];
  const roles = new Collection<string, any>();
  const channels = new Collection<string, any>();

  const everyone = { id: "everyone", name: "@everyone", position: 0 };
  roles.set(everyone.id, everyone);
  const jessieRole = { id: "jessie", name: "Jessie", position: 100 };
  roles.set(jessieRole.id, jessieRole);

  const makeChannel = (opts: any) => {
    const ch: any = {
      id: id(),
      name: opts.type === ChannelType.GuildVoice ? opts.name : String(opts.name).toLowerCase().replace(/\s+/g, "-"),
      type: opts.type,
      parentId: opts.parent ?? null,
      topic: opts.topic ?? null,
      client: { user: { id: "jessie-user" } },
      permissionOverwrites: {
        cache: new Collection<string, any>(),
        set: async (list: any[]) => {
          ch.permissionOverwrites.cache = new Collection(
            list.map((o) => [o.id, { id: o.id, type: o.type, allow: { bitfield: BigInt(o.allow) }, deny: { bitfield: BigInt(o.deny) } }]),
          );
        },
      },
      setTopic: async (t: string) => void (ch.topic = t),
      // Posted messages persist, like Discord: later runs must find and compare them.
      posted: new Collection<string, any>(),
      messages: { fetch: async () => ch.posted },
      send: async (payload: any) => {
        sent.push({ channel: ch.name, payload });
        const toMessage = (p: any) => ({
          author: { id: "jessie-user" },
          embeds: (p.embeds ?? []).map((e: any) => ({
            title: e.data.title,
            description: e.data.description,
            thumbnail: e.data.thumbnail,
          })),
          components: (p.components ?? []).map((row: any) => ({
            components: row.components.map((b: any) => ({ label: b.data.label })),
          })),
        });
        const message: any = toMessage(payload);
        message.edit = async (p: any) => void Object.assign(message, toMessage(p));
        ch.posted.set(String(sent.length), message);
        return message;
      },
    };
    void ch.permissionOverwrites.set(opts.permissionOverwrites ?? []);
    channels.set(ch.id, ch);
    return ch;
  };

  const me: any = {
    roles: {
      cache: new Collection<string, any>([[jessieRole.id, jessieRole]]),
      highest: jessieRole,
      add: async (role: any) => void me.roles.cache.set(role.id, role),
    },
    permissions: new PermissionsBitField(PermissionFlagsBits.Administrator),
  };

  const guild = {
    roles: {
      cache: roles,
      everyone,
      fetch: async () => roles,
      create: async ({ name }: { name: string }) => {
        const r = { id: id(), name, position: 1 };
        roles.set(r.id, r);
        return r;
      },
    },
    channels: {
      cache: channels,
      fetch: async () => channels,
      create: async (opts: any) => makeChannel(opts),
    },
    members: { me },
  } as unknown as Guild;

  return { guild, roles, channels, sent };
}

const config = loadServerConfig();
const changeLines = (lines: string[]) => lines.filter((l) => !l.startsWith("!") && !l.startsWith("·"));

describe("ensureServer", () => {
  test("a dry run reports changes but writes nothing", async () => {
    const { guild, roles, channels, sent } = fakeGuild();
    const rolesBefore = roles.size;
    const lines = await ensureServer(guild, config, false);
    expect(changeLines(lines).length).toBeGreaterThan(10);
    expect(roles.size).toBe(rolesBefore);
    expect(channels.size).toBe(0);
    expect(sent).toHaveLength(0);
  });

  test("apply builds roles, categories, channels and the welcome messages", async () => {
    const { guild, roles, channels, sent } = fakeGuild();
    await ensureServer(guild, config, true);

    const roleNames = [...roles.values()].map((r) => r.name);
    for (const n of ["Instructor", "Verified", "Bot", ...config.roles.badges.map((b) => b.name)])
      expect(roleNames).toContain(n);

    const names = [...channels.values()].map((c) => c.name);
    for (const n of ["start-here", "verify", "announcements", "homework", "showcase", "instructor-notes", "Workshop Voice", "session-8"])
      expect(names).toContain(n);

    const homework = [...channels.values()].find(
      (c) => c.name === "homework" && c.type === ChannelType.GuildForum,
    );
    expect(homework).toBeDefined();
    expect(homework.topic).toContain("S2");

    // Channels are created before the welcome content, so both messages go out in the same run.
    expect(sent.map((s) => s.channel).sort()).toEqual(["start-here", "verify"]);
  });

  test("a second apply changes nothing at all", async () => {
    const { guild, sent } = fakeGuild();
    await ensureServer(guild, config, true);
    const postsAfterFirst = sent.length;
    const second = await ensureServer(guild, config, true);
    expect(changeLines(second)).toEqual([]);
    expect(sent).toHaveLength(postsAfterFirst);
  });

  test("an edited welcome text is updated in place, not duplicated", async () => {
    const { guild, sent } = fakeGuild();
    await ensureServer(guild, config, true);
    const edited = structuredClone(config);
    edited.startHere.message = "A new welcome.";
    const lines = await ensureServer(guild, edited, true);
    expect(lines.some((l) => l.startsWith("~ welcome message"))).toBe(true);
    expect(sent.filter((s) => s.channel === "start-here")).toHaveLength(1);
  });

  test("no duplicate channels, even for the voice channel with a space in its name", async () => {
    const { guild, channels } = fakeGuild();
    await ensureServer(guild, config, true);
    const before = channels.size;
    await ensureServer(guild, config, true);
    expect(channels.size).toBe(before);
    const voice = [...channels.values()].filter((c) => c.type === ChannelType.GuildVoice);
    expect(voice).toHaveLength(1);
  });

  test("a channel added by hand is left alone", async () => {
    const { guild, channels } = fakeGuild();
    await ensureServer(guild, config, true);
    const manual = await (guild.channels as any).create({ name: "my-own-room", type: ChannelType.GuildText });
    await ensureServer(guild, config, true);
    expect(channels.has(manual.id)).toBe(true);
  });

  test("hand-edited permissions on managed roles are corrected; others survive", async () => {
    const { guild, channels } = fakeGuild();
    await ensureServer(guild, config, true);
    const general = [...channels.values()].find((c) => c.name === "general-chat");
    const verified = [...(guild.roles as any).cache.values()].find((r: any) => r.name === "Verified");
    // Someone breaks Verified's access and adds a member overwrite by hand.
    general.permissionOverwrites.cache.set(verified.id, {
      id: verified.id, type: OverwriteType.Role, allow: { bitfield: 0n }, deny: { bitfield: PermissionFlagsBits.ViewChannel },
    });
    general.permissionOverwrites.cache.set("member-1", {
      id: "member-1", type: OverwriteType.Member, allow: { bitfield: PermissionFlagsBits.ViewChannel }, deny: { bitfield: 0n },
    });
    const lines = await ensureServer(guild, config, true);
    expect(lines.some((l) => l.includes("permissions on #general-chat"))).toBe(true);
    expect(general.permissionOverwrites.cache.get(verified.id).allow.bitfield & PermissionFlagsBits.ViewChannel).toBe(PermissionFlagsBits.ViewChannel);
    expect(general.permissionOverwrites.cache.has("member-1")).toBe(true);
  });
});
