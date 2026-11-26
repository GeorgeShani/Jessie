import { describe, expect, test } from "bun:test";
import { ChannelType, DiscordAPIError } from "discord.js";
import { loadServerConfig } from "../../src/core/config.ts";
import { ensureServer } from "../../src/server/ensure.ts";
import { ensureInvite } from "../../src/server/invite.ts";
import { normalizeName } from "../../src/server/names.ts";
import { requiredBotPermissions } from "../../src/server/overwrites.ts";
import { PermissionFlagsBits } from "discord.js";
import { fakeGuild } from "../helpers/fakeGuild.ts";

const config = loadServerConfig();
const general = (channels: Map<string, any>) =>
  [...channels.values()].find((c) => c.type === ChannelType.GuildText && normalizeName(c.name) === "general-chat")!;
const noPerm = () =>
  new DiscordAPIError({ code: 50013, message: "Missing Permissions" }, 50013, 403, "GET", "url", {});

async function built() {
  const fake = fakeGuild();
  await ensureServer(fake.guild, config, true);
  return fake;
}

describe("the student invite lands people in #general-chat", () => {
  test("creates one permanent, unlimited invite on #general-chat", async () => {
    const { guild, channels } = await built();
    const { lines, url } = await ensureInvite(guild, config, true);
    expect(lines).toEqual(["+ permanent invite link → #💬┃general-chat"]);
    expect(url).toMatch(/^https:\/\/discord\.gg\//);

    const invites = [...general(channels).invites.values()];
    expect(invites).toHaveLength(1);
    expect(invites[0]).toMatchObject({ maxAge: 0, maxUses: 0, temporary: false, channelId: general(channels).id });
  });

  test("a dry run reports it but creates nothing", async () => {
    const { guild, channels } = await built();
    const { lines, url } = await ensureInvite(guild, config, false);
    expect(lines).toHaveLength(1);
    expect(url).toBeUndefined();
    expect(general(channels).invites.size).toBe(0);
  });

  test("running again reuses the invite: nothing to do, same link", async () => {
    const { guild, channels } = await built();
    const first = await ensureInvite(guild, config, true);
    const second = await ensureInvite(guild, config, true);
    expect(second.lines).toEqual([]);
    expect(second.url).toBe(first.url);
    expect(general(channels).invites.size).toBe(1);
  });

  test("an invite you made yourself is kept, not duplicated", async () => {
    const { guild, channels } = await built();
    const mine = await general(channels).createInvite({ maxAge: 0, maxUses: 0, temporary: false });
    const { lines, url } = await ensureInvite(guild, config, true);
    expect(lines).toEqual([]);
    expect(url).toBe(mine.url);
  });

  test("expiring, limited or temporary invites don't count as the student link", async () => {
    const { guild, channels } = await built();
    const ch = general(channels);
    await ch.createInvite({ maxAge: 86400, maxUses: 0, temporary: false }); // expires
    await ch.createInvite({ maxAge: 0, maxUses: 5, temporary: false }); // limited
    await ch.createInvite({ maxAge: 0, maxUses: 0, temporary: true }); // kicks offline members
    const { lines, url } = await ensureInvite(guild, config, true);
    expect(lines).toHaveLength(1);
    expect(url).toBeDefined();
    expect(ch.invites.size).toBe(4);
  });

  test("an invite on another channel doesn't count", async () => {
    const { guild, channels } = await built();
    const faq = [...channels.values()].find((c) => normalizeName(c.name) === "faq" && c.type === ChannelType.GuildText)!;
    await faq.createInvite({ maxAge: 0, maxUses: 0, temporary: false });
    expect((await ensureInvite(guild, config, true)).lines).toHaveLength(1);
  });

  test("after a teardown the old links are gone and a fresh one is made", async () => {
    const { guild, channels } = await built();
    const old = await ensureInvite(guild, config, true);
    // Deleting the channel deletes its invites; setup rebuilds the channel.
    channels.delete(general(channels).id);
    await ensureServer(guild, config, true);
    const fresh = await ensureInvite(guild, config, true);
    expect(fresh.lines).toHaveLength(1);
    expect(fresh.url).toBeDefined();
    void old;
  });

  test("before #general-chat exists it waits instead of failing", async () => {
    const { guild } = fakeGuild();
    const { lines, url } = await ensureInvite(guild, config, true);
    expect(lines[0]).toStartWith("·");
    expect(url).toBeUndefined();
  });

  test("without Manage Channels it explains how to make one by hand", async () => {
    const { guild, channels } = await built();
    general(channels).fetchInvites = async () => {
      throw noPerm();
    };
    const { lines } = await ensureInvite(guild, config, true);
    expect(lines[0]).toStartWith("!");
    expect(lines[0]).toContain("Invite People");
  });

  test("without Create Invite it says so and doesn't crash", async () => {
    const { guild, channels } = await built();
    general(channels).createInvite = async () => {
      throw noPerm();
    };
    const { lines, url } = await ensureInvite(guild, config, true);
    expect(lines[0]).toStartWith("!");
    expect(lines[0]).toContain("Create Invite");
    expect(url).toBeUndefined();
  });

  test("other errors still surface", async () => {
    const { guild, channels } = await built();
    general(channels).fetchInvites = async () => {
      throw new Error("network down");
    };
    await expect(ensureInvite(guild, config, true)).rejects.toThrow("network down");
  });
});

test("Jessie's required permissions include Create Invite", () => {
  expect(requiredBotPermissions(config.categories) & PermissionFlagsBits.CreateInstantInvite).toBe(
    PermissionFlagsBits.CreateInstantInvite,
  );
});
