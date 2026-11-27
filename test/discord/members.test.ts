import { describe, expect, test } from "bun:test";
import { Collection, DiscordAPIError } from "discord.js";
import { loadFaq, loadServerConfig } from "../../src/core/config.ts";
import { openDb } from "../../src/core/db.ts";
import { AiGuard } from "../../src/ai/guard.ts";
import type { Ctx } from "../../src/core/context.ts";
import { assignStudent, handleMemberAdd, sweepStudents } from "../../src/discord/events/members.ts";
import { ensureServer } from "../../src/server/ensure.ts";
import { fakeGuild, fakeMember } from "../helpers/fakeGuild.ts";

const config = loadServerConfig();
const db = openDb(":memory:");
const ctx: Ctx = { config, faq: loadFaq(), db, guard: new AiGuard(db, { dailyLimit: 5, cooldownSeconds: 0 }) };

async function serverWithRoles() {
  const fake = fakeGuild();
  await ensureServer(fake.guild, config, true);
  return fake;
}

describe("auto-assigning the Student role", () => {
  test("a new member gets the Student role", async () => {
    const { guild } = await serverWithRoles();
    const member = fakeMember(guild, { id: "1" });
    expect(await assignStudent(member, ctx)).toBe("added");
    expect(member.roles.cache.some((r: any) => r.name === "Student")).toBe(true);
  });

  test("handleMemberAdd does the same on the join event", async () => {
    const { guild } = await serverWithRoles();
    const member = fakeMember(guild, { id: "2" });
    await handleMemberAdd(ctx, member);
    expect(member.roles.cache.some((r: any) => r.name === "Student")).toBe(true);
  });

  test("someone who already has it is left alone", async () => {
    const { guild } = await serverWithRoles();
    const member = fakeMember(guild, { id: "3", roleNames: ["Student"] });
    expect(await assignStudent(member, ctx)).toBe("has-role");
  });

  test("bots, the Instructor and the server owner are never made Students", async () => {
    const { guild } = await serverWithRoles();
    expect(await assignStudent(fakeMember(guild, { id: "b", bot: true }), ctx)).toBe("skipped");
    expect(await assignStudent(fakeMember(guild, { id: "i", roleNames: ["Instructor"] }), ctx)).toBe("skipped");
    expect(await assignStudent(fakeMember(guild, { id: "o", owner: true }), ctx)).toBe("skipped");
  });

  test("before setup has created the role, nothing breaks", async () => {
    const { guild } = fakeGuild(); // no roles yet
    expect(await assignStudent(fakeMember(guild, { id: "4" }), ctx)).toBe("no-role");
  });

  test("a role above Jessie's own is reported, not thrown", async () => {
    const { guild } = await serverWithRoles();
    const member = fakeMember(guild, { id: "5" });
    member.roles.add = async () => {
      throw new DiscordAPIError({ code: 50013, message: "Missing Permissions" }, 50013, 403, "PUT", "url", {});
    };
    expect(await assignStudent(member, ctx)).toBe("forbidden");
  });

  test("other errors still surface", async () => {
    const { guild } = await serverWithRoles();
    const member = fakeMember(guild, { id: "6" });
    member.roles.add = async () => {
      throw new Error("network down");
    };
    await expect(assignStudent(member, ctx)).rejects.toThrow("network down");
  });
});

describe("start-up catch-up sweep", () => {
  test("gives the role to everyone who is missing it, and counts them", async () => {
    const { guild } = await serverWithRoles();
    const members = [
      fakeMember(guild, { id: "a" }),
      fakeMember(guild, { id: "b", roleNames: ["Student"] }),
      fakeMember(guild, { id: "c" }),
      fakeMember(guild, { id: "d", bot: true }),
      fakeMember(guild, { id: "e", owner: true }),
    ];
    (guild as any).members.fetch = async () => new Collection(members.map((m) => [m.id, m]));
    expect(await sweepStudents(guild, ctx)).toBe(2);
    for (const id of ["a", "b", "c"])
      expect(members.find((m) => m.id === id)!.roles.cache.some((r: any) => r.name === "Student")).toBe(true);
    expect(members.find((m) => m.id === "d")!.roles.cache.size).toBe(0);
    // Running it again finds nothing to do.
    expect(await sweepStudents(guild, ctx)).toBe(0);
  });

  test("one failing member doesn't stop the rest", async () => {
    const { guild } = await serverWithRoles();
    const bad = fakeMember(guild, { id: "x" });
    bad.roles.add = async () => {
      throw new Error("boom");
    };
    const good = fakeMember(guild, { id: "y" });
    (guild as any).members.fetch = async () => new Collection([bad, good].map((m) => [m.id, m]));
    expect(await sweepStudents(guild, ctx)).toBe(1);
  });
});
