import type { SessionInfo } from "../core/config.ts";

/** Calendar date (YYYY-MM-DD) of `at` in the given IANA timezone. */
export function localDate(at: Date, timeZone: string): string {
  // en-CA formats as YYYY-MM-DD.
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(at);
}

/** Hour (0–23) of `at` in the given timezone. */
export function localHour(at: Date, timeZone: string): number {
  const hour = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    hour: "2-digit",
    hourCycle: "h23",
  }).format(at);
  return Number(hour);
}

/** Minutes since local midnight of `at` in the given timezone. */
export function localMinutes(at: Date, timeZone: string): number {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(at);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0);
  return get("hour") * 60 + get("minute");
}

/** "18:00" → 1080. */
const toMinutes = (hhmm: string) => {
  const [h = "0", m = "0"] = hhmm.split(":");
  return Number(h) * 60 + Number(m);
};

/** Adds whole days to a YYYY-MM-DD string. */
export function addDays(ymd: string, days: number): string {
  const d = new Date(`${ymd}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/**
 * Finds an explicit session reference in a homework message: "session 3",
 * "Session-3", "S3", "შეხვედრა 3". The earliest reference wins.
 */
export function parseSessionFromText(text: string): number | undefined {
  const patterns = [
    /\bsession[\s\-_#:]*(10|[1-9])(?!\d)/i,
    /(?<![A-Za-z0-9])s(10|[1-9])(?![A-Za-z0-9])/i,
    /შეხვედრა[\s\-_#:]*(10|[1-9])(?!\d)/,
  ];
  let best: { index: number; session: number } | undefined;
  for (const pattern of patterns) {
    const m = pattern.exec(text);
    if (m?.index !== undefined && (!best || m.index < best.index)) {
      best = { index: m.index, session: Number(m[1]) };
    }
  }
  return best?.session;
}

/**
 * The session a message falls into by date: the latest session whose date is on
 * or before the message's local date. Undefined while no dates are filled in or
 * before the first session.
 */
export function sessionByDate(
  sessions: SessionInfo[],
  timeZone: string,
  at: Date,
): number | undefined {
  const today = localDate(at, timeZone);
  let latest: SessionInfo | undefined;
  for (const s of sessions) {
    if (!s.date || s.date > today) continue;
    if (!latest || s.date > latest.date) latest = s;
  }
  return latest?.number;
}

/** Explicit mention in the text wins; otherwise fall back to the date window. */
export function resolveSession(
  text: string,
  sent: Date,
  sessions: SessionInfo[],
  timeZone: string,
): number | undefined {
  return parseSessionFromText(text) ?? sessionByDate(sessions, timeZone, sent);
}

/**
 * The session whose kit (pinned idea + homework + acceptance) should be posted now.
 * It posts on the session's own date, `delayMinutes` after its start `time` (or at
 * `defaultHour` when no time is set). A session from yesterday that never got its kit
 * (Jessie was down) is posted as soon as she's back; anything older is left alone so
 * back-filling dates can't flood the channels with old kits.
 */
export function dueKit(opts: {
  now: Date;
  sessions: SessionInfo[];
  timeZone: string;
  defaultHour: number;
  delayMinutes: number;
  alreadySent: ReadonlySet<number>;
}): SessionInfo | undefined {
  const { now, sessions, timeZone, defaultHour, delayMinutes, alreadySent } = opts;
  const today = localDate(now, timeZone);
  const yesterday = addDays(today, -1);
  const minutes = localMinutes(now, timeZone);

  return [...sessions]
    .filter((s) => s.date && !alreadySent.has(s.number))
    .sort((a, b) => a.date.localeCompare(b.date))
    .find((s) => {
      if (s.date === yesterday) return true;
      if (s.date !== today) return false;
      const threshold = s.time ? toMinutes(s.time) + delayMinutes : defaultHour * 60;
      return minutes >= threshold;
    });
}

export type ReminderKind = "day-before" | "four-hours-before";

/** Finds an unsent reminder whose window is open, allowing catch-up after a restart. */
export function dueReminder(opts: {
  now: Date;
  sessions: SessionInfo[];
  timeZone: string;
  hour: number;
  wasSent: (session: number, kind: ReminderKind) => boolean;
}): { session: SessionInfo; kind: ReminderKind } | undefined {
  const { now, sessions, timeZone, hour, wasSent } = opts;
  const today = localDate(now, timeZone);
  const tomorrow = addDays(today, 1);
  const minutes = localMinutes(now, timeZone);
  const cutoff = new Date(now.getTime() + 4 * 60 * 60 * 1000);
  const cutoffDate = localDate(cutoff, timeZone);
  const cutoffMinutes = localMinutes(cutoff, timeZone);

  for (const session of sessions) {
    if (session.date !== today && session.date !== tomorrow) continue;
    const start = session.time ? toMinutes(session.time) : undefined;
    if (session.date === today && (start === undefined || minutes >= start)) continue;

    const startsWithinFourHours = start !== undefined &&
      (session.date < cutoffDate || (session.date === cutoffDate && start <= cutoffMinutes));
    let kind: ReminderKind;
    if (startsWithinFourHours) {
      kind = "four-hours-before";
    } else if (session.date === tomorrow && minutes >= hour * 60) {
      kind = "day-before";
    } else {
      continue;
    }

    if (!wasSent(session.number, kind)) return { session, kind };
  }
}
