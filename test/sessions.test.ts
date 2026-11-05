import { describe, expect, test } from "bun:test";
import {
  addDays,
  dueReminder,
  localDate,
  localHour,
  parseSessionFromText,
  resolveSession,
  sessionByDate,
} from "../src/sessions.ts";
import type { SessionInfo } from "../src/config.ts";

const TZ = "Asia/Tbilisi"; // UTC+4, no DST
const sessions: SessionInfo[] = [
  { number: 1, week: 8, title: "One", date: "2026-11-10" },
  { number: 2, week: 9, title: "Two", date: "2026-11-17" },
  { number: 3, week: 10, title: "Three", date: "2026-11-24" },
];

describe("timezone helpers", () => {
  test("localDate uses the target timezone, not UTC", () => {
    // 21:30 UTC on the 9th is already 01:30 on the 10th in Tbilisi.
    expect(localDate(new Date("2026-11-09T21:30:00Z"), TZ)).toBe("2026-11-10");
    expect(localDate(new Date("2026-11-09T21:30:00Z"), "UTC")).toBe("2026-11-09");
  });
  test("localHour", () => {
    expect(localHour(new Date("2026-11-10T05:00:00Z"), TZ)).toBe(9);
    expect(localHour(new Date("2026-11-09T20:00:00Z"), TZ)).toBe(0);
  });
  test("addDays crosses month and year ends", () => {
    expect(addDays("2026-11-30", 1)).toBe("2026-12-01");
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
  });
});

describe("parseSessionFromText", () => {
  test.each([
    ["S2 — here is my repo", 2],
    ["session 3 homework", 3],
    ["Session-4: done", 4],
    ["my s5 submission", 5],
    ["შეხვედრა 6 — დავალება", 6],
    ["Homework for Session #7", 7],
  ])("%s → %d", (text, expected) => {
    expect(parseSessionFromText(text)).toBe(expected);
  });

  test("no reference", () => {
    expect(parseSessionFromText("here is my repo https://github.com/a/b")).toBeUndefined();
  });
  test("does not match inside words or two-digit numbers", () => {
    expect(parseSessionFromText("sessions are fun")).toBeUndefined();
    expect(parseSessionFromText("session 12")).toBeUndefined();
    expect(parseSessionFromText("uses3 and ts4x")).toBeUndefined();
  });
  test("the earliest reference wins", () => {
    expect(parseSessionFromText("S3 homework, redo of session 2")).toBe(3);
  });
});

describe("sessionByDate / resolveSession", () => {
  test("nothing before the first session or with no dates", () => {
    expect(sessionByDate(sessions, TZ, new Date("2026-11-01T10:00:00Z"))).toBeUndefined();
    expect(sessionByDate([{ number: 1, week: 8, title: "x", date: "" }], TZ, new Date())).toBeUndefined();
  });
  test("latest session on or before the date", () => {
    expect(sessionByDate(sessions, TZ, new Date("2026-11-10T10:00:00Z"))).toBe(1);
    expect(sessionByDate(sessions, TZ, new Date("2026-11-20T10:00:00Z"))).toBe(2);
    expect(sessionByDate(sessions, TZ, new Date("2027-01-01T10:00:00Z"))).toBe(3);
  });
  test("a late S2 submission after S3 still gets S2 when the text says so", () => {
    const sent = new Date("2026-11-26T10:00:00Z"); // after session 3
    expect(resolveSession("S2 homework, sorry it's late", sent, sessions, TZ)).toBe(2);
    expect(resolveSession("my repo", sent, sessions, TZ)).toBe(3); // falls back to the date window
  });
});

describe("dueReminder", () => {
  const base = { sessions, timeZone: TZ, hour: 9, alreadySent: new Set<number>() };
  test("fires the day before, after the reminder hour", () => {
    const now = new Date("2026-11-09T06:00:00Z"); // 10:00 Tbilisi on the 9th; session 1 is the 10th
    expect(dueReminder({ ...base, now })?.number).toBe(1);
  });
  test("not before the reminder hour", () => {
    const now = new Date("2026-11-09T04:00:00Z"); // 08:00 Tbilisi
    expect(dueReminder({ ...base, now })).toBeUndefined();
  });
  test("a restart later the same day still catches up", () => {
    const now = new Date("2026-11-09T15:00:00Z"); // 19:00 Tbilisi
    expect(dueReminder({ ...base, now })?.number).toBe(1);
  });
  test("never twice", () => {
    const now = new Date("2026-11-09T06:00:00Z");
    expect(dueReminder({ ...base, now, alreadySent: new Set([1]) })).toBeUndefined();
  });
  test("not on unrelated days", () => {
    expect(dueReminder({ ...base, now: new Date("2026-11-12T06:00:00Z") })).toBeUndefined();
  });
});
