import { describe, expect, test } from "bun:test";
import { PermissionFlagsBits as P, PermissionsBitField } from "discord.js";
import { ensureServerEmojis, planEmojiSync } from "../../src/server/emoji-sync.ts";
import { requiredBotPermissions } from "../../src/server/overwrites.ts";
import { loadServerConfig } from "../../src/core/config.ts";
import { fakeGuild } from "../helpers/fakeGuild.ts";

const app = [
  { id: "10", name: "JessieHappy" },
  { id: "11", name: "JessieCoding" },
  { id: "12", name: "JessieWaving" },
];

describe("planEmojiSync", () => {
  test("lists only the emojis the server lacks, ignoring case", () => {
    expect(planEmojiSync(app, ["jessiehappy", "Other"]).map((e) => e.name)).toEqual(["JessieCoding", "JessieWaving"]);
    expect(planEmojiSync(app, [null])).toHaveLength(3);
    expect(planEmojiSync(app, ["JessieHappy", "JessieCoding", "JessieWaving"])).toEqual([]);
  });
});

describe("ensureServerEmojis", () => {
  test("a dry run reports what it would add and writes nothing", async () => {
    const w = fakeGuild();
    const lines = await ensureServerEmojis(w.guild, app, false);
    expect(lines).toEqual(["+ server emoji :JessieHappy:", "+ server emoji :JessieCoding:", "+ server emoji :JessieWaving:"]);
    expect(w.emojis.size).toBe(0);
  });

  test("--apply copies them from the application's images, and a second run adds nothing", async () => {
    const w = fakeGuild();
    await ensureServerEmojis(w.guild, app, true);
    expect([...w.emojis.values()].map((e) => e.name)).toEqual(["JessieHappy", "JessieCoding", "JessieWaving"]);
    expect(w.emojis.first().url).toBe("https://cdn.discordapp.com/emojis/10.png?size=128");
    expect(await ensureServerEmojis(w.guild, app, true)).toEqual([]);
    expect(w.emojis.size).toBe(3);
  });

  test("an animated emoji is copied as a gif", async () => {
    const w = fakeGuild();
    await ensureServerEmojis(w.guild, [{ id: "9", name: "JessieDance", animated: true }], true);
    expect(w.emojis.first().url).toContain("/9.gif");
  });

  test("emojis already there (even added by hand) are left alone", async () => {
    const w = fakeGuild();
    w.emojis.set("x", { id: "x", name: "JessieHappy", url: "custom" });
    await ensureServerEmojis(w.guild, app, true);
    expect(w.emojis.get("x").url).toBe("custom");
    expect(w.emojis.size).toBe(3);
  });

  test("without Create Expressions it says how to fix it and adds nothing", async () => {
    const w = fakeGuild();
    w.me.permissions = new PermissionsBitField(P.ManageRoles);
    const lines = await ensureServerEmojis(w.guild, app, true);
    expect(lines).toHaveLength(1);
    expect(lines[0]).toStartWith("!");
    expect(lines[0]).toContain("Create Expressions");
    expect(lines[0]).toContain("Re-invite");
    expect(w.emojis.size).toBe(0);
  });

  test("when the server runs out of slots it stops and says so, keeping what it added", async () => {
    const w = fakeGuild();
    (w.guild as any).emojiLimit = 2;
    const lines = await ensureServerEmojis(w.guild, app, true);
    expect(w.emojis.size).toBe(2);
    expect(lines.filter((l) => l.startsWith("!"))).toHaveLength(1);
    expect(lines.at(-1)).toContain("out of emoji slots");
  });

  test("one failing emoji doesn't stop the others", async () => {
    const w = fakeGuild();
    const real = (w.guild as any).emojis.create;
    (w.guild as any).emojis.create = async (o: any) => {
      if (o.name === "JessieCoding") throw new Error("Invalid image");
      return real(o);
    };
    const lines = await ensureServerEmojis(w.guild, app, true);
    expect([...w.emojis.values()].map((e) => e.name)).toEqual(["JessieHappy", "JessieWaving"]);
    expect(lines.some((l) => l.startsWith("!") && l.includes(":JessieCoding:") && l.includes("Invalid image"))).toBe(true);
  });

  test("nothing to copy means no lines", async () => {
    expect(await ensureServerEmojis(fakeGuild().guild, [], true)).toEqual([]);
  });
});

test("the invite link asks for Create Expressions", () => {
  expect(requiredBotPermissions(loadServerConfig().categories) & P.CreateGuildExpressions).toBe(P.CreateGuildExpressions);
});
