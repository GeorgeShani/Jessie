import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { AiGuard } from "../../src/ai/guard.ts";
import { systemPrompt } from "../../src/ai/prompts.ts";
import { EMOJI_KEYS, loadFaq, loadServerConfig, parseServerConfig } from "../../src/core/config.ts";
import { openDb } from "../../src/core/db.ts";
import {
  badgeFace,
  MODEL_EMOJI,
  renderShortcodes,
  shortcode,
  e,
  emojiId,
  emojiUrl,
  resolveEmojis,
  setEmojisForTest,
  stripUnknownCustomEmoji,
  FALLBACK,
} from "../../src/discord/shared/emojis.ts";
import { splitMessage } from "../../src/discord/shared/reply.ts";
import { isReadablePath, parseRepoUrl } from "../../src/ai/github.ts";

describe("config files", () => {
  test("server-config.json and faq.json are valid", () => {
    expect(() => loadServerConfig()).not.toThrow();
    expect(Object.keys(loadFaq())).toHaveLength(10);
  });
  test("invalid config produces a readable, path-qualified error", () => {
    const raw = JSON.parse(
      readFileSync(join(import.meta.dir, "../../config/server-config.json"), "utf-8"),
    );
    raw.sessions[0].date = "next tuesday";
    expect(() => parseServerConfig(raw)).toThrow(/sessions\.0\.date/);
  });
  test("every badge role maps to a session 1–10", () => {
    const ids = loadServerConfig().roles.badges.map((b) => b.id);
    expect(ids).toEqual(["s1", "s2", "s3", "s4", "s5", "s6", "s7", "s8", "s9", "s10"]);
  });
});

describe("splitMessage", () => {
  test("short text is untouched", () => {
    expect(splitMessage("hello")).toEqual(["hello"]);
  });
  test("every part fits Discord's limit", () => {
    const text = Array.from({ length: 300 }, (_, i) => `line ${i} ${"x".repeat(40)}`).join("\n");
    for (const part of splitMessage(text)) expect(part.length).toBeLessThanOrEqual(2000);
  });
  test("nothing is lost", () => {
    const lines = Array.from({ length: 200 }, (_, i) => `row-${i}-${"y".repeat(30)}`);
    const joined = splitMessage(lines.join("\n")).join("\n");
    for (const l of lines) expect(joined).toContain(l);
  });
  test("a code block cut in two is closed and re-opened", () => {
    const code = Array.from({ length: 120 }, (_, i) => `const v${i} = ${i}; // ${"z".repeat(20)}`);
    const parts = splitMessage("```ts\n" + code.join("\n") + "\n```");
    expect(parts.length).toBeGreaterThan(1);
    for (const part of parts) {
      expect((part.match(/```/g) ?? []).length % 2).toBe(0);
      expect(part.length).toBeLessThanOrEqual(2000);
    }
    expect(parts[1]!.startsWith("```ts")).toBe(true);
  });
  test("a single enormous line is hard-split", () => {
    const parts = splitMessage("a".repeat(5000));
    expect(parts.length).toBeGreaterThan(2);
    for (const p of parts) expect(p.length).toBeLessThanOrEqual(2000);
  });
});

describe("AiGuard", () => {
  const make = () =>
    new AiGuard(openDb(":memory:"), { dailyLimit: 3, cooldownSeconds: 10 });
  const day = "2026-11-10";

  test("enforces the daily cap and resets the next day", () => {
    const g = make();
    let t = 0;
    for (let i = 0; i < 3; i++) {
      expect(g.check("u", { exempt: false, day, nowMs: (t += 60_000) }).ok).toBe(true);
    }
    const blocked = g.check("u", { exempt: false, day, nowMs: (t += 60_000) });
    expect(blocked).toEqual({ ok: false, reason: "daily", limit: 3 });
    expect(g.check("u", { exempt: false, day: "2026-11-11", nowMs: (t += 60_000) }).ok).toBe(true);
  });
  test("cooldown between rapid requests", () => {
    const g = make();
    expect(g.check("u", { exempt: false, day, nowMs: 1_000 }).ok).toBe(true);
    const r = g.check("u", { exempt: false, day, nowMs: 3_000 });
    expect(r).toMatchObject({ ok: false, reason: "cooldown", retryInSeconds: 8 });
  });
  test("users are independent and the Instructor is exempt", () => {
    const g = make();
    expect(g.check("a", { exempt: false, day, nowMs: 0 }).ok).toBe(true);
    expect(g.check("b", { exempt: false, day, nowMs: 0 }).ok).toBe(true);
    for (let i = 0; i < 20; i++)
      expect(g.check("teacher", { exempt: true, day, nowMs: 0 }).ok).toBe(true);
  });
  test("a blocked request is not counted", () => {
    const db = openDb(":memory:");
    const g = new AiGuard(db, { dailyLimit: 1, cooldownSeconds: 0 });
    g.check("u", { exempt: false, day, nowMs: 0 });
    g.check("u", { exempt: false, day, nowMs: 1 });
    const row = db.query("SELECT count FROM ai_usage WHERE user_id = 'u'").get() as { count: number };
    expect(row.count).toBe(1);
  });
});

describe("emojis", () => {
  const wanted = loadServerConfig().emojis;
  /** The emojis added after the first five, as they are named in the portal. */
  const newer = [
    "JessieWaving", "JessieSad", "JessieSleepy", "JessieTrophy", "JessieRocket",
    "JessieSearching", "JessieThumbsUp", "JessieLightbulb", "JessieOops", "JessieBug",
  ].map((name, i) => ({ id: `n${i}`, name }));
  const available = [
    { id: "1", name: "ThinkingPixelJessieEmoji3" },
    { id: "2", name: "HappyPixelJessieEmoji4" },
    { id: "3", name: "PixelJessiecodingbehindgreenscreen" },
    { id: "4", name: "Jessiecelebrateswithconfetti" },
    { id: "5", name: "StartledJessieerroremoji" },
    ...newer,
  ];

  test("long portal names resolve through their truncated prefixes", () => {
    const truncated = {
      ...wanted,
      coding: ["PixelJessiecodingbehindgr"],
      celebrate: ["Jessiecelebrateswithconfet"],
      error: ["StartledJessieerroremo"],
    };
    const { found, missing } = resolveEmojis(truncated, available);
    expect(missing).toEqual([]);
    expect(found.get("coding")?.id).toBe("3");
    expect(found.get("error")?.id).toBe("5");
  });
  test("the real portal names in the repo's config resolve exactly", () => {
    const real = [
      { id: "1", name: "JessieCelebrating" },
      { id: "2", name: "JessieCoding" },
      { id: "3", name: "JessieHappy" },
      { id: "4", name: "JessieThinking" },
      { id: "5", name: "JessieStartled" },
      ...newer,
    ];
    expect(resolveEmojis(wanted, real).missing).toEqual([]);
  });
  test("every emoji key has a Unicode fallback and a name in the config", () => {
    for (const key of EMOJI_KEYS) {
      expect(FALLBACK[key]).toBeTruthy();
      expect(wanted[key]?.length).toBeGreaterThan(0);
    }
  });
  describe("emojis the model writes", () => {
    const load = () =>
      setEmojisForTest({
        happy: { id: "1", name: "JessieHappy" },
        thumbsUp: { id: "2", name: "JessieThumbsUp" },
        lightbulb: { id: "3", name: "JessieLightbulb" },
        trophy: { id: "4", name: "JessieTrophy" },
      });

    test("a shortcode becomes the real emoji, whatever its case", () => {
      load();
      expect(renderShortcodes("Nice :jessie_happy: that works")).toBe("Nice <:JessieHappy:1> that works");
      expect(renderShortcodes(":jessie_thumbsup: yes")).toBe("<:JessieThumbsUp:2> yes");
      expect(renderShortcodes(":JESSIE_LIGHTBULB: try this")).toBe("<:JessieLightbulb:3> try this");
    });
    test("with no loaded emoji it falls back to Unicode", () => {
      setEmojisForTest({});
      expect(renderShortcodes("ok :jessie_happy:")).toBe(`ok ${FALLBACK.happy}`);
    });
    test("code is never touched", () => {
      load();
      const code = "```js\nconst s = ':jessie_happy:';\n```";
      expect(renderShortcodes(`see ${code} and \`:jessie_happy:\``)).toBe(`see ${code} and \`:jessie_happy:\``);
    });
    test("unknown, disallowed and surplus shortcodes are removed", () => {
      load();
      expect(renderShortcodes("a :jessie_nope: b")).toBe("a b");
      expect(renderShortcodes("badge :jessie_trophy: soon")).toBe("badge soon"); // trophy is not for the model
      const out = renderShortcodes(":jessie_happy: :jessie_happy: :jessie_happy: :jessie_happy:");
      expect(out.match(/<:JessieHappy:1>/g)).toHaveLength(2);
    });
    test("the tutor is told the allowed shortcodes, built from the same table; formatted modes are told not to", () => {
      const tutor = systemPrompt("tutor");
      for (const key of Object.keys(MODEL_EMOJI)) expect(tutor).toContain(shortcode(key as never));
      expect(tutor).not.toContain(shortcode("trophy"));
      expect(tutor).not.toContain("Do not use any `:jessie_");
      for (const mode of ["precheck", "recap", "faqdraft", "draft"] as const)
        expect(systemPrompt(mode).endsWith("Do not use any `:jessie_...:` emoji shortcodes in this reply.")).toBe(true);
    });
  });
  test("a badge gets the rocket for the last session and a trophy otherwise", () => {
    setEmojisForTest({
      trophy: { id: "t", name: "JessieTrophy" },
      rocket: { id: "r", name: "JessieRocket" },
    });
    expect(badgeFace(3)).toBe("<:JessieTrophy:t>");
    expect(badgeFace(8)).toBe("<:JessieTrophy:t>"); // S8 · Gatekeeper
    expect(badgeFace(9)).toBe("<:JessieTrophy:t>"); // S9 · Safety Net
    expect(badgeFace(10)).toBe("<:JessieRocket:r>"); // S10 · Shipped
    setEmojisForTest({});
    expect(badgeFace(10)).toBe(FALLBACK.rocket);
  });
  test("the older long names still resolve", () => {
    const old = [
      { id: "1", name: "Jessiecelebrateswithconfetti6" },
      { id: "2", name: "PixelJessiecodingbehindgreenlapt" },
      { id: "3", name: "HappyPixelJessieEmoji4" },
      { id: "4", name: "ThinkingPixelJessieEmoji3" },
      { id: "5", name: "StartledJessieerroremoji1" },
      ...newer,
    ];
    expect(resolveEmojis(wanted, old).missing).toEqual([]);
  });
  test("renamed snake_case emojis win over the old names", () => {
    const { found } = resolveEmojis(wanted, [
      ...available,
      { id: "9", name: "jessie_happy" },
    ]);
    expect(found.get("happy")?.id).toBe("9");
  });
  test("a missing emoji is reported, and the Unicode fallback is used", () => {
    const { missing } = resolveEmojis(wanted, available.slice(0, 2));
    expect(missing).toContain("coding");
    expect(missing).toContain("wave");
    expect(missing).not.toContain("thinking");
    expect(missing).not.toContain("happy");
    setEmojisForTest({});
    expect(e("celebrate")).toBe(FALLBACK.celebrate);
    expect(emojiId("happy")).toBe(FALLBACK.happy);
    expect(emojiUrl("happy")).toBeUndefined();
  });
  test("loaded emojis render as <:name:id>, with ID and CDN URL", () => {
    setEmojisForTest({ happy: { id: "42", name: "jessie_happy" }, thinking: { id: "7", name: "t", animated: true } });
    expect(e("happy")).toBe("<:jessie_happy:42>");
    expect(e("thinking")).toBe("<a:t:7>");
    expect(emojiId("happy")).toBe("42");
    expect(emojiUrl("happy")).toContain("/emojis/42.png");
    expect(emojiUrl("thinking")).toContain("/emojis/7.gif");
  });
  test("model-made custom emoji are stripped; Jessie's own survive", () => {
    setEmojisForTest({ happy: { id: "42", name: "jessie_happy" } });
    const out = stripUnknownCustomEmoji("hi <:jessie_happy:42> and <:evil:999> and <a:x:5> done");
    expect(out).toBe("hi <:jessie_happy:42> and  and  done");
  });
});

describe("github helpers", () => {
  test("parseRepoUrl", () => {
    expect(parseRepoUrl("my repo https://github.com/nino/book-api")).toEqual({ owner: "nino", repo: "book-api" });
    expect(parseRepoUrl("https://github.com/nino/book-api.git")).toEqual({ owner: "nino", repo: "book-api" });
    expect(parseRepoUrl("(https://github.com/nino/book-api/tree/main)")).toEqual({ owner: "nino", repo: "book-api" });
    expect(parseRepoUrl("https://gitlab.com/a/b")).toBeUndefined();
    expect(parseRepoUrl("no link")).toBeUndefined();
  });
  test("secrets and junk are never readable", () => {
    for (const p of [".env", "src/.env.local", "node_modules/x/index.js", "package-lock.json", "logo.png", "data/app.sqlite"])
      expect(isReadablePath(p)).toBe(false);
    for (const p of ["src/index.js", "README.md", "package.json", "sql/schema.sql", ".env.example"])
      expect(isReadablePath(p)).toBe(true);
  });
});
