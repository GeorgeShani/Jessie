import { describe, expect, test } from "bun:test";
import { PermissionFlagsBits as P } from "discord.js";
import { loadFaq, loadServerConfig, parseServerConfig } from "../../src/core/config.ts";
import { parseSessionFromText, sessionByDate } from "../../src/workshop/sessions.ts";
import { describeOutcomes, legacyNamesOf, migrateRoles, renamesFor } from "../../src/server/migrate.ts";
import { ensureServer } from "../../src/server/ensure.ts";
import { buildOverwrites, type RoleIds } from "../../src/server/overwrites.ts";
import { fakeGuild } from "../helpers/fakeGuild.ts";

const config = loadServerConfig();
const TZ = config.timezone;
const ids: RoleIds = { everyone: "E", instructor: "I", student: "S", bot: "B" };
const has = (bits: bigint, flag: bigint) => (bits & flag) === flag;
const forRole = (list: ReturnType<typeof buildOverwrites>, id: string) => list.find((o) => o.id === id)!;
const channel = (name: string) => config.categories.flatMap((c) => c.channels).find((c) => c.name === name)!;

describe("the ten-session config", () => {
  test("ten sessions, numbered 1..10, on strictly increasing Tuesdays and Thursdays", () => {
    expect(config.sessions.map((s) => s.number)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    const dates = config.sessions.map((s) => s.date);
    expect(dates).toEqual(["2026-11-17", "2026-11-19", "2026-11-24", "2026-11-26", "2026-12-01", "2026-12-03", "2026-12-08", "2026-12-10", "2026-12-15", "2026-12-17"]);
    for (let i = 1; i < dates.length; i++) expect(dates[i]! > dates[i - 1]!).toBe(true);
    for (const d of dates) expect([2, 4]).toContain(new Date(`${d}T00:00:00Z`).getUTCDay()); // Tue or Thu
  });

  test("session titles follow the revised syllabus", () => {
    const t = (n: number) => config.sessions.find((s) => s.number === n)!.title;
    expect(t(1)).toBe("What Node.js Actually Is, and How a Project Is Put Together");
    expect(t(3)).toBe("Files and Streams");
    expect(t(5)).toBe("Express, in TypeScript");
    expect(t(6)).toBe("REST Design, Validation, Errors, and API Safety");
    expect(t(8)).toBe("Authentication and JWT");
    expect(t(9)).toBe("Testing with Vitest");
    expect(t(10)).toBe("Demonstrations");
  });

  test("ten badges with one id per session; S3 and S10 renamed, S8 and S9 new", () => {
    const b = config.roles.badges;
    expect(b.map((x) => x.id)).toEqual(["s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8", "s9", "s10"]);
    expect(b.map((x) => x.name)).toEqual([
      "S1 · Runtime Explorer", "S2 · Loop Reader", "S3 · File Handler", "S4 · Wire Protocol", "S5 · Middleware Hand",
      "S6 · Contract Keeper", "S7 · Query Writer", "S8 · Gatekeeper", "S9 · Safety Net", "S10 · Shipped",
    ]);
    expect(b.every((x) => !("legacyNames" in x))).toBe(true); // the renames live in the migration, not in the config
    expect(b[9]!.color).toBe("#FFC107"); // the closing badge keeps the colour the old S8 · Shipped had
    expect(new Set(b.map((x) => x.color)).size).toBe(10); // all different
  });

  test("#session-9 and #session-10 follow #session-8, and the Collab Room sits in Homework", () => {
    const sessions = config.categories.find((c) => c.name === "Sessions")!.channels.map((c) => c.name);
    expect(sessions.at(-1)).toBe("session-10");
    expect(sessions.indexOf("session-9")).toBe(sessions.indexOf("session-8") + 1);
    expect(sessions.indexOf("session-10")).toBe(sessions.indexOf("session-9") + 1);
    const homework = config.categories.find((c) => c.name === "Homework")!.channels;
    expect(homework.map((c) => c.name)).toEqual(["homework", "Collab Room"]);
    expect(channel("Collab Room")).toMatchObject({ type: "voice", membersOnly: true });
  });

  test("the welcome message is the ten-session text, with the four Collab Room rules", () => {
    expect(config.startHere.message).toContain("Ten sessions of up to 90 minutes");
    expect(config.startHere.message).toContain("17 November to 17 December");
    expect(config.startHere.message).not.toMatch(/Nine|Eight|15 December/);
    expect(config.startHere.collabRules).toHaveLength(4);
    expect(config.startHere.collabRules![1]).toBe("The instructor is not in this room. You run it yourselves.");
  });

  test("the kit waits for a 90-minute session to finish", () => {
    expect(config.kitDelayMinutes).toBe(100);
  });

  test("a config can't have an eleventh session or a badge s0/s11", () => {
    const raw = structuredClone(config) as any;
    raw.sessions.push({ number: 11, title: "x", date: "2026-12-22" });
    expect(() => parseServerConfig(raw)).toThrow(/sessions\.10\.number/);
    const raw2 = structuredClone(config) as any;
    raw2.roles.badges[0].id = "s11";
    expect(() => parseServerConfig(raw2)).toThrow(/badges\.0\.id/);
    const raw3 = structuredClone(config) as any;
    raw3.roles.badges[0].id = "s0";
    expect(() => parseServerConfig(raw3)).toThrow(/badges\.0\.id/);
  });

  test("the FAQ has entries for all ten sessions, and none for an eleventh", () => {
    const faq = loadFaq();
    expect(Object.keys(faq).sort((x, y) => Number(x) - Number(y))).toEqual(["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"]);
    for (const [n, entries] of Object.entries(faq)) expect(entries.length, `session ${n}`).toBeGreaterThan(0);
  });
});

describe("session tags and date windows, 1 to 10", () => {
  test("S1...S10 and 'Session 10:' resolve; S0, S11 and S12 do not", () => {
    for (const [text, n] of [["S1 — my repo", 1], ["s4 homework", 4], ["Session 9: tests", 9], ["session #7", 7], ["S9", 9], ["S10 done", 10], ["Session 10: demo", 10], ["შეხვედრა 10", 10], ["შეხვედრა 9", 9]] as const)
      expect(parseSessionFromText(text), text).toBe(n);
    for (const text of ["S0", "S11", "S12 — x", "session 11 notes", "Session 0"]) expect(parseSessionFromText(text), text).toBeUndefined();
  });

  test("with no tag, the date picks the session whose day has begun", () => {
    const at = (iso: string) => sessionByDate(config.sessions, TZ, new Date(iso));
    expect(at("2026-11-16T23:00:00+04:00")).toBeUndefined(); // before the first session
    expect(at("2026-11-17T00:00:00+04:00")).toBe(1);
    expect(at("2026-11-18T10:00:00+04:00")).toBe(1);
    expect(at("2026-11-19T00:00:00+04:00")).toBe(2);
    expect(at("2026-12-10T21:00:00+04:00")).toBe(8);
    expect(at("2026-12-12T12:00:00+04:00")).toBe(8); // between 8 and 9
    expect(at("2026-12-15T09:00:00+04:00")).toBe(9);
    expect(at("2026-12-17T09:00:00+04:00")).toBe(10);
    expect(at("2026-12-20T09:00:00+04:00")).toBe(10);
  });
});

describe("Collab Room permissions", () => {
  const collab = buildOverwrites(channel("Collab Room"), ids);

  test("hidden from people who haven't joined", () => {
    expect(has(forRole(collab, "E").deny, P.ViewChannel)).toBe(true);
  });
  test("students can see it, connect, speak, use video and share their screen, and use voice activity", () => {
    const s = forRole(collab, "S").allow;
    for (const f of [P.ViewChannel, P.Connect, P.Speak, P.Stream, P.UseVAD, P.ReadMessageHistory]) expect(has(s, f)).toBe(true);
  });
  test("students get no moderation powers there", () => {
    const s = forRole(collab, "S");
    for (const f of [P.MuteMembers, P.MoveMembers, P.DeafenMembers, P.ManageChannels, P.ManageMessages, P.ManageRoles]) {
      expect(has(s.allow, f)).toBe(false);
    }
  });
  test("the instructor and Jessie can get in (the instructor doesn't attend as a rule)", () => {
    expect(has(forRole(collab, "I").allow, P.Connect)).toBe(true);
    expect(has(forRole(collab, "B").allow, P.ViewChannel | P.Connect)).toBe(true); // Discord only lets a bot edit a voice channel it can Connect to
  });
  test("Workshop Voice lets students use video and voice activity too", () => {
    const s = forRole(buildOverwrites(channel("Workshop Voice"), ids), "S").allow;
    expect(has(s, P.Stream) && has(s, P.UseVAD)).toBe(true);
    expect(has(s, P.MuteMembers)).toBe(false);
  });
  test("every other channel is unchanged: the whole server except staff and the Collab Room is still readable by everyone", () => {
    for (const ch of config.categories.flatMap((c) => c.channels)) {
      const hidden = has(forRole(buildOverwrites(ch, ids), "E").deny, P.ViewChannel);
      expect(hidden, ch.name).toBe(Boolean(ch.staffOnly || ch.membersOnly));
    }
  });
});

describe("the migration: rename in place, never duplicate", () => {
  /** The original eight-session server: the old S3 and S8 badges exist and have holders. */
  function eightSessionServer() {
    const w = fakeGuild();
    const make = (name: string, rgb = 1) => w.makeRole({ name, colors: { primaryColor: rgb } });
    const oldS3 = make("S3 · Module Builder", 0x2ecc71);
    const oldShipped = make("S8 · Shipped", 0xffc107);
    return { ...w, oldS3, oldShipped, make };
  }
  /** The server after the nine-session version of the revision was applied. */
  function nineSessionServer() {
    const w = fakeGuild();
    const make = (name: string, rgb = 1) => w.makeRole({ name, colors: { primaryColor: rgb } });
    const s3 = make("S3 · File Handler", 0x2ecc71);
    const gatekeeper = make("S8 · Gatekeeper", 0x00bcd4);
    const shipped = make("S9 · Shipped", 0xffc107);
    return { ...w, s3, gatekeeper, shipped, make };
  }

  test("the migration knows the closing-badge renames and the S3 rename; S8 · Gatekeeper and S9 · Safety Net are not renames", () => {
    expect(legacyNamesOf("S10 · Shipped")).toEqual(["S9 · Shipped", "S8 · Shipped"]);
    expect(legacyNamesOf("S3 · File Handler")).toEqual(["S3 · Module Builder"]);
    expect(legacyNamesOf("S8 · Gatekeeper")).toEqual([]);
    expect(legacyNamesOf("S9 · Safety Net")).toEqual([]);
    expect(renamesFor(config)).toEqual([
      { from: "S9 · Shipped", to: "S10 · Shipped" },
      { from: "S8 · Shipped", to: "S10 · Shipped" },
      { from: "S3 · Module Builder", to: "S3 · File Handler" },
    ]);
  });

  test("a dry run changes nothing and says what it would do", async () => {
    const { guild, oldS3, oldShipped } = eightSessionServer();
    const out = await migrateRoles(guild, renamesFor(config), false);
    expect(out.map((o) => o.kind)).toEqual(["missing", "renamed", "renamed"]);
    expect([oldS3.name, oldShipped.name]).toEqual(["S3 · Module Builder", "S8 · Shipped"]);
    expect(describeOutcomes(out, false)[1]).toBe('~ rename role "S8 · Shipped" → "S10 · Shipped" (everyone who holds it keeps it)');
  });

  test("from the eight-session server: the SAME roles are renamed, so holders keep them; none is created or deleted", async () => {
    const { guild, roles, oldS3, oldShipped } = eightSessionServer();
    const [idS3, idShipped, count] = [oldS3.id, oldShipped.id, roles.size];
    await migrateRoles(guild, renamesFor(config), true);
    expect([oldS3.name, oldShipped.name]).toEqual(["S3 · File Handler", "S10 · Shipped"]);
    expect([oldS3.id, oldShipped.id]).toEqual([idS3, idShipped]);
    expect(roles.size).toBe(count);
    expect(oldShipped.colors.primaryColor).toBe(0xffc107); // colour untouched
  });

  test("from the nine-session server: S9 · Shipped becomes S10 · Shipped in place, S3 and S8 are left alone", async () => {
    const { guild, roles, s3, gatekeeper, shipped } = nineSessionServer();
    const [roleIds, count] = [[s3.id, gatekeeper.id, shipped.id], roles.size];
    const out = await migrateRoles(guild, renamesFor(config), true);
    expect(out.map((o) => o.kind)).toEqual(["renamed", "already", "already"]);
    expect([s3.name, gatekeeper.name, shipped.name]).toEqual(["S3 · File Handler", "S8 · Gatekeeper", "S10 · Shipped"]);
    expect([s3.id, gatekeeper.id, shipped.id]).toEqual(roleIds);
    expect(roles.size).toBe(count);
  });

  test("running it twice leaves the server alone the second time", async () => {
    const { guild, roles } = eightSessionServer();
    await migrateRoles(guild, renamesFor(config), true);
    const snapshot = [...roles.values()].map((r) => `${r.id}:${r.name}`);
    const second = await migrateRoles(guild, renamesFor(config), true);
    expect(second.map((o) => o.kind)).toEqual(["already", "already", "already"]);
    expect([...roles.values()].map((r) => `${r.id}:${r.name}`)).toEqual(snapshot);
  });

  test("a fresh server has nothing to migrate", async () => {
    const { guild } = fakeGuild();
    const out = await migrateRoles(guild, renamesFor(config), true);
    expect(out.map((o) => o.kind)).toEqual(["missing", "missing", "missing"]);
  });

  test("if BOTH names exist it changes nothing and leaves the decision to a person", async () => {
    const { guild, make, oldShipped, roles } = eightSessionServer();
    make("S10 · Shipped");
    const count = roles.size;
    const out = await migrateRoles(guild, [{ from: "S8 · Shipped", to: "S10 · Shipped" }], true);
    expect(out[0]!.kind).toBe("conflict");
    expect(oldShipped.name).toBe("S8 · Shipped");
    expect(roles.size).toBe(count);
    expect(describeOutcomes(out, true)[0]).toStartWith("!");
  });

  test("a role above Jessie's own can't be renamed: it says which one needs to move", async () => {
    const { guild, oldS3 } = eightSessionServer();
    oldS3.editable = false;
    const out = await migrateRoles(guild, [{ from: "S3 · Module Builder", to: "S3 · File Handler" }], true);
    expect(out[0]!.kind).toBe("blocked");
    expect(oldS3.name).toBe("S3 · Module Builder");
    const line = describeOutcomes(out, true, "Jessie")[0]!;
    expect(line).toContain("S3 · Module Builder");
    expect(line).toContain("drag Jessie's role above");
  });
});

describe("setup never creates a duplicate of a renamed badge", () => {
  test("with the old roles still in place, setup warns, points at migrate, and creates only what is genuinely new", async () => {
    const w = fakeGuild();
    w.makeRole({ name: "S3 · Module Builder", colors: { primaryColor: 1 } });
    w.makeRole({ name: "S8 · Shipped", colors: { primaryColor: 2 } });
    const lines = await ensureServer(w.guild, config, true);
    const names = [...w.roles.values()].map((r) => r.name);
    expect(names).not.toContain("S3 · File Handler");
    expect(names).not.toContain("S10 · Shipped");
    expect(names).toContain("S8 · Gatekeeper"); // genuinely new
    expect(names).toContain("S9 · Safety Net"); // genuinely new
    expect(names.filter((n) => n === "S3 · Module Builder")).toHaveLength(1);
    const warns = lines.filter((l) => l.startsWith("!") && l.includes("migrate"));
    expect(warns).toHaveLength(2);
    expect(warns.join("\n")).toContain('"S8 · Shipped" is the old name of "S10 · Shipped"');
  });

  test("on the nine-session server, setup warns about S9 · Shipped and creates S9 · Safety Net", async () => {
    const w = fakeGuild();
    w.makeRole({ name: "S3 · File Handler", colors: { primaryColor: 1 } });
    w.makeRole({ name: "S8 · Gatekeeper", colors: { primaryColor: 2 } });
    w.makeRole({ name: "S9 · Shipped", colors: { primaryColor: 3 } });
    const lines = await ensureServer(w.guild, config, true);
    const names = [...w.roles.values()].map((r) => r.name);
    expect(names).toContain("S9 · Safety Net");
    expect(names).not.toContain("S10 · Shipped");
    expect(lines.join("\n")).toContain('"S9 · Shipped" is the old name of "S10 · Shipped"');
  });

  test("migrate, then setup: one of each role, nothing orphaned, and setup is quiet afterwards", async () => {
    const w = fakeGuild();
    w.makeRole({ name: "S3 · Module Builder", colors: { primaryColor: 0x2ecc71 } });
    const oldShipped = w.makeRole({ name: "S8 · Shipped", colors: { primaryColor: 0xffc107 } });
    await migrateRoles(w.guild, renamesFor(config), true);
    await ensureServer(w.guild, config, true);
    const names = [...w.roles.values()].map((r) => r.name);
    for (const badge of config.roles.badges) expect(names.filter((n) => n === badge.name), badge.name).toHaveLength(1);
    expect(names).not.toContain("S3 · Module Builder");
    expect(names).not.toContain("S8 · Shipped");
    expect(names).not.toContain("S9 · Shipped");
    expect(oldShipped.name).toBe("S10 · Shipped"); // the original role, so its holders still have it
    const again = await ensureServer(w.guild, config, true);
    expect(again.filter((l) => /^[+~!]/.test(l) && !l.includes("default channel"))).toEqual([]);
  });

  test("migrate, then setup, from the nine-session server: S9 · Shipped is renamed, S9 · Safety Net is the only new badge", async () => {
    const w = fakeGuild();
    w.makeRole({ name: "S3 · File Handler", colors: { primaryColor: 1 } });
    w.makeRole({ name: "S8 · Gatekeeper", colors: { primaryColor: 2 } });
    const shipped = w.makeRole({ name: "S9 · Shipped", colors: { primaryColor: 0xffc107 } });
    await migrateRoles(w.guild, renamesFor(config), true);
    await ensureServer(w.guild, config, true);
    const names = [...w.roles.values()].map((r) => r.name);
    for (const badge of config.roles.badges) expect(names.filter((n) => n === badge.name), badge.name).toHaveLength(1);
    expect(shipped.name).toBe("S10 · Shipped");
  });
});

describe("#start-here carries the Collab Room rules, in the one message", () => {
  test("setup posts them as a field, edits the same message when they change, and is quiet otherwise", async () => {
    const w = fakeGuild();
    await ensureServer(w.guild, config, true);
    const start = [...w.channels.values()].find((c) => c.name.includes("start-here"))!;
    expect(start.posted.size).toBe(1);
    const embed = [...start.posted.values()][0].embeds[0];
    const field = embed.fields.find((f: any) => f.name === "🤝 Collab Room");
    expect(field.value.split("\n")).toHaveLength(4);
    expect(field.value).toContain("• Pair on understanding, not on copying.");

    const changed = structuredClone(config);
    changed.startHere.collabRules = [...changed.startHere.collabRules!.slice(0, 3), "A different last rule."];
    expect((await ensureServer(w.guild, changed, true)).some((l) => l.startsWith("~ welcome message"))).toBe(true);
    expect(start.posted.size).toBe(1); // edited in place, not duplicated
    expect((await ensureServer(w.guild, changed, true)).some((l) => l.includes("welcome message"))).toBe(false);
  });
});
