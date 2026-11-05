import { describe, expect, test } from "bun:test";
import { PermissionFlagsBits as P } from "discord.js";
import {
  buildOverwrites,
  mergeOverwrites,
  normalizeName,
  overwritesEqual,
  type Overwrite,
  type RoleIds,
} from "../src/server/overwrites.ts";
import type { CategoryConfig, ChannelConfig } from "../src/config.ts";

const ids: RoleIds = { everyone: "E", instructor: "I", verified: "V", bot: "B" };
const member: CategoryConfig = { name: "General", channels: [] };
const welcome: CategoryConfig = { name: "Welcome", public: true, channels: [] };
const text = (c: Partial<ChannelConfig> = {}): ChannelConfig => ({
  name: "x",
  type: "text",
  ...c,
});
const forRole = (o: Overwrite[], id: string) => o.find((x) => x.id === id)!;
const has = (bits: bigint, flag: bigint) => (bits & flag) === flag;

describe("buildOverwrites", () => {
  test("member channels are hidden from @everyone", () => {
    const e = forRole(buildOverwrites(member, text(), ids), "E");
    expect(has(e.deny, P.ViewChannel)).toBe(true);
  });

  test("Verified can post in a normal text channel and inside its threads", () => {
    const v = forRole(buildOverwrites(member, text(), ids), "V");
    expect(has(v.allow, P.SendMessages)).toBe(true);
    expect(has(v.allow, P.SendMessagesInThreads)).toBe(true);
  });

  test("forum: Verified can create posts AND reply inside posts", () => {
    const v = forRole(buildOverwrites(member, text({ type: "forum" }), ids), "V");
    expect(has(v.allow, P.SendMessages)).toBe(true);
    expect(has(v.allow, P.SendMessagesInThreads)).toBe(true);
  });

  test("forum: the bot can post inside threads (badge announcements)", () => {
    const b = forRole(buildOverwrites(member, text({ type: "forum" }), ids), "B");
    expect(has(b.allow, P.SendMessagesInThreads)).toBe(true);
  });

  test("read-only channels deny posting but allow reactions", () => {
    const v = forRole(buildOverwrites(member, text({ readOnly: true }), ids), "V");
    expect(has(v.deny, P.SendMessages)).toBe(true);
    expect(has(v.deny, P.SendMessagesInThreads)).toBe(true);
    expect(has(v.allow, P.AddReactions)).toBe(true);
    expect(has(v.allow, P.SendMessages)).toBe(false);
  });

  test("staff channels are hidden from Verified and everyone", () => {
    const o = buildOverwrites(member, text({ staffOnly: true }), ids);
    expect(has(forRole(o, "E").deny, P.ViewChannel)).toBe(true);
    expect(has(forRole(o, "V").deny, P.ViewChannel)).toBe(true);
    expect(has(forRole(o, "B").allow, P.ViewChannel)).toBe(true);
  });

  test("Welcome: everyone reads, nobody but Instructor/Bot posts", () => {
    const o = buildOverwrites(welcome, text({ readOnly: true }), ids);
    expect(has(forRole(o, "E").allow, P.ViewChannel)).toBe(true);
    expect(has(forRole(o, "E").deny, P.SendMessages)).toBe(true);
    expect(has(forRole(o, "I").allow, P.SendMessages)).toBe(true);
  });

  test("voice: Verified can connect, speak and share their screen", () => {
    const v = forRole(buildOverwrites(member, text({ type: "voice" }), ids), "V");
    for (const f of [P.Connect, P.Speak, P.Stream]) expect(has(v.allow, f)).toBe(true);
  });

  test("badge roles never gain channel access (only managed roles appear)", () => {
    const o = buildOverwrites(member, text(), ids);
    expect(o.map((x) => x.id).sort()).toEqual(["B", "E", "I", "V"]);
  });

  test("Administrator is never granted", () => {
    for (const ch of [text(), text({ type: "forum" }), text({ staffOnly: true })])
      for (const o of buildOverwrites(member, ch, ids))
        expect(has(o.allow, P.Administrator)).toBe(false);
  });
});

describe("merge / equality (idempotent re-runs)", () => {
  test("hand-added overwrites survive; managed ones are replaced", () => {
    const manual: Overwrite = { id: "U1", type: 1, allow: P.ViewChannel, deny: 0n };
    const stale: Overwrite = { id: "V", type: 0, allow: 0n, deny: P.ViewChannel };
    const desired = buildOverwrites(member, text(), ids);
    const merged = mergeOverwrites([manual, stale], desired);
    expect(merged.some((o) => o.id === "U1")).toBe(true);
    expect(merged.filter((o) => o.id === "V")).toHaveLength(1);
    expect(forRole(merged, "V").allow).toBe(forRole(desired, "V").allow);
  });

  test("a second run changes nothing", () => {
    const desired = buildOverwrites(member, text(), ids);
    const merged = mergeOverwrites([...desired].reverse(), desired);
    expect(overwritesEqual([...desired].reverse(), merged)).toBe(true);
  });

  test("differences are detected", () => {
    const desired = buildOverwrites(member, text(), ids);
    const changed = desired.map((o) => (o.id === "V" ? { ...o, allow: 0n } : o));
    expect(overwritesEqual(desired, changed)).toBe(false);
  });
});

test("normalizeName treats voice-channel spelling and slugs as the same", () => {
  expect(normalizeName("Workshop Voice")).toBe(normalizeName("workshop-voice"));
  expect(normalizeName("Project Showcase")).toBe("project-showcase");
});
