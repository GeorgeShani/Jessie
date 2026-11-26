import { describe, expect, test } from "bun:test";
import { colorToInt, loadServerConfig, parseServerConfig } from "../../src/core/config.ts";
import { categoryDisplayName, channelDisplayName, normalizeName } from "../../src/server/names.ts";
import { decorateLine, summarize } from "../../src/server/report.ts";

describe("normalizeName", () => {
  test("emoji prefixes, case and separators don't matter", () => {
    const same = ["announcements", "Announcements", "📣┃announcements", "📣 announcements", "  📣・Announcements"];
    for (const n of same) expect(normalizeName(n)).toBe("announcements");
  });
  test("voice names with spaces match their slug and emoji forms", () => {
    expect(normalizeName("🔊┃Workshop Voice")).toBe("workshop-voice");
    expect(normalizeName("Workshop Voice")).toBe(normalizeName("workshop-voice"));
  });
  test("session channels keep their number", () => {
    expect(normalizeName("📘┃session-3")).toBe("session-3");
  });
  test("non-Latin names survive (Georgian)", () => {
    expect(normalizeName("📣┃განცხადებები")).toBe("განცხადებები");
  });
  test("different channels stay different", () => {
    expect(normalizeName("📘┃session-1")).not.toBe(normalizeName("📘┃session-2"));
  });
});

describe("display names", () => {
  test("text channels are stored lower-case with hyphens, like Discord does", () => {
    expect(channelDisplayName({ name: "general-chat", emoji: "💬", type: "text" })).toBe("💬┃general-chat");
    expect(channelDisplayName({ name: "Big News", emoji: "📣", type: "forum" })).toBe("📣┃big-news");
  });
  test("voice channels keep their case and spaces", () => {
    expect(channelDisplayName({ name: "Workshop Voice", emoji: "🔊", type: "voice" })).toBe("🔊┃Workshop Voice");
  });
  test("no emoji → the plain name", () => {
    expect(channelDisplayName({ name: "faq", type: "text" })).toBe("faq");
    expect(categoryDisplayName({ name: "Staff" })).toBe("Staff");
  });
  test("categories keep case and put the emoji first", () => {
    expect(categoryDisplayName({ name: "Project Showcase", emoji: "🚀" })).toBe("🚀 Project Showcase");
  });
  test("every configured channel and category has an emoji, and its name still matches its plain name", () => {
    const config = loadServerConfig();
    for (const cat of config.categories) {
      expect(cat.emoji).toBeTruthy();
      expect(normalizeName(categoryDisplayName(cat))).toBe(normalizeName(cat.name));
      for (const ch of cat.channels) {
        expect(ch.emoji).toBeTruthy();
        expect(normalizeName(channelDisplayName(ch))).toBe(normalizeName(ch.name));
        expect(channelDisplayName(ch).length).toBeLessThanOrEqual(100);
      }
    }
  });
});

describe("role colours in the config", () => {
  const config = loadServerConfig();
  test("every role has a colour, and the ten badges are all different", () => {
    const badgeColors = config.roles.badges.map((b) => b.color.toLowerCase());
    expect(new Set(badgeColors).size).toBe(badgeColors.length);
    for (const r of [config.roles.instructor, config.roles.student, config.roles.bot])
      expect(r.color).toMatch(/^#[0-9a-f]{6}$/i);
  });
  test("the Graduate role has a valid colour that no badge shares", () => {
    const { graduate } = config.roles;
    expect(graduate.name).toBe("Graduate");
    expect(graduate.color).toMatch(/^#[0-9a-f]{6}$/i);
    expect(config.roles.badges.map((b) => b.color.toLowerCase())).not.toContain(graduate.color.toLowerCase());
  });
  test("colorToInt", () => {
    expect(colorToInt("#3498DB")).toBe(0x3498db);
    expect(colorToInt("#000000")).toBe(0);
  });
  test("a malformed colour is reported with its path", () => {
    const raw = JSON.parse(JSON.stringify(config));
    raw.roles.student.color = "blue";
    expect(() => parseServerConfig(raw)).toThrow(/roles\.student\.color/);
  });
  test("the Student role is what the join handler assigns, and there is no verify step left", () => {
    expect(config.roles.student.name).toBe("Student");
    expect((config as Record<string, unknown>).verification).toBeUndefined();
  });
});

describe("setup report", () => {
  test("decorateLine swaps the leading symbol for an emoji", () => {
    expect(decorateLine('+ role "Student"')).toBe('➕ role "Student"');
    expect(decorateLine("~ rename #a → #b")).toBe("✏️ rename #a → #b");
    expect(decorateLine("- delete #a")).toBe("🗑️ delete #a");
    expect(decorateLine("! something")).toBe("⚠️ something");
    expect(decorateLine("· later")).toBe("💤 later");
    expect(decorateLine("plain")).toBe("plain");
  });
  test("summarize counts changes, warnings and info separately", () => {
    expect(summarize(["+ a", "~ b", "~ c", "- d", "! e", "· f"])).toEqual({ changes: 4, warnings: 1, info: 1 });
  });
});
