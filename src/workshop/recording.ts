import { existsSync, readdirSync, statSync } from "node:fs";
import { extname, join } from "node:path";
import { Routes, type REST } from "discord.js";
import type { SessionInfo } from "../core/config.ts";
import { normalizeName } from "../server/names.ts";
import { sessionByDate } from "./sessions.ts";

export const VIDEO_EXTENSIONS = [".mp4", ".mkv", ".mov", ".webm", ".m4v"];

export type Recording = { path: string; name: string; size: number; modified: Date };

/** The newest video files in a folder (your OBS output folder), newest first. */
export function listRecordings(dir: string, limit = 5): Recording[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => VIDEO_EXTENSIONS.includes(extname(f).toLowerCase()))
    .map((name) => {
      const path = join(dir, name);
      const s = statSync(path);
      return { path, name, size: s.size, modified: s.mtime };
    })
    .filter((r) => r.size > 0)
    .sort((a, b) => b.modified.getTime() - a.modified.getTime())
    .slice(0, limit);
}

/**
 * Which session a recording is for: the one you name, otherwise the latest session whose
 * date has arrived. Undefined when neither applies (no dates set yet).
 */
export function pickSession(
  sessions: SessionInfo[],
  timeZone: string,
  now: Date,
  explicit?: number,
): number | undefined {
  if (explicit !== undefined) return explicit >= 1 && explicit <= 8 ? explicit : undefined;
  return sessionByDate(sessions, timeZone, now);
}

/** "Session 2 - Async, and Where It Actually Runs - 2026-11-17.mp4", safe for Drive and Windows. */
export function driveFileName(session: { number: number; title: string }, date: string, ext: string): string {
  const clean = (s: string) => s.replace(/[\\/:*?"<>|]+/g, "-").replace(/\s+/g, " ").trim();
  return `${clean(`Session ${session.number} - ${session.title} - ${date}`)}${ext.toLowerCase()}`;
}

/**
 * A Drive folder from its link or bare ID:
 *   https://drive.google.com/drive/u/0/folders/15FUI...?usp=sharing  →  15FUI...
 * Undefined if it isn't one.
 */
export function parseDriveFolderId(input: string | undefined): string | undefined {
  const text = input?.trim();
  if (!text) return undefined;
  const fromUrl = /\/folders\/([A-Za-z0-9_-]{10,})/.exec(text)?.[1];
  if (fromUrl) return fromUrl;
  return /^[A-Za-z0-9_-]{20,}$/.test(text) ? text : undefined;
}

/** `gdrive:` + `file.mp4` → `gdrive:file.mp4`; `gdrive:folder` + `file.mp4` → `gdrive:folder/file.mp4`. */
export const joinRemote = (remote: string, name: string) =>
  remote.endsWith(":") || remote.endsWith("/") ? `${remote}${name}` : `${remote}/${name}`;

export const driveViewUrl = (id: string) => `https://drive.google.com/file/d/${id}/view`;
export const driveFolderUrl = (id: string) => `https://drive.google.com/drive/folders/${id}`;

export function formatBytes(n: number): string {
  if (n >= 1024 ** 3) return `${(n / 1024 ** 3).toFixed(2)} GB`;
  if (n >= 1024 ** 2) return `${(n / 1024 ** 2).toFixed(0)} MB`;
  return `${Math.max(1, Math.round(n / 1024))} KB`;
}

// ───────────────────────── Discord side ─────────────────────────

export const RECORDING_FIELD = "🎥 Recording";

/** The parts of an embed we keep and re-send (Discord's response has extra read-only keys). */
export type RawEmbed = {
  title?: string;
  description?: string;
  color?: number;
  thumbnail?: { url?: string };
  fields?: { name: string; value: string; inline?: boolean }[];
};

/** The same embed with a "🎥 Recording" field added, or its link replaced if it was already there. */
export function embedWithRecording(embed: RawEmbed, url: string, sessionNumber: number): RawEmbed {
  const field = {
    name: RECORDING_FIELD,
    value: `[Watch session ${sessionNumber}](${url})\n_It can take a few minutes after upload before the video plays._`,
    inline: false,
  };
  return {
    title: embed.title,
    description: embed.description,
    color: embed.color,
    thumbnail: embed.thumbnail?.url ? { url: embed.thumbnail.url } : undefined,
    fields: [...(embed.fields ?? []).filter((f) => f.name !== RECORDING_FIELD), field],
  };
}

type DiscordApi = Pick<REST, "get" | "post" | "patch">;
type ApiChannel = { id: string; name: string; type: number };
type ApiMessage = { id: string; author: { id: string }; embeds?: RawEmbed[] };

export type PublishResult = {
  sessionMessage: "kit-updated" | "posted";
  announcement: "posted" | "updated" | "skipped";
};

/**
 * Puts the recording link where students will look:
 *  - in #session-N, as a "🎥 Recording" field on Jessie's kit message (one message holds the
 *    idea, the homework and the recording), or as a new message if the kit isn't there;
 *  - in #announcements, once: running it again for the same session updates that message.
 * Uses Discord's REST API only, so it works from your PC without a gateway session.
 */
export async function publishRecording(
  api: DiscordApi,
  opts: {
    guildId: string;
    session: { number: number; title: string };
    url: string;
    color: number;
    channels: { announcements: string };
  },
): Promise<PublishResult> {
  const { session, url, color } = opts;
  const channels = (await api.get(Routes.guildChannels(opts.guildId))) as ApiChannel[];
  const text = (plain: string) =>
    channels.find((c) => c.type === 0 && normalizeName(c.name) === normalizeName(plain));
  const botId = ((await api.get(Routes.user())) as { id: string }).id; // "/users/@me"
  const recent = async (channelId: string, limit: number) =>
    (await api.get(Routes.channelMessages(channelId), { query: new URLSearchParams({ limit: String(limit) }) })) as ApiMessage[];

  const sessionChannel = text(`session-${session.number}`);
  if (!sessionChannel) throw new Error(`#session-${session.number} doesn't exist. Run \`bun run setup --apply\` first.`);

  // 1. #session-N
  const kit = (await recent(sessionChannel.id, 50)).find(
    (m) => m.author.id === botId && m.embeds?.[0]?.title?.startsWith(`📘 Session ${session.number} kit`),
  );
  let sessionMessage: PublishResult["sessionMessage"];
  if (kit?.embeds?.[0]) {
    await api.patch(Routes.channelMessage(sessionChannel.id, kit.id), {
      body: { embeds: [embedWithRecording(kit.embeds[0], url, session.number)], allowed_mentions: { parse: [] } },
    });
    sessionMessage = "kit-updated";
  } else {
    await api.post(Routes.channelMessages(sessionChannel.id), {
      body: {
        embeds: [
          {
            title: `🎥 Session ${session.number} recording — ${session.title}`,
            description: `[Watch the recording](${url})\n\n_It can take a few minutes after upload before the video plays._`,
            color,
          },
        ],
        allowed_mentions: { parse: [] },
      },
    });
    sessionMessage = "posted";
  }

  // 2. #announcements
  const announcements = text(opts.channels.announcements);
  if (!announcements) return { sessionMessage, announcement: "skipped" };
  const title = `🎥 Session ${session.number} recording is up`;
  const embed = {
    title,
    description: `**${session.title}**\n[Watch the recording](${url})\n\n_It can take a few minutes after upload before the video plays._\nThe one idea to remember and the homework are in <#${sessionChannel.id}>.`,
    color,
  };
  const existing = (await recent(announcements.id, 30)).find(
    (m) => m.author.id === botId && m.embeds?.[0]?.title === title,
  );
  if (existing) {
    await api.patch(Routes.channelMessage(announcements.id, existing.id), { body: { embeds: [embed], allowed_mentions: { parse: [] } } });
    return { sessionMessage, announcement: "updated" };
  }
  await api.post(Routes.channelMessages(announcements.id), { body: { embeds: [embed], allowed_mentions: { parse: [] } } });
  return { sessionMessage, announcement: "posted" };
}
