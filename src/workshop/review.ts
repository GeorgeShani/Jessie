import type { SessionInfo } from "../core/config.ts";
import { parseRepoUrl } from "../ai/github.ts";
import { parseSessionFromText, resolveSession } from "./sessions.ts";

/** One message by a student in their own #homework post. */
export type Submission = {
  id: string;
  authorId: string;
  content: string;
  createdAt: Date;
  url: string;
};

export type Pending = {
  /** null when the message doesn't say which session and no dates are set. */
  session: number | null;
  authorId: string;
  messageId: string;
  url: string;
  createdAt: Date;
};

/**
 * A submission is a message that says which session it is for ("S2 — ...") or carries a
 * GitHub link. Everything else in a post ("thanks!", a question) is just conversation,
 * and must never show up as work waiting for review.
 */
export function isSubmission(content: string): boolean {
  return parseSessionFromText(content) !== undefined || parseRepoUrl(content) !== undefined;
}

/**
 * Submissions that have not been approved yet. `awarded` holds `"authorId:session"` for
 * every badge already given. Each student appears once per session, with their latest
 * message, so a resubmission replaces the earlier one.
 */
export function pendingSubmissions(
  subs: Submission[],
  awarded: ReadonlySet<string>,
  sessions: SessionInfo[],
  timeZone: string,
): Pending[] {
  const latest = new Map<string, Pending>();
  for (const s of subs) {
    if (!isSubmission(s.content)) continue;
    const session = resolveSession(s.content, s.createdAt, sessions, timeZone) ?? null;
    if (session !== null && awarded.has(`${s.authorId}:${session}`)) continue;

    const key = `${s.authorId}:${session ?? "?"}`;
    const prev = latest.get(key);
    if (!prev || s.createdAt > prev.createdAt)
      latest.set(key, {
        session,
        authorId: s.authorId,
        messageId: s.id,
        url: s.url,
        createdAt: s.createdAt,
      });
  }
  return [...latest.values()].sort(
    (a, b) =>
      (a.session ?? 99) - (b.session ?? 99) || a.createdAt.getTime() - b.createdAt.getTime(),
  );
}

/** The ephemeral list the Instructor sees, grouped by session, oldest first. */
export function formatPending(pending: Pending[]): string {
  if (pending.length === 0) return "";
  const groups = new Map<number | null, Pending[]>();
  for (const p of pending) groups.set(p.session, [...(groups.get(p.session) ?? []), p]);

  const blocks = [...groups.entries()].map(([session, items]) => {
    const heading =
      session === null
        ? `**Session unclear** — no "S2"-style tag and no session dates set (use \`/badge\`)`
        : `**S${session}**`;
    const rows = items.map(
      (p) =>
        `• <@${p.authorId}> · [message](${p.url}) · <t:${Math.floor(p.createdAt.getTime() / 1000)}:R>`,
    );
    return `${heading}\n${rows.join("\n")}`;
  });
  return blocks.join("\n\n");
}
