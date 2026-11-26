import { afterAll, describe, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, rmSync, utimesSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { SessionInfo } from "../../src/core/config.ts";
import {
  RECORDING_FIELD,
  driveFileName,
  driveFolderUrl,
  driveViewUrl,
  embedWithRecording,
  formatBytes,
  joinRemote,
  listRecordings,
  parseDriveFolderId,
  pickSession,
  publishRecording,
} from "../../src/workshop/recording.ts";

const root = mkdtempSync(join(tmpdir(), "jessie-recordings-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));

function file(dir: string, name: string, ageMinutes: number, bytes = 10) {
  mkdirSync(dir, { recursive: true });
  const p = join(dir, name);
  writeFileSync(p, "x".repeat(bytes));
  const t = new Date(Date.now() - ageMinutes * 60_000);
  utimesSync(p, t, t);
}

describe("listRecordings", () => {
  const dir = join(root, "obs");
  file(dir, "old.mp4", 600);
  file(dir, "newest.mkv", 5);
  file(dir, "middle.MP4", 60);
  file(dir, "notes.txt", 1);
  file(dir, "empty.mp4", 2, 0);
  for (let i = 0; i < 8; i++) file(dir, `extra${i}.mov`, 1000 + i);

  test("newest first, video files only, empty files skipped", () => {
    const names = listRecordings(dir).map((r) => r.name);
    expect(names.slice(0, 3)).toEqual(["newest.mkv", "middle.MP4", "old.mp4"]);
    expect(names).not.toContain("notes.txt");
    expect(names).not.toContain("empty.mp4");
  });
  test("limited to the newest few", () => {
    expect(listRecordings(dir)).toHaveLength(5);
    expect(listRecordings(dir, 2)).toHaveLength(2);
  });
  test("a missing folder is just empty", () => {
    expect(listRecordings(join(root, "nope"))).toEqual([]);
  });
  test("reports the size", () => {
    expect(listRecordings(dir)[0]!.size).toBe(10);
  });
});

describe("pickSession", () => {
  const TZ = "Asia/Tbilisi";
  const sessions: SessionInfo[] = [
    { number: 1, week: 8, title: "One", date: "2026-11-10" },
    { number: 2, week: 9, title: "Two", date: "2026-11-17" },
    { number: 3, week: 10, title: "Three", date: "" },
  ];
  test("an explicit session wins", () => {
    expect(pickSession(sessions, TZ, new Date("2026-11-18T10:00:00Z"), 1)).toBe(1);
  });
  test("otherwise the latest session whose date has arrived", () => {
    expect(pickSession(sessions, TZ, new Date("2026-11-18T10:00:00Z"))).toBe(2);
    expect(pickSession(sessions, TZ, new Date("2026-11-11T10:00:00Z"))).toBe(1);
  });
  test("no dates yet, or an invalid number: undefined", () => {
    expect(pickSession([sessions[2]!], TZ, new Date())).toBeUndefined();
    expect(pickSession(sessions, TZ, new Date(), 9)).toBeUndefined();
    expect(pickSession(sessions, TZ, new Date(), 0)).toBeUndefined();
  });
});

describe("names and links", () => {
  test("driveFileName is readable and safe for Drive and Windows", () => {
    expect(driveFileName({ number: 2, title: "Async, and Where It Actually Runs" }, "2026-11-17", ".MP4")).toBe(
      "Session 2 - Async, and Where It Actually Runs - 2026-11-17.mp4",
    );
    expect(driveFileName({ number: 6, title: 'REST: "Design" / Errors?' }, "2026-12-01", ".mp4")).not.toMatch(/[\\/:*?"<>|]/);
  });
  test("Drive links", () => {
    expect(driveViewUrl("abc123")).toBe("https://drive.google.com/file/d/abc123/view");
    expect(driveFolderUrl("f1")).toBe("https://drive.google.com/drive/folders/f1");
  });
  test("formatBytes", () => {
    expect(formatBytes(500)).toBe("1 KB");
    expect(formatBytes(5 * 1024 ** 2)).toBe("5 MB");
    expect(formatBytes(1.5 * 1024 ** 3)).toBe("1.50 GB");
  });
});

describe("a Drive folder you made by hand", () => {
  const ID = "15FUIioCbkVxWOWDgOpBUKXxyx4DeJ_6k";

  test("is found in a pasted link, with or without extras", () => {
    expect(parseDriveFolderId(`https://drive.google.com/drive/u/0/folders/${ID}`)).toBe(ID);
    expect(parseDriveFolderId(`https://drive.google.com/drive/folders/${ID}?usp=sharing`)).toBe(ID);
    expect(parseDriveFolderId(`  https://drive.google.com/drive/folders/${ID}  `)).toBe(ID);
  });
  test("or given as a bare ID", () => {
    expect(parseDriveFolderId(ID)).toBe(ID);
  });
  test("anything else isn't a folder", () => {
    expect(parseDriveFolderId(undefined)).toBeUndefined();
    expect(parseDriveFolderId("")).toBeUndefined();
    expect(parseDriveFolderId("my folder")).toBeUndefined();
    expect(parseDriveFolderId("https://drive.google.com/file/d/abc123/view")).toBeUndefined(); // a file, not a folder
  });
  test("joinRemote handles a remote that is the root and one that names a folder", () => {
    expect(joinRemote("nodejs-workshops-drive:", "Session 2.mp4")).toBe("nodejs-workshops-drive:Session 2.mp4");
    expect(joinRemote("gdrive:Recordings", "Session 2.mp4")).toBe("gdrive:Recordings/Session 2.mp4");
    expect(joinRemote("gdrive:Recordings/", "x.mp4")).toBe("gdrive:Recordings/x.mp4");
  });
});

describe("embedWithRecording", () => {
  const kit = {
    title: "📘 Session 2 kit — X",
    description: "idea...",
    color: 0x5865f2,
    thumbnail: { url: "https://cdn/x.png", proxy_url: "p", width: 1 } as any,
    fields: [{ name: "Other", value: "keep me" }],
    type: "rich",
    url: "ignored",
  } as any;

  test("adds the recording field and keeps everything else", () => {
    const e = embedWithRecording(kit, "https://drive/v", 2);
    expect(e.title).toBe(kit.title);
    expect(e.description).toBe("idea...");
    expect(e.thumbnail).toEqual({ url: "https://cdn/x.png" }); // read-only keys dropped
    expect(e.fields!.map((f) => f.name)).toEqual(["Other", RECORDING_FIELD]);
    expect(e.fields![1]!.value).toContain("https://drive/v");
    expect("type" in e).toBe(false);
  });
  test("running again replaces the link instead of adding a second field", () => {
    const once = embedWithRecording(kit, "https://drive/old", 2);
    const twice = embedWithRecording(once, "https://drive/new", 2);
    expect(twice.fields!.filter((f) => f.name === RECORDING_FIELD)).toHaveLength(1);
    expect(twice.fields!.at(-1)!.value).toContain("https://drive/new");
  });
});

describe("publishRecording", () => {
  const BOT = "bot-1";
  type Msg = { id: string; author: { id: string }; embeds: any[] };

  /** A fake Discord REST API holding channels and messages, recording every write. */
  function fakeApi(opts: { channels?: { id: string; name: string; type: number }[]; messages?: Record<string, Msg[]> } = {}) {
    const channels = opts.channels ?? [
      { id: "c-s2", name: "📘┃session-2", type: 0 },
      { id: "c-ann", name: "📣┃announcements", type: 0 },
      { id: "c-forum", name: "📤┃homework", type: 15 },
    ];
    const messages = opts.messages ?? {};
    const writes: { method: string; route: string; body: any }[] = [];
    const api: any = {
      get: async (route: string) => {
        if (route.endsWith("/channels") && route.startsWith("/guilds/")) return channels;
        if (route === "/users/@me") return { id: BOT };
        const m = /^\/channels\/([^/]+)\/messages$/.exec(route);
        if (m) return messages[m[1]!] ?? [];
        throw new Error(`unexpected GET ${route}`);
      },
      post: async (route: string, o: any) => void writes.push({ method: "POST", route, body: o.body }),
      patch: async (route: string, o: any) => void writes.push({ method: "PATCH", route, body: o.body }),
    };
    return { api, writes };
  }
  const base = { guildId: "g", session: { number: 2, title: "Async" }, url: "https://drive/v", color: 1, channels: { announcements: "announcements" } };
  const kitMsg = (id = "kit-1"): Msg => ({
    id,
    author: { id: BOT },
    embeds: [{ title: "📘 Session 2 kit — Async", description: "idea", fields: [] }],
  });

  test("adds the link to Jessie's kit message and posts an announcement", async () => {
    const { api, writes } = fakeApi({ messages: { "c-s2": [kitMsg()] } });
    const r = await publishRecording(api, base);
    expect(r).toEqual({ sessionMessage: "kit-updated", announcement: "posted" });

    const patch = writes.find((w) => w.method === "PATCH")!;
    expect(patch.route).toBe("/channels/c-s2/messages/kit-1");
    expect(patch.body.embeds[0].fields.at(-1).name).toBe(RECORDING_FIELD);
    const post = writes.find((w) => w.method === "POST")!;
    expect(post.route).toBe("/channels/c-ann/messages");
    expect(post.body.embeds[0].title).toBe("🎥 Session 2 recording is up");
    expect(post.body.embeds[0].description).toContain("https://drive/v");
    expect(post.body.embeds[0].description).toContain("<#c-s2>");
    expect(post.body.allowed_mentions).toEqual({ parse: [] });
  });

  test("posts a fresh message in #session-N when the kit isn't there", async () => {
    const { api, writes } = fakeApi();
    expect((await publishRecording(api, base)).sessionMessage).toBe("posted");
    const post = writes.find((w) => w.route === "/channels/c-s2/messages")!;
    expect(post.method).toBe("POST");
    expect(post.body.embeds[0].title).toContain("Session 2 recording");
  });

  test("a kit posted by someone else is never edited", async () => {
    const forged: Msg = { ...kitMsg("not-ours"), author: { id: "someone-else" } };
    const { api, writes } = fakeApi({ messages: { "c-s2": [forged] } });
    await publishRecording(api, base);
    expect(writes.some((w) => w.route.endsWith("/not-ours"))).toBe(false);
  });

  test("running it twice updates the announcement instead of repeating it", async () => {
    const earlier: Msg = {
      id: "ann-1",
      author: { id: BOT },
      embeds: [{ title: "🎥 Session 2 recording is up" }],
    };
    const { api, writes } = fakeApi({ messages: { "c-s2": [kitMsg()], "c-ann": [earlier] } });
    const r = await publishRecording(api, { ...base, url: "https://drive/new" });
    expect(r.announcement).toBe("updated");
    expect(writes.find((w) => w.route === "/channels/c-ann/messages/ann-1")!.method).toBe("PATCH");
    expect(writes.filter((w) => w.method === "POST")).toHaveLength(0);
  });

  test("works when #announcements is missing", async () => {
    const { api } = fakeApi({ channels: [{ id: "c-s2", name: "session-2", type: 0 }] });
    expect((await publishRecording(api, base)).announcement).toBe("skipped");
  });

  test("a missing #session-N is a clear error, and nothing is written", async () => {
    const { api, writes } = fakeApi({ channels: [{ id: "c-ann", name: "announcements", type: 0 }] });
    await expect(publishRecording(api, base)).rejects.toThrow("#session-2 doesn't exist");
    expect(writes).toEqual([]);
  });

  test("a forum named like the session doesn't count as the text channel", async () => {
    const { api } = fakeApi({ channels: [{ id: "forum", name: "session-2", type: 15 }] });
    await expect(publishRecording(api, base)).rejects.toThrow("doesn't exist");
  });
});
