import { describe, expect, test } from "bun:test";
import { openDb } from "../../src/core/db.ts";
import { estimateCost, formatUsage, recordUsage, usageReport } from "../../src/workshop/usage.ts";

const u = (inputTokens: number, outputTokens: number, cachedTokens = 0) => ({ inputTokens, outputTokens, cachedTokens });
const TODAY = "2026-11-10";

function seeded() {
  const db = openDb(":memory:");
  const add = (userId: string, mode: string, day: string, usage = u(1000, 200)) => recordUsage(db, { userId, mode, day, usage });
  add("nino", "tutor", TODAY, u(10_000, 1_000, 8_000));
  add("nino", "tutor", TODAY);
  add("gio", "precheck", TODAY, u(20_000, 2_000));
  add("teacher", "recap", "2026-11-09");
  add("nino", "tutor", "2026-11-05");
  add("nino", "tutor", "2026-10-01"); // outside a 7-day window
  return db;
}

describe("usageReport", () => {
  test("today's totals", () => {
    const r = usageReport(seeded(), TODAY);
    expect(r.today).toEqual({ requests: 3, inputTokens: 31_000, outputTokens: 3_200, cachedTokens: 8_000 });
  });

  test("the window covers the last N days, newest first, and skips older ones", () => {
    const r = usageReport(seeded(), TODAY, 7);
    expect(r.days.map((d) => d.day)).toEqual([TODAY, "2026-11-09", "2026-11-05"]);
    expect(r.total.requests).toBe(5);
    expect(usageReport(seeded(), TODAY, 1).total.requests).toBe(3);
    expect(usageReport(seeded(), TODAY, 30).total.requests).toBe(5); // Oct 1 is 40 days back
    expect(usageReport(seeded(), TODAY, 60).total.requests).toBe(6);
  });

  test("by feature and by person (today only), busiest first", () => {
    const r = usageReport(seeded(), TODAY);
    expect(r.byMode[0]).toMatchObject({ mode: "tutor", requests: 3 });
    expect(r.byUser.map((x) => [x.userId, x.requests])).toEqual([["nino", 2], ["gio", 1]]);
  });

  test("an empty database is all zeros", () => {
    const r = usageReport(openDb(":memory:"), TODAY);
    expect(r.today.requests).toBe(0);
    expect(r.days).toEqual([]);
  });
});

describe("cost", () => {
  test("is only estimated when prices are given, as an upper bound", () => {
    const t = { requests: 1, inputTokens: 1_000_000, outputTokens: 500_000, cachedTokens: 900_000 };
    expect(estimateCost(t, undefined)).toBeUndefined();
    expect(estimateCost(t, { inputPerM: 2, outputPerM: 8 })).toBe(6); // 2 + 4: cached tokens still counted in full
  });
});

describe("formatUsage", () => {
  const opts = { today: TODAY, days: 7, dailyLimit: 15 };

  test("shows today, recent days, features and people", () => {
    const text = formatUsage(usageReport(seeded(), TODAY), opts);
    expect(text).toContain(`today (${TODAY})`);
    expect(text).toContain("3 request(s)");
    expect(text).toContain("31k in (8.0k cached) / 3.2k out");
    expect(text).toContain("tutor 3");
    expect(text).toContain("<@nino> · 2 req");
    expect(text).toContain("cap 15/day");
    expect(text).toContain("2026-11-09");
  });

  test("without prices it says how to get a cost estimate", () => {
    const text = formatUsage(usageReport(seeded(), TODAY), opts);
    expect(text).toContain("AI_PRICE_INPUT_PER_M");
    expect(text).not.toContain("≈ $");
  });

  test("with prices it shows an estimate", () => {
    const text = formatUsage(usageReport(seeded(), TODAY), { ...opts, prices: { inputPerM: 2, outputPerM: 8 } });
    expect(text).toContain("≈ $");
    expect(text).toContain("upper bound");
  });

  test("a one-day view has no per-day list", () => {
    const text = formatUsage(usageReport(seeded(), TODAY, 1), { ...opts, days: 1 });
    expect(text).not.toContain("Last 1 days");
  });

  test("nothing recorded says so", () => {
    expect(formatUsage(usageReport(openDb(":memory:"), TODAY), opts)).toContain("nothing recorded");
  });
});
