import { describe, expect, test } from "bun:test";
import { kitEmbedData, loadKit, parseKit } from "../../src/workshop/kit.ts";
import { dueKit, localMinutes } from "../../src/workshop/sessions.ts";
import type { SessionInfo } from "../../src/core/config.ts";

describe("parseKit", () => {
  test("reads the title, pinned idea, homework and acceptance line", () => {
    const kit = parseKit(`# Session 3 (week 10) — Modules, npm, and the File System

**Pinned idea:** Every dependency is code you didn't write.

**Homework:** extend the scanner into a utility.
**Acceptance:** works on any folder.
`);
    expect(kit).toMatchObject({
      session: 3,
      week: 10,
      title: "Modules, npm, and the File System",
      pinned: "Every dependency is code you didn't write.",
      homework: "Extend the scanner into a utility.", // first letter capitalised
      acceptance: "Works on any folder.",
    });
  });

  test("accepts a homework label with a name in it", () => {
    const kit = parseKit("# Session 1 (week 8) — X\n**Homework — `info.js`:** print the version.\n");
    expect(kit.homework).toBe("Print the version.");
  });

  test("missing parts are simply undefined", () => {
    expect(parseKit("# Session 9 (week 1) — Nothing\n")).toMatchObject({ pinned: undefined, homework: undefined });
  });
});

describe("the real curriculum files", () => {
  test("sessions 1–9 each have a pinned idea, a homework spec and an acceptance line", () => {
    for (let n = 1; n <= 9; n++) {
      const kit = loadKit(n)!;
      expect(kit.session).toBe(n);
      expect(kit.title.length).toBeGreaterThan(3);
      expect(kit.pinned?.length).toBeGreaterThan(10);
      expect(kit.homework?.length).toBeGreaterThan(20);
      expect(kit.acceptance?.length).toBeGreaterThan(10);
    }
  });

  test("session 10 has the demonstration format instead of homework", () => {
    const kit = loadKit(10)!;
    expect(kit.demo).toContain("design decision");
    expect(kit.homework).toBeUndefined();
  });

  test("there is no session 11", () => {
    expect(loadKit(11)).toBeUndefined();
  });

  test("every kit fits one Discord embed and tells students how to submit", () => {
    for (let n = 1; n <= 10; n++) {
      const data = kitEmbedData(loadKit(n)!, { homeworkChannel: "<#123>" });
      expect(data.title.length).toBeLessThanOrEqual(256);
      expect(data.description.length).toBeLessThanOrEqual(4000);
      if (n <= 9) {
        expect(data.description).toContain(`**S${n} —**`);
        expect(data.description).toContain("<#123>");
        expect(data.description).toContain("You're done when");
      } else expect(data.description).toContain("Demonstrations");
    }
  });

  test("never leaks instructor-only playbook material", () => {
    for (let n = 1; n <= 10; n++) {
      const { description } = kitEmbedData(loadKit(n)!);
      for (const secret of ["Miranda", "attrition", "back row", "Do not chase"]) expect(description).not.toContain(secret);
    }
  });
});

describe("when the kit is posted", () => {
  const TZ = "Asia/Tbilisi"; // UTC+4
  const sessions: SessionInfo[] = [
    { number: 1, week: 8, title: "One", date: "2026-11-10", time: "18:00" },
    { number: 2, week: 9, title: "Two", date: "2026-11-17" }, // no time
    { number: 3, week: 10, title: "Three", date: "" },
  ];
  const base = { sessions, timeZone: TZ, defaultHour: 20, delayMinutes: 70, alreadySent: new Set<number>() };
  // Tbilisi is UTC+4: 19:00 local = 15:00 UTC.
  const at = (iso: string) => new Date(iso);

  test("localMinutes", () => {
    expect(localMinutes(at("2026-11-10T15:00:00Z"), TZ)).toBe(19 * 60);
    expect(localMinutes(at("2026-11-10T20:05:00Z"), TZ)).toBe(5); // just after local midnight
  });

  test("waits until `delay` minutes after the start time on the session day", () => {
    expect(dueKit({ ...base, now: at("2026-11-10T14:00:00Z") })).toBeUndefined(); // 18:00 local, still in session
    expect(dueKit({ ...base, now: at("2026-11-10T15:09:00Z") })).toBeUndefined(); // 19:09 < 19:10
    expect(dueKit({ ...base, now: at("2026-11-10T15:10:00Z") })?.number).toBe(1); // 19:10
  });

  test("without a time it uses kitHour", () => {
    expect(dueKit({ ...base, now: at("2026-11-17T15:00:00Z") })).toBeUndefined(); // 19:00 local
    expect(dueKit({ ...base, now: at("2026-11-17T16:00:00Z") })?.number).toBe(2); // 20:00 local
  });

  test("not before the session day", () => {
    expect(dueKit({ ...base, now: at("2026-11-09T23:00:00Z") })).toBeUndefined();
  });

  test("never twice", () => {
    expect(dueKit({ ...base, now: at("2026-11-10T16:00:00Z"), alreadySent: new Set([1]) })).toBeUndefined();
  });

  test("a kit missed yesterday is posted as soon as Jessie is back, but older ones are left alone", () => {
    expect(dueKit({ ...base, now: at("2026-11-11T05:00:00Z") })?.number).toBe(1); // next morning
    expect(dueKit({ ...base, now: at("2026-11-13T05:00:00Z") })).toBeUndefined(); // three days late
  });

  test("sessions without a date are ignored", () => {
    expect(dueKit({ ...base, sessions: [sessions[2]!], now: at("2026-11-10T16:00:00Z") })).toBeUndefined();
  });
});
