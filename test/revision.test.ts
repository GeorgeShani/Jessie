import { describe, expect, test } from "bun:test";
import { PermissionFlagsBits as P } from "discord.js";
import { loadFaq, loadServerConfig, parseServerConfig } from "../src/config.ts";
import { parseSessionFromText, sessionByDate } from "../src/sessions.ts";
import { describeOutcomes, legacyNamesOf, migrateRoles, renamesFor } from "../src/server/migrate.ts";
import { ensureServer } from "../src/server/ensure.ts";
import { buildOverwrites, type RoleIds } from "../src/server/overwrites.ts";
import { fakeGuild } from "./fakeGuild.ts";

const config = loadServerConfig();
const TZ = config.timezone;
const ids: RoleIds = { everyone: "E", instructor: "I", student: "S", bot: "B" };
const has = (bits: bigint, flag: bigint) => (bits & flag) === flag;
const forRole = (list: ReturnType<typeof buildOverwrites>, id: string) => list.find((o) => o.id === id)!;
const channel = (name: string) => config.categories.flatMap((c) => c.channels).find((c) => c.name === name)!;

describe("the nine-session config", () => {
  test("nine sessions, numbered 1..9, on strictly increasing Tuesdays and Thursdays", () => {
    expect(config.sessions.map((s) => s.number)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    const dates = config.sessions.map((s) => s.date);
    expect(dates).toEqual(["2026-11-17", "2026-11-19", "2026-11-24", "2026-11-26", "2026-12-01", "2026-12-03", "2026-12-08", "2026-12-10", "2026-12-15"]);
    for (let i = 1; i < dates.length; i++) expect(dates[i]! > dates[i - 1]!).toBe(true);
    for (const d of dates) expect([2, 4]).toContain(new Date(`${d}T00:00:00Z`).getUTCDay()); // Tue or Thu
  });

  test("session titles follow the revised syllabus", () => {
    const t = (n: number) => config.sessions.find((s) => s.number === n)!.title;
    expect(t(1)).toBe("What Node.js Actually Is, and How a Project Is Put Together");
    expect(t(3)).toBe("Files, Configuration, and Unit Testing with Jest");
    expect(t(6)).toBe("REST Design, Validation, Errors, and API Safety");
    expect(t(8)).toBe("Authentication and JWT");
    expect(t(9)).toBe("Testing the Whole API, Demonstrations, and Where to Go Next");
  });

  test("nine badges with one id per session; S3 and S9 renamed, S8 new", () => {
    const b = config.roles.badges;
    expect(b.map((x) => x.id)).toEqual(["s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8", "s9"]);
    expect(b.map((x) => x.name)).toEqual([
      "S1 · Runtime Explorer", "S2 · Loop Reader", "S3 · File Handler", "S4 · Wire Protocol", "S5 · Middleware Hand",
      "S6 · Contract Keeper", "S7 · Query Writer", "S8 · Gatekeeper", "S9 · Shipped",
    ]);
    expect(b.every((x) => !("legacyNames" in x))).toBe(true); // the renames live in the migration, not in the config
    expect(b[8]!.color).toBe("#FFC107"); // the closing badge keeps the colour the old S8 · Shipped had
  });

  test("#session-9 exists after #session-8, and the Collab Room sits in Homework", () => {
    const sessions = config.categories.find((c) => c.name === "Sessions")!.channels.map((c) => c.name);
    expect(sessions.at(-1)).toBe("session-9");
    expect(sessions.indexOf("session-9")).toBe(sessions.indexOf("session-8") + 1);
    const homework = config.categories.find((c) => c.name === "Homework")!.channels;
    expect(homework.map((c) => c.name)).toEqual(["homework", "Collab Room"]);
    expect(channel("Collab Room")).toMatchObject({ type: "voice", membersOnly: true });
  });

  test("the welcome message is the nine-session text, with the four Collab Room rules", () => {
    expect(config.startHere.message).toContain("Nine sessions of up to 90 minutes");
    expect(config.startHere.message).toContain("17 November to 15 December");
    expect(config.startHere.message).not.toMatch(/Eight|10 December/);
    expect(config.startHere.collabRules).toHaveLength(4);
    expect(config.startHere.collabRules![1]).toBe("The instructor is not in this room. You run it yourselves.");
  });

  test("the kit waits for a 90-minute session to finish", () => {
    expect(config.kitDelayMinutes).toBe(100);
  });

  test("a config can't have a tenth session or a badge s0/s10", () => {
    const raw = structuredClone(config) as any;
    raw.sessions.push({ number: 10, title: "x", date: "2026-12-22" });
    expect(() => parseServerConfig(raw)).toThrow(/sessions\.9\.number/);
    const raw2 = structuredClone(config) as any;
    raw2.roles.badges[0].id = "s10";
    expect(() => parseServerConfig(raw2)).toThrow(/badges\.0\.id/);
  });

  test("the FAQ has entries for all nine sessions, and none for a tenth", () => {
    const faq = loadFaq();
    expect(Object.keys(faq).sort()).toEqual(["1", "2", "3", "4", "5", "6", "7", "8", "9"]);
    for (const [n, entries] of Object.entries(faq)) expect(entries.length, `session ${n}`).toBeGreaterThan(0);
  });
});

describe("session tags and date windows, 1 to 9", () => {
  test("S1…S9 and 'Session 9:' resolve; S10, S0 and S12 do not", () => {
    for (const [text, n] of [["S1 — my repo", 1], ["s4 homework", 4], ["Session 9: demo", 9], ["session #7", 7], ["S9", 9], ["შეხვედრა 9", 9]] as const)
      expect(parseSessionFromText(text), text).toBe(n);
    for (const text of ["S10 — late", "S0", "S12 — x", "Session 10", "session 11 notes"]) expect(parseSessionFromText(text), text).toBeUndefined();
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
    expect(at("2026-12-20T09:00:00+04:00")).toBe(9);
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
  /** A server as it is today: the old S3 and S8 badges exist and have holders. */
  function oldServer() {
    const w = fakeGuild();
    const make = (name: string, rgb = 1) => w.makeRole({ name, colors: { primaryColor: rgb } });
    const oldS3 = make("S3 · Module Builder", 0x2ecc71);
    const oldS8 = make("S8 · Shipped", 0xffc107);
    return { ...w, oldS3, oldS8, make };
  }

  test("the migration knows exactly two renames, S9 before S3, and S8 · Gatekeeper is not one of them", () => {
    expect(legacyNamesOf("S9 · Shipped")).toEqual(["S8 · Shipped"]);
    expect(legacyNamesOf("S3 · File Handler")).toEqual(["S3 · Module Builder"]);
    expect(legacyNamesOf("S8 · Gatekeeper")).toEqual([]);
    expect(renamesFor(config)).toEqual([
      { from: "S8 · Shipped", to: "S9 · Shipped" },
      { from: "S3 · Module Builder", to: "S3 · File Handler" },
    ]);
  });

  test("a dry run changes nothing and says what it would do", async () => {
    const { guild, oldS3, oldS8 } = oldServer();
    const out = await migrateRoles(guild, renamesFor(config), false);
    expect(out.map((o) => o.kind)).toEqual(["renamed", "renamed"]);
    expect([oldS3.name, oldS8.name]).toEqual(["S3 · Module Builder", "S8 · Shipped"]);
    expect(describeOutcomes(out, false)[0]).toBe('~ rename role "S8 · Shipped" → "S9 · Shipped" (everyone who holds it keeps it)');
  });

  test("applying renames the SAME roles: ids stay, so holders keep them; no role is created or deleted", async () => {
    const { guild, roles, oldS3, oldS8 } = oldServer();
    const [idS3, idS8, count] = [oldS3.id, oldS8.id, roles.size];
    await migrateRoles(guild, renamesFor(config), true);
    expect([oldS3.name, oldS8.name]).toEqual(["S3 · File Handler", "S9 · Shipped"]);
    expect([oldS3.id, oldS8.id]).toEqual([idS3, idS8]);
    expect(roles.size).toBe(count);
    expect(oldS8.colors.primaryColor).toBe(0xffc107); // colour untouched
  });

  test("running it twice leaves the server alone the second time", async () => {
    const { guild, roles } = oldServer();
    await migrateRoles(guild, renamesFor(config), true);
    const snapshot = [...roles.values()].map((r) => `${r.id}:${r.name}`);
    const second = await migrateRoles(guild, renamesFor(config), true);
    expect(second.map((o) => o.kind)).toEqual(["already", "already"]);
    expect([...roles.values()].map((r) => `${r.id}:${r.name}`)).toEqual(snapshot);
  });

  test("a fresh server has nothing to migrate", async () => {
    const { guild } = fakeGuild();
    const out = await migrateRoles(guild, renamesFor(config), true);
    expect(out.map((o) => o.kind)).toEqual(["missing", "missing"]);
  });

  test("if BOTH names exist it changes nothing and leaves the decision to a person", async () => {
    const { guild, make, oldS8, roles } = oldServer();
    make("S9 · Shipped");
    const count = roles.size;
    const out = await migrateRoles(guild, [{ from: "S8 · Shipped", to: "S9 · Shipped" }], true);
    expect(out[0]!.kind).toBe("conflict");
    expect(oldS8.name).toBe("S8 · Shipped");
    expect(roles.size).toBe(count);
    expect(describeOutcomes(out, true)[0]).toStartWith("!");
  });

  test("a role above Jessie's own can't be renamed: it says which one needs to move", async () => {
    const { guild, oldS3 } = oldServer();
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
    expect(names).not.toContain("S9 · Shipped");
    expect(names).toContain("S8 · Gatekeeper"); // the one role that really is new
    expect(names.filter((n) => n === "S3 · Module Builder")).toHaveLength(1);
    const warns = lines.filter((l) => l.startsWith("!") && l.includes("migrate"));
    expect(warns).toHaveLength(2);
    expect(warns.join("\n")).toContain('"S8 · Shipped" is the old name of "S9 · Shipped"');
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
    expect(oldShipped.name).toBe("S9 · Shipped"); // the original role, so its holders still have it
    const again = await ensureServer(w.guild, config, true);
    expect(again.filter((l) => /^[+~!]/.test(l) && !l.includes("default channel"))).toEqual([]);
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
