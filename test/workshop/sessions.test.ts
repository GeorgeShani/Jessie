import { describe, expect, test } from "bun:test";
import {
  addDays,
  dueReminder,
  localDate,
  localHour,
  parseSessionFromText,
  resolveSession,
  sessionByDate,
  type ReminderKind,
} from "../../src/workshop/sessions.ts";
import type { SessionInfo } from "../../src/core/config.ts";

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
  const session = { ...sessions[0]!, time: "20:00" };
  const base = { sessions: [session], timeZone: TZ, hour: 20, wasSent: () => false };
  const at = (local: string) => new Date(`${local}:00+04:00`);

  test("opens the day-before window at 20:00 Tbilisi time", () => {
    expect(dueReminder({ ...base, now: at("2026-11-09T19:59") })).toBeUndefined();
    expect(dueReminder({ ...base, now: at("2026-11-09T20:00") }))
      .toEqual({ session, kind: "day-before" });
    expect(dueReminder({ ...base, now: at("2026-11-09T23:30") })?.kind).toBe("day-before");
  });

  test("opens the four-hour window at 16:00 and closes it when the session starts", () => {
    expect(dueReminder({ ...base, now: at("2026-11-10T15:59") })).toBeUndefined();
    expect(dueReminder({ ...base, now: at("2026-11-10T16:00") }))
      .toEqual({ session, kind: "four-hours-before" });
    expect(dueReminder({ ...base, now: at("2026-11-10T18:00") })?.kind).toBe("four-hours-before");
    expect(dueReminder({ ...base, now: at("2026-11-10T20:00") })).toBeUndefined();
  });

  test("sending the day-before reminder still allows the four-hour reminder", () => {
    const sent = new Set<ReminderKind>(["day-before"]);
    const wasSent = (number: number, kind: ReminderKind) => number === session.number && sent.has(kind);
    expect(dueReminder({ ...base, wasSent, now: at("2026-11-09T21:00") })).toBeUndefined();
    expect(dueReminder({ ...base, wasSent, now: at("2026-11-10T17:00") })?.kind).toBe("four-hours-before");
    sent.add("four-hours-before");
    expect(dueReminder({ ...base, wasSent, now: at("2026-11-10T17:01") })).toBeUndefined();
  });

  test("uses the configured start time even if four hours earlier falls on the previous date", () => {
    const early = { ...base, sessions: [{ ...session, time: "01:30" }] };
    expect(dueReminder({ ...early, now: at("2026-11-09T21:29") })?.kind).toBe("day-before");
    expect(dueReminder({ ...early, now: at("2026-11-09T21:30") })?.kind).toBe("four-hours-before");
  });

  test("a session with a date but no start time still gets the day-before reminder", () => {
    expect(dueReminder({ ...base, sessions, now: at("2026-11-09T20:00") })?.kind).toBe("day-before");
    expect(dueReminder({ ...base, sessions, now: at("2026-11-10T16:00") })).toBeUndefined();
  });

  test("skips undated sessions and unrelated dates", () => {
    expect(dueReminder({ ...base, sessions: [{ ...session, date: "" }], now: at("2026-11-09T20:00") })).toBeUndefined();
    expect(dueReminder({ ...base, now: at("2026-11-12T20:00") })).toBeUndefined();
  });
});
