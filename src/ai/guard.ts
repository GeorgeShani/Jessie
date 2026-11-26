import type { Db } from "../core/db.ts";

export type GuardResult =
  | { ok: true; remaining: number }
  | { ok: false; reason: "cooldown"; retryInSeconds: number }
  | { ok: false; reason: "daily"; limit: number };

/**
 * Keeps one student from burning the OpenAI budget: a short cooldown between
 * requests plus a daily cap. The Instructor is exempt. `day` is the caller's
 * local calendar date (YYYY-MM-DD) so the cap resets at midnight in Tbilisi.
 */
export class AiGuard {
  private lastRequest = new Map<string, number>();

  constructor(
    private db: Db,
    private opts: { dailyLimit: number; cooldownSeconds: number },
  ) {}

  /** Checks the limits and, if allowed, counts this request. */
  check(
    userId: string,
    opts: { exempt: boolean; day: string; nowMs?: number },
  ): GuardResult {
    if (opts.exempt) return { ok: true, remaining: Infinity };
    const now = opts.nowMs ?? Date.now();

    const last = this.lastRequest.get(userId);
    const waitMs = last === undefined ? 0 : last + this.opts.cooldownSeconds * 1000 - now;
    if (waitMs > 0)
      return { ok: false, reason: "cooldown", retryInSeconds: Math.ceil(waitMs / 1000) };

    const row = this.db
      .query<{ count: number }, [string, string]>(
        "SELECT count FROM ai_usage WHERE user_id = ? AND day = ?",
      )
      .get(userId, opts.day);
    const used = row?.count ?? 0;
    if (used >= this.opts.dailyLimit)
      return { ok: false, reason: "daily", limit: this.opts.dailyLimit };

    this.db
      .query(
        `INSERT INTO ai_usage (user_id, day, count) VALUES (?, ?, 1)
         ON CONFLICT (user_id, day) DO UPDATE SET count = count + 1`,
      )
      .run(userId, opts.day);
    this.lastRequest.set(userId, now);
    return { ok: true, remaining: this.opts.dailyLimit - used - 1 };
  }
}
