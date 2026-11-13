// Session data for the decks and the site, read from the same config/server-config.json the Discord bot uses.
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
export const repo = resolve(root, "..");

export function config() {
  return JSON.parse(readFileSync(join(repo, "config", "server-config.json"), "utf-8"));
}

/** "Tue 17 Nov · 20:00" (or just the day when the session has no time yet). Empty without a date. */
export function whenText(session) {
  if (!session.date) return "";
  const day = new Date(`${session.date}T00:00:00Z`)
    .toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" })
    .replace(",", "");
  return session.time ? `${day} · ${session.time}` : day;
}

/** The student-safe curriculum extract for a session: its pinned idea and objective. */
export function curriculum(n) {
  const file = join(repo, "knowledge", "curriculum", `session-${n}.md`);
  if (!existsSync(file)) return {};
  const text = readFileSync(file, "utf-8");
  const grab = (label) => text.match(new RegExp(`\\*\\*${label}:\\*\\*\\s*(.+)`))?.[1]?.trim();
  return { pinned: grab("Pinned idea"), objective: grab("Objective") };
}

// ───────── wall-clock time in a time zone → an exact instant ─────────

function offsetMs(utcMs, timeZone) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(new Date(utcMs));
  const get = (type) => Number(parts.find((p) => p.type === type).value);
  return Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"), get("second")) - utcMs;
}

/** The UTC instant at which it is `date` `time` on the clocks of `timeZone` (works across daylight-saving changes). */
export function zonedToUtc(date, time, timeZone) {
  const [y, m, d] = date.split("-").map(Number);
  const [hh, mm] = (time ?? "00:00").split(":").map(Number);
  const guess = Date.UTC(y, m - 1, d, hh, mm);
  const first = guess - offsetMs(guess, timeZone);
  return guess - offsetMs(first, timeZone);
}

/**
 * What the site needs to know about each session. `opensAt` is when its deck unlocks:
 * the start time minus `leadMinutes` (0 by default). A session without a date has `opensAt: null` and stays locked.
 * Without a start time, a session opens at midnight on its day.
 */
export function siteSessions({ leadMinutes = 0 } = {}) {
  const cfg = config();
  return cfg.sessions.map((s) => {
    const startsAt = s.date ? zonedToUtc(s.date, s.time, cfg.timezone) : null;
    return {
      n: s.number,
      title: s.title,
      when: whenText(s),
      startsAt: startsAt === null ? null : new Date(startsAt).toISOString(),
      opensAt: startsAt === null ? null : new Date(startsAt - leadMinutes * 60_000).toISOString(),
    };
  });
}
