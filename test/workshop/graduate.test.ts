import { describe, expect, test } from "bun:test";
import { DiscordAPIError } from "discord.js";
import { awardBadge } from "../../src/workshop/badges.ts";
import { loadServerConfig } from "../../src/core/config.ts";
import { openDb } from "../../src/core/db.ts";
import { grantGraduateIfComplete } from "../../src/workshop/graduate.ts";
import { ensureServer } from "../../src/server/ensure.ts";
import { fakeGuild, fakeMember } from "../helpers/fakeGuild.ts";

const config = loadServerConfig();
const badgeNames = config.roles.badges.map((b) => b.name);
const GRADUATE = config.roles.graduate.name;

async function server() {
  const fake = fakeGuild();
  await ensureServer(fake.guild, config, true);
  return fake;
}

const holds = (member: any, name: string) => member.roles.cache.some((r: any) => r.name === name);

describe("grantGraduateIfComplete", () => {
  test("a student with nine of ten badges does not graduate", async () => {
    const { guild } = await server();
    const member = fakeMember(guild, { id: "nino", roleNames: badgeNames.slice(0, 9) });
    expect(await grantGraduateIfComplete(guild, config, member)).toBe("not-yet");
    expect(holds(member, GRADUATE)).toBe(false);
  });

  test("a student with all ten graduates once, and is 'already' afterwards", async () => {
    const { guild } = await server();
    const member = fakeMember(guild, { id: "nino", roleNames: badgeNames });
    expect(await grantGraduateIfComplete(guild, config, member)).toBe("granted");
    expect(holds(member, GRADUATE)).toBe(true);
    expect(await grantGraduateIfComplete(guild, config, member)).toBe("already");
  });

  test("a badge role that doesn't exist in the server means not yet", async () => {
    const { guild, roles } = await server();
    const member = fakeMember(guild, { id: "nino", roleNames: badgeNames });
    for (const [id, r] of roles) if (r.name === badgeNames[9]) roles.delete(id);
    expect(await grantGraduateIfComplete(guild, config, member)).toBe("not-yet");
  });

  test("all badges held but no Graduate role in the server → no-role", async () => {
    const { guild, roles } = await server();
    const member = fakeMember(guild, { id: "nino", roleNames: badgeNames });
    for (const [id, r] of roles) if (r.name === GRADUATE) roles.delete(id);
    expect(await grantGraduateIfComplete(guild, config, member)).toBe("no-role");
  });

  test("any other error while giving the role → error (the caller decides what to say)", async () => {
    const { guild } = await server();
    const member = fakeMember(guild, { id: "nino", roleNames: badgeNames });
    member.roles.add = async () => {
      throw new Error("network down");
    };
    expect(await grantGraduateIfComplete(guild, config, member)).toBe("error");
  });

  test("Discord refusing the role (50013, Jessie's role is too low) → forbidden", async () => {
    const { guild } = await server();
    const member = fakeMember(guild, { id: "nino", roleNames: badgeNames });
    member.roles.add = async () => {
      throw new DiscordAPIError({ message: "Missing Permissions", code: 50013 }, 50013, 403, "PUT", "/roles", {});
    };
    expect(await grantGraduateIfComplete(guild, config, member)).toBe("forbidden");
  });
});

describe("awardBadge and graduation", () => {
  async function award(guild: any, member: any, session: number) {
    guild.members.fetch = async () => member;
    return awardBadge({
      guild,
      config,
      db: openDb(":memory:"),
      studentId: member.id,
      session,
      awardedBy: "teacher",
      source: "command",
    });
  }

  test("the tenth badge awards Graduate even though discord.js leaves the original member's roles stale", async () => {
    const { guild } = await server();
    const member = fakeMember(guild, { id: "nino", roleNames: badgeNames.slice(0, 9), staleCache: true });
    expect(await award(guild, member, 10)).toMatchObject({ status: "awarded", graduate: "granted" });
    expect(member.added).toEqual([badgeNames[9], GRADUATE]);
  });

  test("repeating the tenth badge reports already", async () => {
    const { guild } = await server();
    const member = fakeMember(guild, { id: "nino", roleNames: badgeNames });
    expect(await award(guild, member, 10)).toMatchObject({ status: "already", graduate: "granted" });
    expect(await award(guild, member, 10)).toMatchObject({ status: "already", graduate: "already" });
  });

  test("a failure while giving Graduate doesn't undo or hide the badge", async () => {
    const { guild } = await server();
    const member = fakeMember(guild, { id: "nino", roleNames: badgeNames.slice(0, 9) });
    const addBadge = member.roles.add;
    member.roles.add = async (role: any, reason?: string) => {
      if (role.name === GRADUATE) throw new Error("network down");
      return addBadge(role, reason);
    };
    expect(await award(guild, member, 10)).toMatchObject({ status: "awarded", graduate: "error" });
    expect(holds(member, badgeNames[9]!)).toBe(true);
  });

  test("an earlier badge does not graduate a student who still lacks others", async () => {
    const { guild } = await server();
    const member = fakeMember(guild, { id: "nino", roleNames: [] });
    expect(await award(guild, member, 1)).toMatchObject({ status: "awarded", graduate: "not-yet" });
    expect(holds(member, GRADUATE)).toBe(false);
  });

  test("a last badge added by hand is caught the next time a badge is re-awarded", async () => {
    const { guild } = await server();
    const member = fakeMember(guild, { id: "nino", roleNames: badgeNames }); // all ten, no Graduate
    expect(await award(guild, member, 10)).toMatchObject({ status: "already", graduate: "granted" });
    expect(holds(member, GRADUATE)).toBe(true);
  });

  test("when Graduate can't be given, the badge is still awarded", async () => {
    const { guild, roles } = await server();
    const member = fakeMember(guild, { id: "nino", roleNames: badgeNames.slice(0, 9) });
    for (const [id, r] of roles) if (r.name === GRADUATE) roles.delete(id);
    expect(await award(guild, member, 10)).toMatchObject({ status: "awarded", graduate: "no-role" });
    expect(holds(member, badgeNames[9]!)).toBe(true);
  });
});
