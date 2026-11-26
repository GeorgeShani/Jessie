import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { projectRoot } from "../core/config.ts";

/** What a student needs after a session. Parsed from knowledge/curriculum/session-N.md. */
export type Kit = {
  session: number;
  week?: number;
  title: string;
  /** The one sentence to remember. */
  pinned?: string;
  homework?: string;
  /** "You're done when..." */
  acceptance?: string;
  /** Session 10 only: the demonstration format. */
  demo?: string;
};

/** First capture of `pattern`, trimmed, with a capital first letter ("print..." → "Print..."). */
const line = (markdown: string, pattern: RegExp) => {
  const text = pattern.exec(markdown)?.[1]?.trim();
  return text ? text.charAt(0).toUpperCase() + text.slice(1) : undefined;
};

/** Reads the student-facing parts of one curriculum file. */
export function parseKit(markdown: string): Kit {
  const head = /^# Session (\d+)(?: \(week (\d+)\))? — (.+)$/m.exec(markdown);
  return {
    session: Number(head?.[1] ?? 0),
    week: head?.[2] ? Number(head[2]) : undefined,
    title: head?.[3]?.trim() ?? "",
    pinned: line(markdown, /^\*\*Pinned idea:\*\*\s*(.+)$/m),
    homework: line(markdown, /^\*\*Homework[^*]*\*\*\s*(.+)$/m),
    acceptance: line(markdown, /^\*\*Acceptance:\*\*\s*(.+)$/m),
    demo: line(markdown, /^\*\*Demonstrations:\*\*\s*(.+)$/m),
  };
}

export function loadKit(session: number): Kit | undefined {
  const path = join(projectRoot, "knowledge", "curriculum", `session-${session}.md`);
  return existsSync(path) ? parseKit(readFileSync(path, "utf-8")) : undefined;
}

/** The Discord embed for a kit (title + description), without any Discord objects. */
export function kitEmbedData(kit: Kit, opts: { homeworkChannel?: string } = {}) {
  const where = opts.homeworkChannel ?? "#homework";
  const parts: string[] = [];

  if (kit.pinned) parts.push(`💡 **The one idea to remember**\n${kit.pinned}`);
  if (kit.homework) parts.push(`📤 **Homework**\n${kit.homework}`);
  if (kit.acceptance) parts.push(`✅ **You're done when**\n${kit.acceptance}`);
  if (kit.demo) parts.push(`🎤 **Demonstrations**\n${kit.demo}`);

  if (kit.homework)
    parts.push(
      `🗓️ Post it in ${where}, and start your message with **S${kit.session} —** so the right badge is awarded. Roughly an hour is plenty; if it takes much longer, ask for help instead.`,
    );

  return {
    title: `📘 Session ${kit.session} kit — ${kit.title}`,
    description: parts.join("\n\n"),
  };
}
