import { describe, expect, test } from "bun:test";
import { ChannelType } from "discord.js";
import { loadServerConfig } from "../../src/core/config.ts";
import { ensureServer } from "../../src/server/ensure.ts";
import { normalizeName } from "../../src/server/names.ts";
import { describePlan, planTeardown, runTeardown } from "../../src/server/teardown.ts";
import { fakeGuild } from "../helpers/fakeGuild.ts";

const config = loadServerConfig();
const changeLines = (lines: string[]) => lines.filter((l) => !l.startsWith("!") && !l.startsWith("·"));
const names = (c: Map<string, any>) => [...c.values()].map((x) => x.name);

async function built() {
  const fake = fakeGuild();
  await ensureServer(fake.guild, config, true);
  return fake;
}

describe("teardown", () => {
  test("plans exactly what setup created", async () => {
    const { guild, channels, roles } = await built();
    const plan = planTeardown(guild, config);
    expect(plan.channels).toHaveLength([...channels.values()].filter((c) => c.type !== ChannelType.GuildCategory).length);
    expect(plan.categories).toHaveLength(config.categories.length);
    expect(plan.roles).toHaveLength(14); // Instructor, Student, Bot + 10 badges + Graduate
    expect(plan.roles.some((r) => r.id === "jessie")).toBe(false); // Jessie's own managed role
    expect(plan.roles.some((r) => r.id === "everyone")).toBe(false);
    expect(plan.kept).toEqual([]);
    expect(roles.size).toBe(16); // + @everyone and Jessie's own role
  });

  test("a dry run (just planning) deletes nothing", async () => {
    const { guild, channels, roles } = await built();
    const before = [channels.size, roles.size];
    describePlan(planTeardown(guild, config));
    expect([channels.size, roles.size]).toEqual(before);
  });

  test("deletes everything setup made, then setup rebuilds it cleanly", async () => {
    const { guild, channels, roles } = await built();
    await runTeardown(guild, planTeardown(guild, config));
    expect(channels.size).toBe(0);
    expect(names(roles).sort()).toEqual(["@everyone", "Jessie"]);

    const lines = await ensureServer(guild, config, true);
    expect(changeLines(lines).length).toBeGreaterThan(30);
    expect(changeLines(await ensureServer(guild, config, true))).toEqual([]);
  });

  test("things made by hand survive; a category with other channels stays", async () => {
    const { guild, channels, roles, makeChannel, makeRole } = await built();
    const sessions = [...channels.values()].find((c) => c.type === ChannelType.GuildCategory && normalizeName(c.name) === "sessions");
    const handChannel = makeChannel({ name: "my-notes", type: ChannelType.GuildText, parent: sessions.id });
    const handCategory = makeChannel({ name: "Hobbies", type: ChannelType.GuildCategory });
    const handInHobbies = makeChannel({ name: "chess", type: ChannelType.GuildText, parent: handCategory.id });
    const handRole = makeRole({ name: "Cool People" });

    const plan = planTeardown(guild, config);
    expect(plan.kept.some((k) => k.includes("Sessions") && k.includes("1 channel"))).toBe(true);
    await runTeardown(guild, plan);

    for (const survivor of [handChannel, handCategory, handInHobbies, sessions])
      expect(channels.has(survivor.id)).toBe(true);
    expect(roles.has(handRole.id)).toBe(true);
    // Every configured channel in Sessions is gone, though.
    expect(names(channels).some((n) => n.includes("session-1"))).toBe(false);
  });

  test("cleans up what the very first version created (verify channel, Verified role)", async () => {
    const { guild, channels, roles, makeChannel, makeRole } = fakeGuild();
    const welcome = makeChannel({ name: "Welcome", type: ChannelType.GuildCategory });
    makeChannel({ name: "start-here", type: ChannelType.GuildText, parent: welcome.id });
    makeChannel({ name: "verify", type: ChannelType.GuildText, parent: welcome.id });
    makeRole({ name: "Verified" });

    const plan = planTeardown(guild, config);
    expect(describePlan(plan)).toContain("- delete #verify (GuildText)");
    expect(describePlan(plan)).toContain('- delete role "Verified"');
    await runTeardown(guild, plan);
    expect(channels.size).toBe(0);
    expect(names(roles)).not.toContain("Verified");
  });

  test("works on emoji-named channels and on plain-named ones alike", async () => {
    const { guild, channels, makeChannel } = await built();
    // A leftover plain-named general-chat from an older run, in the General category.
    const general = [...channels.values()].find((c) => c.type === ChannelType.GuildCategory && normalizeName(c.name) === "general");
    makeChannel({ name: "faq", type: ChannelType.GuildText, parent: general.id });
    const plan = planTeardown(guild, config);
    expect(plan.channels.filter((c) => normalizeName(c.name) === "faq")).toHaveLength(2);
  });

  test("never deletes @everyone or managed roles even if they share a configured name", () => {
    const { guild, makeRole } = fakeGuild();
    const managed = makeRole({ name: "Bot" });
    managed.managed = true;
    makeRole({ name: "Bot" }); // a normal one with the same name
    const plan = planTeardown(guild, config);
    expect(plan.roles).toHaveLength(1);
    expect(plan.roles.every((r) => !r.managed)).toBe(true);
  });
});
