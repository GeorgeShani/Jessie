import { describe, expect, test } from "bun:test";
import {
  ChannelType,
  OverwriteType,
  PermissionFlagsBits,
  PermissionsBitField,
} from "discord.js";
import { colorToInt, loadServerConfig } from "../../src/core/config.ts";
import { categoryDisplayName, channelDisplayName, normalizeName } from "../../src/server/names.ts";
import { ensureServer } from "../../src/server/ensure.ts";
import { requiredBotPermissions } from "../../src/server/overwrites.ts";
import { fakeGuild } from "../helpers/fakeGuild.ts";

const config = loadServerConfig();
const changeLines = (lines: string[]) => lines.filter((l) => !l.startsWith("!") && !l.startsWith("·"));
const find = (channels: Map<string, any>, plain: string, type?: ChannelType) =>
  [...channels.values()].find(
    (c) => normalizeName(c.name) === normalizeName(plain) && (type === undefined || c.type === type),
  );
const channelCount = config.categories.reduce((n, c) => n + c.channels.length, 0);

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

  test("warns when Graduate sits at or above Jessie's role, so she couldn't assign it", async () => {
    const { guild, roles } = fakeGuild();
    await ensureServer(guild, config, true);
    [...roles.values()].find((r) => r.name === "Graduate").position = 100; // Jessie's role is at 100
    const lines = await ensureServer(guild, config, false);
    expect(lines.some((l) => l.startsWith("!") && l.includes("Graduate"))).toBe(true);
  });

  test("apply builds coloured roles, emoji-named categories and channels, and the welcome message", async () => {
    const { guild, roles, channels, sent } = fakeGuild();
    await ensureServer(guild, config, true);

    const specs = [config.roles.instructor, config.roles.student, config.roles.bot, ...config.roles.badges, config.roles.graduate];
    for (const spec of specs) {
      const role = [...roles.values()].find((r) => r.name === spec.name);
      expect(role).toBeDefined();
      expect(role.colors.primaryColor).toBe(colorToInt(spec.color));
    }
    expect([...roles.values()].find((r) => r.name === "Instructor").hoist).toBe(true);
    expect([...roles.values()].find((r) => r.name === "Graduate").hoist).toBe(true);
    expect([...roles.values()].some((r) => r.name === "Verified")).toBe(false);

    const names = [...channels.values()].map((c) => c.name);
    for (const cat of config.categories) {
      expect(names).toContain(categoryDisplayName(cat));
      for (const ch of cat.channels) expect(names).toContain(channelDisplayName(ch));
    }
    expect(names).toContain("📣┃announcements");
    expect(names).toContain("🔊┃Workshop Voice");
    expect(names).toContain("👋 Welcome");
    expect(names.some((n) => n.includes("verify"))).toBe(false);

    const homework = find(channels, "homework", ChannelType.GuildForum);
    expect(homework.name).toBe("📤┃homework");
    expect(homework.topic).toContain("S2");

    // Channels are created before the welcome content, so it goes out in the same run.
    expect(sent.map((s) => s.channel)).toEqual(["📌┃start-here"]);
  });

  test("the welcome message uses emojis", async () => {
    const { guild, sent } = fakeGuild();
    await ensureServer(guild, config, true);
    const embed = (sent[0]!.payload as any).embeds[0].data;
    expect(embed.title).toMatch(/^🚀/);
    expect(embed.description).toContain("🎓");
    expect(embed.description).toContain("Student");
    expect(embed.description).not.toMatch(/#verify/);
  });

  test("a second apply changes nothing at all", async () => {
    const { guild, sent } = fakeGuild();
    await ensureServer(guild, config, true);
    const postsAfterFirst = sent.length;
    const second = await ensureServer(guild, config, true);
    expect(changeLines(second)).toEqual([]);
    expect(sent).toHaveLength(postsAfterFirst);
  });

  test("an old server with plain names is RENAMED to the emoji names, not duplicated", async () => {
    const { guild, channels, makeChannel } = fakeGuild();
    // What the first version of setup left behind: plain names.
    const welcome = makeChannel({ name: "Welcome", type: ChannelType.GuildCategory });
    const old = makeChannel({ name: "announcements", type: ChannelType.GuildText, parent: welcome.id });
    const oldStart = makeChannel({ name: "start-here", type: ChannelType.GuildText, parent: welcome.id });
    const before = channels.size;

    const lines = await ensureServer(guild, config, true);
    expect(lines).toContain('~ rename category "Welcome" → "👋 Welcome"');
    expect(lines.some((l) => l.startsWith("~ rename #start-here → #📌┃start-here"))).toBe(true);
    expect(welcome.name).toBe("👋 Welcome");
    expect(oldStart.name).toBe("📌┃start-here");
    // announcements lives in General in the config, so it is NOT in Welcome: a new one is made.
    expect(old.name).toBe("announcements");
    // No second "Welcome" category or second start-here.
    expect([...channels.values()].filter((c) => normalizeName(c.name) === "welcome")).toHaveLength(1);
    expect([...channels.values()].filter((c) => normalizeName(c.name) === "start-here")).toHaveLength(1);
    expect(channels.size).toBeGreaterThan(before);

    expect(changeLines(await ensureServer(guild, config, true))).toEqual([]);
  });

  test("changing an emoji in the config renames the channel on the next run", async () => {
    const { guild, channels } = fakeGuild();
    await ensureServer(guild, config, true);
    const edited = structuredClone(config);
    edited.categories[1]!.channels[0]!.emoji = "🔔";
    const lines = await ensureServer(guild, edited, true);
    expect(lines).toContain("~ rename #📣┃announcements → #🔔┃announcements");
    expect(find(channels, "announcements")!.name).toBe("🔔┃announcements");
    expect(changeLines(await ensureServer(guild, edited, true))).toEqual([]);
  });

  test("a changed role colour recolours the existing role; it isn't recreated", async () => {
    const { guild, roles } = fakeGuild();
    await ensureServer(guild, config, true);
    const rolesBefore = roles.size;
    const edited = structuredClone(config);
    edited.roles.student.color = "#00FF00";
    const lines = await ensureServer(guild, edited, true);
    expect(lines).toContain('~ colour of role "Student" → #00FF00');
    expect([...roles.values()].find((r) => r.name === "Student").colors.primaryColor).toBe(0x00ff00);
    expect(roles.size).toBe(rolesBefore);
  });

  test("a hand-recoloured role is put back; a dry run reports it without changing it", async () => {
    const { guild, roles } = fakeGuild();
    await ensureServer(guild, config, true);
    const badge = [...roles.values()].find((r) => r.name === config.roles.badges[0]!.name);
    badge.colors.primaryColor = 0x123456;
    const dry = await ensureServer(guild, config, false);
    expect(dry.some((l) => l.startsWith("~ colour of role"))).toBe(true);
    expect(badge.colors.primaryColor).toBe(0x123456);
    await ensureServer(guild, config, true);
    expect(badge.colors.primaryColor).toBe(colorToInt(config.roles.badges[0]!.color));
  });

  test("all categories and channels are public to read; only the staff channel and the Collab Room are hidden", async () => {
    const { guild, channels } = fakeGuild();
    await ensureServer(guild, config, true);
    for (const cat of config.categories)
      for (const cfg of cat.channels) {
        const type =
          cfg.type === "text" ? ChannelType.GuildText : cfg.type === "voice" ? ChannelType.GuildVoice : ChannelType.GuildForum;
        const ch = find(channels, cfg.name, type)!;
        const everyone = ch.permissionOverwrites.cache.get("everyone");
        const hidden = (everyone.deny.bitfield & PermissionFlagsBits.ViewChannel) !== 0n;
        expect(hidden).toBe(Boolean(cfg.staffOnly || cfg.membersOnly));
      }
  });

  test("no duplicate channels, even for the voice channel with a space in its name", async () => {
    const { guild, channels } = fakeGuild();
    await ensureServer(guild, config, true);
    const before = channels.size;
    await ensureServer(guild, config, true);
    expect(channels.size).toBe(before);
    expect(before).toBe(config.categories.length + channelCount);
    // Workshop Voice and the Collab Room, one of each, however many times setup runs.
    expect([...channels.values()].filter((c) => c.type === ChannelType.GuildVoice)).toHaveLength(2);
  });

  test("#general-chat becomes the default (system messages) channel", async () => {
    const { guild, channels } = fakeGuild();
    const dry = await ensureServer(guild, config, false);
    expect(dry.some((l) => l.includes("default"))).toBe(true);
    expect((guild as any).systemChannelId).toBeNull();

    await ensureServer(guild, config, true);
    const general = find(channels, "general-chat")!;
    expect((guild as any).systemChannelId).toBe(general.id);
    expect(changeLines(await ensureServer(guild, config, true))).toEqual([]);
  });

  test("without Manage Server, setup prints the manual step instead of failing", async () => {
    const { guild, me } = fakeGuild();
    me.permissions = new PermissionsBitField(PermissionFlagsBits.ManageChannels);
    const lines = await ensureServer(guild, config, true);
    expect(lines.some((l) => l.startsWith("!") && l.includes("System Messages Channel"))).toBe(true);
    expect((guild as any).systemChannelId).toBeNull();
  });

  describe("the missing-permissions warning", () => {
    const warning = (lines: string[]) => lines.find((l) => l.startsWith("!") && l.includes("missing permissions"));

    test("lists what Jessie actually lacks", async () => {
      const { guild, me } = fakeGuild();
      me.permissions = new PermissionsBitField(PermissionFlagsBits.ManageChannels);
      const w = warning(await ensureServer(guild, config, false))!;
      expect(w).toContain("ManageRoles");
      expect(w).toContain("SendMessagesInThreads");
      expect(w).not.toContain("ManageChannels");
    });

    test("is silent when she has everything required — extra permissions don't matter", async () => {
      const { guild, me } = fakeGuild();
      me.permissions = new PermissionsBitField(
        requiredBotPermissions(config.categories) | PermissionFlagsBits.CreateInstantInvite | PermissionFlagsBits.UseExternalEmojis,
      );
      expect(warning(await ensureServer(guild, config, false))).toBeUndefined();
    });

    test("is silent for an Administrator", async () => {
      const { guild } = fakeGuild(); // the default fake has Administrator
      expect(warning(await ensureServer(guild, config, false))).toBeUndefined();
    });
  });

  describe("a channel Jessie can't edit doesn't stop the rest", () => {
    const denied = () => Object.assign(new Error("Missing Access"), { code: 50001 });

    test("it is reported with the fix, and every other channel is still repaired", async () => {
      const { guild, channels } = fakeGuild();
      await ensureServer(guild, config, true);
      const voice = find(channels, "Workshop Voice", ChannelType.GuildVoice)!;
      const session1 = find(channels, "session-1")!;
      // Both lose their overwrites (as if the Bot role had been deleted); the voice one can't be repaired.
      voice.permissionOverwrites.cache.clear();
      session1.permissionOverwrites.cache.clear();
      voice.permissionOverwrites.set = async () => {
        throw denied();
      };

      const lines = await ensureServer(guild, config, true);
      const warning = lines.find((l) => l.startsWith("!") && l.includes("Workshop Voice"))!;
      expect(warning).toContain("Missing Access");
      expect(warning).toContain("Connect");
      expect(warning).toContain('"Bot" role');
      expect(session1.permissionOverwrites.cache.size).toBeGreaterThan(0); // still fixed
    });

    test("an unexpected error on a text channel is reported, not thrown", async () => {
      const { guild, channels } = fakeGuild();
      await ensureServer(guild, config, true);
      const faq = find(channels, "faq")!;
      faq.permissionOverwrites.cache.clear();
      faq.permissionOverwrites.set = async () => {
        throw new Error("boom");
      };
      const lines = await ensureServer(guild, config, true);
      expect(lines.some((l) => l.startsWith("!") && l.includes("boom"))).toBe(true);
    });
  });

  test("a channel added by hand is left alone", async () => {
    const { guild, channels } = fakeGuild();
    await ensureServer(guild, config, true);
    const manual = await (guild.channels as any).create({ name: "my-own-room", type: ChannelType.GuildText });
    await ensureServer(guild, config, true);
    expect(channels.has(manual.id)).toBe(true);
    expect(manual.name).toBe("my-own-room");
  });

  test("hand-edited permissions on managed roles are corrected; others survive", async () => {
    const { guild, channels } = fakeGuild();
    await ensureServer(guild, config, true);
    const general = find(channels, "general-chat")!;
    const student = [...(guild.roles as any).cache.values()].find((r: any) => r.name === "Student");
    general.permissionOverwrites.cache.set(student.id, {
      id: student.id, type: OverwriteType.Role, allow: { bitfield: 0n }, deny: { bitfield: PermissionFlagsBits.ViewChannel },
    });
    general.permissionOverwrites.cache.set("member-1", {
      id: "member-1", type: OverwriteType.Member, allow: { bitfield: PermissionFlagsBits.ViewChannel }, deny: { bitfield: 0n },
    });
    const lines = await ensureServer(guild, config, true);
    expect(lines.some((l) => l.includes("permissions on #💬┃general-chat"))).toBe(true);
    expect(general.permissionOverwrites.cache.get(student.id).allow.bitfield & PermissionFlagsBits.SendMessages).toBe(PermissionFlagsBits.SendMessages);
    expect(general.permissionOverwrites.cache.has("member-1")).toBe(true);
  });

  test("an edited welcome text is updated in place, not duplicated", async () => {
    const { guild, sent } = fakeGuild();
    await ensureServer(guild, config, true);
    const edited = structuredClone(config);
    edited.startHere.message = "A new welcome.";
    const lines = await ensureServer(guild, edited, true);
    expect(lines.some((l) => l.startsWith("~ welcome message"))).toBe(true);
    expect(sent).toHaveLength(1);
  });
});

