import { describe, expect, test } from "bun:test";
import { PermissionFlagsBits as P } from "discord.js";
import {
  buildOverwrites,
  mergeOverwrites,
  overwritesEqual,
  requiredBotPermissions,
  type Overwrite,
  type RoleIds,
} from "../../src/server/overwrites.ts";
import { loadServerConfig, type ChannelConfig } from "../../src/core/config.ts";

const ids: RoleIds = { everyone: "E", instructor: "I", student: "S", bot: "B" };
const text = (c: Partial<ChannelConfig> = {}): ChannelConfig => ({ name: "x", type: "text", ...c });
const forRole = (o: Overwrite[], id: string) => o.find((x) => x.id === id)!;
const has = (bits: bigint, flag: bigint) => (bits & flag) === flag;

describe("public server: everyone can read, Students can take part", () => {
  test("@everyone can see and read, but not post, react or open threads", () => {
    const e = forRole(buildOverwrites(text(), ids), "E");
    expect(has(e.allow, P.ViewChannel)).toBe(true);
    expect(has(e.allow, P.ReadMessageHistory)).toBe(true);
    for (const f of [P.SendMessages, P.SendMessagesInThreads, P.CreatePublicThreads, P.AddReactions])
      expect(has(e.deny, f)).toBe(true);
    expect(has(e.deny, P.ViewChannel)).toBe(false);
  });

  test("Students post in a normal text channel and inside its threads", () => {
    const s = forRole(buildOverwrites(text(), ids), "S");
    expect(has(s.allow, P.SendMessages)).toBe(true);
    expect(has(s.allow, P.SendMessagesInThreads)).toBe(true);
    expect(has(s.allow, P.AddReactions)).toBe(true);
  });

  test("forum: Students can create posts AND reply inside posts", () => {
    const s = forRole(buildOverwrites(text({ type: "forum" }), ids), "S");
    expect(has(s.allow, P.SendMessages)).toBe(true);
    expect(has(s.allow, P.SendMessagesInThreads)).toBe(true);
  });

  test("forum: the bot can post inside threads (badge announcements)", () => {
    const b = forRole(buildOverwrites(text({ type: "forum" }), ids), "B");
    expect(has(b.allow, P.SendMessagesInThreads)).toBe(true);
  });

  test("read-only channels (announcements, start-here): Students read and react only", () => {
    const o = buildOverwrites(text({ readOnly: true }), ids);
    const s = forRole(o, "S");
    expect(has(s.deny, P.SendMessages)).toBe(true);
    expect(has(s.deny, P.SendMessagesInThreads)).toBe(true);
    expect(has(s.allow, P.AddReactions)).toBe(true);
    expect(has(s.allow, P.SendMessages)).toBe(false);
    // The Instructor and the bot still post there.
    expect(has(forRole(o, "I").allow, P.SendMessages)).toBe(true);
    expect(has(forRole(o, "B").allow, P.SendMessages)).toBe(true);
  });

  test("the staff channel stays hidden from everyone and from Students", () => {
    const o = buildOverwrites(text({ staffOnly: true }), ids);
    expect(has(forRole(o, "E").deny, P.ViewChannel)).toBe(true);
    expect(has(forRole(o, "S").deny, P.ViewChannel)).toBe(true);
    expect(has(forRole(o, "B").allow, P.ViewChannel)).toBe(true);
    expect(has(forRole(o, "I").allow, P.ViewChannel)).toBe(true);
  });

  test("voice: anyone can see the room, Students can join, speak and share their screen", () => {
    const o = buildOverwrites(text({ type: "voice" }), ids);
    const e = forRole(o, "E");
    expect(has(e.allow, P.ViewChannel)).toBe(true);
    expect(has(e.deny, P.Connect)).toBe(true);
    const s = forRole(o, "S");
    for (const f of [P.Connect, P.Speak, P.Stream]) expect(has(s.allow, f)).toBe(true);
  });

  test("voice: Jessie holds Connect, because Discord won't let her edit a voice channel without it", () => {
    const b = forRole(buildOverwrites(text({ type: "voice" }), ids), "B");
    expect(has(b.allow, P.ViewChannel)).toBe(true);
    expect(has(b.allow, P.Connect)).toBe(true);
    expect(has(b.allow, P.Speak)).toBe(false); // she never speaks
  });

  test("badge roles never gain channel access (only managed roles appear)", () => {
    for (const ch of [text(), text({ readOnly: true }), text({ type: "voice" }), text({ type: "forum" })])
      for (const o of buildOverwrites(ch, ids)) expect(["B", "E", "I", "S"]).toContain(o.id);
  });

  test("Administrator is never granted", () => {
    for (const ch of [text(), text({ type: "forum" }), text({ staffOnly: true }), text({ type: "voice" })])
      for (const o of buildOverwrites(ch, ids)) expect(has(o.allow, P.Administrator)).toBe(false);
  });

  test("every channel in the real config is public except the staff one and the Collab Room", () => {
    const config = loadServerConfig();
    for (const cat of config.categories)
      for (const ch of cat.channels) {
        const e = forRole(buildOverwrites(ch, ids), "E");
        expect(has(e.deny, P.ViewChannel)).toBe(Boolean(ch.staffOnly || ch.membersOnly));
      }
  });
});

describe("the permissions Jessie needs", () => {
  test("includes Manage Roles/Channels, never Administrator", () => {
    const bits = requiredBotPermissions(loadServerConfig().categories);
    expect(has(bits, P.ManageRoles)).toBe(true);
    expect(has(bits, P.ManageChannels)).toBe(true);
    expect(has(bits, P.Administrator)).toBe(false);
  });
});

describe("merge / equality (idempotent re-runs)", () => {
  test("hand-added overwrites survive; managed ones are replaced", () => {
    const manual: Overwrite = { id: "U1", type: 1, allow: P.ViewChannel, deny: 0n };
    const stale: Overwrite = { id: "S", type: 0, allow: 0n, deny: P.ViewChannel };
    const desired = buildOverwrites(text(), ids);
    const merged = mergeOverwrites([manual, stale], desired);
    expect(merged.some((o) => o.id === "U1")).toBe(true);
    expect(merged.filter((o) => o.id === "S")).toHaveLength(1);
    expect(forRole(merged, "S").allow).toBe(forRole(desired, "S").allow);
  });

  test("a second run changes nothing", () => {
    const desired = buildOverwrites(text(), ids);
    const merged = mergeOverwrites([...desired].reverse(), desired);
    expect(overwritesEqual([...desired].reverse(), merged)).toBe(true);
  });

  test("differences are detected", () => {
    const desired = buildOverwrites(text(), ids);
    const changed = desired.map((o) => (o.id === "S" ? { ...o, allow: 0n } : o));
    expect(overwritesEqual(desired, changed)).toBe(false);
  });
});
