import { describe, expect, test } from "bun:test";
import { formatPending, isSubmission, pendingSubmissions, type Submission } from "../../src/workshop/review.ts";
import type { SessionInfo } from "../../src/core/config.ts";

const TZ = "Asia/Tbilisi";
const sessions: SessionInfo[] = [
  { number: 1, week: 8, title: "One", date: "2026-11-10" },
  { number: 2, week: 9, title: "Two", date: "2026-11-17" },
];
let n = 0;
const sub = (authorId: string, content: string, iso: string): Submission => ({
  id: `m${++n}`,
  authorId,
  content,
  createdAt: new Date(iso),
  url: `https://discord.com/channels/1/2/${n}`,
});

describe("what counts as a submission", () => {
  test("a session tag or a GitHub link", () => {
    expect(isSubmission("S2 — here it is")).toBe(true);
    expect(isSubmission("session 3 done")).toBe(true);
    expect(isSubmission("https://github.com/nino/books")).toBe(true);
    expect(isSubmission("შეხვედრა 4")).toBe(true);
  });
  test("chatter doesn't", () => {
    expect(isSubmission("thanks!")).toBe(false);
    expect(isSubmission("why does this fail?")).toBe(false);
    expect(isSubmission("")).toBe(false);
  });
});

describe("pendingSubmissions", () => {
  const none = new Set<string>();

  test("lists tagged submissions by session", () => {
    const p = pendingSubmissions(
      [sub("nino", "S2 — repo", "2026-11-18T10:00:00Z"), sub("gio", "S1 — repo", "2026-11-11T10:00:00Z")],
      none, sessions, TZ,
    );
    expect(p.map((x) => [x.session, x.authorId])).toEqual([[1, "gio"], [2, "nino"]]);
  });

  test("chatter after approval is not work to review", () => {
    const p = pendingSubmissions([sub("nino", "thanks for the feedback!", "2026-11-18T10:00:00Z")], none, sessions, TZ);
    expect(p).toEqual([]);
  });

  test("already-approved sessions are skipped", () => {
    const p = pendingSubmissions(
      [sub("nino", "S1 — repo", "2026-11-11T10:00:00Z"), sub("nino", "S2 — repo", "2026-11-18T10:00:00Z")],
      new Set(["nino:1"]), sessions, TZ,
    );
    expect(p.map((x) => x.session)).toEqual([2]);
  });

  test("a resubmission replaces the earlier message, once per student and session", () => {
    const first = sub("nino", "S2 — first try", "2026-11-18T10:00:00Z");
    const second = sub("nino", "S2 — fixed it", "2026-11-19T10:00:00Z");
    const p = pendingSubmissions([second, first], none, sessions, TZ);
    expect(p).toHaveLength(1);
    expect(p[0]!.messageId).toBe(second.id);
  });

  test("a late S1 after session 2's date still counts as S1 because the text says so", () => {
    const p = pendingSubmissions([sub("nino", "S1 — sorry, late", "2026-11-20T10:00:00Z")], none, sessions, TZ);
    expect(p[0]!.session).toBe(1);
  });

  test("a link with no tag falls back to the date window", () => {
    const p = pendingSubmissions([sub("nino", "https://github.com/n/r", "2026-11-18T10:00:00Z")], none, sessions, TZ);
    expect(p[0]!.session).toBe(2);
  });

  test("no tag and no dates: session unknown, listed last", () => {
    const p = pendingSubmissions(
      [sub("a", "https://github.com/a/r", "2026-11-18T10:00:00Z"), sub("b", "S1 — x", "2026-11-18T10:00:00Z")],
      none, [{ number: 1, week: 8, title: "x", date: "" }], TZ,
    );
    expect(p.map((x) => x.session)).toEqual([1, null]);
  });

  test("a student's different sessions are kept separate", () => {
    const p = pendingSubmissions(
      [sub("nino", "S1 — a", "2026-11-11T10:00:00Z"), sub("nino", "S2 — b", "2026-11-18T10:00:00Z")],
      none, sessions, TZ,
    );
    expect(p).toHaveLength(2);
  });
});

describe("formatPending", () => {
  test("groups by session with links and relative times", () => {
    const text = formatPending(
      pendingSubmissions(
        [sub("nino", "S2 — repo", "2026-11-18T10:00:00Z"), sub("gio", "S2 — repo", "2026-11-18T11:00:00Z")],
        new Set(), sessions, TZ,
      ),
    );
    expect(text).toContain("**S2**");
    expect(text).toContain("<@nino>");
    expect(text).toContain("<@gio>");
    expect(text).toMatch(/\[message\]\(https:\/\/discord\.com\//);
    expect(text).toMatch(/<t:\d+:R>/);
    expect((text.match(/\*\*S2\*\*/g) ?? []).length).toBe(1);
  });
  test("explains the unclear group", () => {
    const text = formatPending([{ session: null, authorId: "x", messageId: "1", url: "u", createdAt: new Date() }]);
    expect(text).toContain("Session unclear");
    expect(text).toContain("/badge");
  });
  test("empty is empty", () => {
    expect(formatPending([])).toBe("");
  });
});
