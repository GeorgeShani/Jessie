import type { Db } from "../core/db.ts";

export type Usage = { inputTokens: number; outputTokens: number; cachedTokens: number };
export type Prices = { inputPerM: number; outputPerM: number };

export function recordUsage(
  db: Db,
  row: { userId: string; mode: string; day: string; usage: Usage },
) {
  db.query(
    `INSERT INTO ai_requests (at, day, user_id, mode, input_tokens, output_tokens, cached_tokens)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
  ).run(
    new Date().toISOString(),
    row.day,
    row.userId,
    row.mode,
    row.usage.inputTokens,
    row.usage.outputTokens,
    row.usage.cachedTokens,
  );
}

type Totals = { requests: number; inputTokens: number; outputTokens: number; cachedTokens: number };

export type UsageReport = {
  today: Totals;
  /** Newest first, only days that had requests. */
  days: (Totals & { day: string })[];
  byMode: (Totals & { mode: string })[];
  /** Today only, most requests first. */
  byUser: (Totals & { userId: string })[];
  total: Totals;
};

const SUM = `COUNT(*) AS requests, COALESCE(SUM(input_tokens),0) AS inputTokens,
  COALESCE(SUM(output_tokens),0) AS outputTokens, COALESCE(SUM(cached_tokens),0) AS cachedTokens`;

/** Usage for the last `days` calendar days up to and including `today` (YYYY-MM-DD, local). */
export function usageReport(db: Db, today: string, days = 7): UsageReport {
  // Days are compared as strings, which sorts correctly for YYYY-MM-DD.
  const from = new Date(`${today}T00:00:00Z`);
  from.setUTCDate(from.getUTCDate() - (days - 1));
  const since = from.toISOString().slice(0, 10);

  const one = (sql: string, ...args: string[]) => db.query<Totals, string[]>(sql).get(...args)!;
  const many = <T>(sql: string, ...args: string[]) => db.query<T, string[]>(sql).all(...args);

  return {
    today: one(`SELECT ${SUM} FROM ai_requests WHERE day = ?`, today),
    total: one(`SELECT ${SUM} FROM ai_requests WHERE day >= ? AND day <= ?`, since, today),
    days: many<Totals & { day: string }>(
      `SELECT day, ${SUM} FROM ai_requests WHERE day >= ? AND day <= ? GROUP BY day ORDER BY day DESC`,
      since,
      today,
    ),
    byMode: many<Totals & { mode: string }>(
      `SELECT mode, ${SUM} FROM ai_requests WHERE day >= ? AND day <= ? GROUP BY mode ORDER BY requests DESC`,
      since,
      today,
    ),
    byUser: many<Totals & { userId: string }>(
      `SELECT user_id AS userId, ${SUM} FROM ai_requests WHERE day = ? GROUP BY user_id ORDER BY requests DESC`,
      today,
    ),
  };
}

/**
 * A rough upper bound: every input token (cached ones included) is billed at the full
 * input price. Real bills are lower when the prompt prefix is cached.
 */
export function estimateCost(t: Totals, prices: Prices | undefined): number | undefined {
  if (!prices) return undefined;
  return (t.inputTokens * prices.inputPerM + t.outputTokens * prices.outputPerM) / 1_000_000;
}

const k = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(n >= 10_000 ? 0 : 1)}k` : String(n));
const tokens = (t: Totals) =>
  `${k(t.inputTokens)} in${t.cachedTokens ? ` (${k(t.cachedTokens)} cached)` : ""} / ${k(t.outputTokens)} out`;
const money = (usd: number | undefined) => (usd === undefined ? "" : ` · ≈ $${usd.toFixed(usd < 1 ? 3 : 2)} (upper bound)`);

/** The text of `/usage`. Ephemeral and Instructor-only: it names students and counts their requests. */
export function formatUsage(
  report: UsageReport,
  opts: { today: string; days: number; dailyLimit: number; prices?: Prices },
): string {
  if (report.total.requests === 0)
    return `📊 **AI usage** — nothing recorded in the last ${opts.days} day(s) yet.`;

  const lines: string[] = [];
  lines.push(
    `📊 **AI usage — today (${opts.today})**\n${report.today.requests} request(s) · ${tokens(report.today)}${money(estimateCost(report.today, opts.prices))}`,
  );

  if (opts.days > 1)
    lines.push(
      `**Last ${opts.days} days:** ${report.total.requests} request(s) · ${tokens(report.total)}${money(estimateCost(report.total, opts.prices))}\n` +
        report.days
          .map((d) => `${d.day} · ${d.requests} req · ${k(d.inputTokens + d.outputTokens)} tokens`)
          .join("\n"),
    );

  if (report.byMode.length)
    lines.push(
      `**By feature:** ${report.byMode.map((m) => `${m.mode} ${m.requests}`).join(" · ")}`,
    );

  if (report.byUser.length)
    lines.push(
      `**Today, by person** (student cap ${opts.dailyLimit}/day):\n` +
        report.byUser
          .map((u) => `<@${u.userId}> · ${u.requests} req · ${k(u.inputTokens + u.outputTokens)} tokens`)
          .join("\n"),
    );

  lines.push(
    opts.prices
      ? "_Cost uses the prices in your `.env` and counts all input at full price._"
      : "_Set `AI_PRICE_INPUT_PER_M` and `AI_PRICE_OUTPUT_PER_M` in `.env` (USD per 1M tokens) to see a cost estimate. OpenAI's usage page is the source of truth._",
  );
  return lines.join("\n\n");
}
