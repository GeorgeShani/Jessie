import { describe, expect, test } from "bun:test";
import { loadFaq } from "../../src/core/config.ts";
import { formatFaqEntry, formatFaqPages } from "../../src/workshop/faq.ts";

const faq = loadFaq();
const sessions = Object.keys(faq).sort((a, b) => Number(a) - Number(b));

describe("faq.json content", () => {
  test("every session has plenty of entries", () => {
    expect(sessions).toEqual(["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"]);
    for (const s of sessions) expect(faq[s]!.length).toBeGreaterThanOrEqual(4);
    for (const s of sessions.slice(0, 9)) expect(faq[s]!.length).toBeGreaterThanOrEqual(6);
  });

  test("entries are complete and a sensible length", () => {
    for (const s of sessions)
      for (const e of faq[s]!) {
        expect(e.mistake.trim().length).toBeGreaterThan(3);
        expect(e.answer.trim().length).toBeGreaterThan(20);
        expect(e.mistake.length).toBeLessThanOrEqual(120);
        expect(e.answer.length).toBeLessThanOrEqual(450);
      }
  });

  test("no duplicate mistakes within a session", () => {
    for (const s of sessions) {
      const names = faq[s]!.map((e) => e.mistake.toLowerCase());
      expect(new Set(names).size).toBe(names.length);
    }
  });
});

describe("formatFaqPages", () => {
  test("every real session fits Discord embeds, in whole entries", () => {
    for (const s of sessions) {
      const pages = formatFaqPages(faq[s]!);
      for (const p of pages) expect(p.length).toBeLessThanOrEqual(4000);
      const joined = pages.join("\n\n");
      for (const e of faq[s]!) expect(joined).toContain(formatFaqEntry(e));
    }
  });

  test("splits when over the limit and never cuts an entry", () => {
    const entries = Array.from({ length: 20 }, (_, i) => ({
      mistake: `Mistake ${i}`,
      answer: "x".repeat(300),
    }));
    const pages = formatFaqPages(entries, 1000);
    expect(pages.length).toBeGreaterThan(3);
    for (const p of pages) expect(p.length).toBeLessThanOrEqual(1000);
    expect(pages.join("\n\n")).toBe(entries.map(formatFaqEntry).join("\n\n"));
  });

  test("a short list is one page", () => {
    expect(formatFaqPages([{ mistake: "a b c d", answer: "an answer" }])).toHaveLength(1);
  });
});
