import { Database } from "bun:sqlite";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";

/**
 * Small SQLite file next to the bot. Everything here is rebuildable: roles in
 * Discord remain the source of truth for badges; this only holds counters and
 * "already did it" markers.
 */
export function openDb(path: string): Database {
  if (path !== ":memory:") mkdirSync(dirname(path), { recursive: true });
  const db = new Database(path, { strict: true });
  db.run("PRAGMA journal_mode = WAL");
  db.run("PRAGMA foreign_keys = ON");
  db.run(`CREATE TABLE IF NOT EXISTS ai_usage (
    user_id TEXT NOT NULL,
    day     TEXT NOT NULL,
    count   INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (user_id, day)
  )`);
  db.run(`CREATE TABLE IF NOT EXISTS reminders_sent (
    session INTEGER PRIMARY KEY,
    sent_at TEXT NOT NULL
  )`);
  db.run(`CREATE TABLE IF NOT EXISTS badge_awards (
    student_id TEXT NOT NULL,
    session    INTEGER NOT NULL,
    badge      TEXT NOT NULL,
    awarded_by TEXT NOT NULL,
    source     TEXT NOT NULL,
    message_id TEXT,
    at         TEXT NOT NULL,
    PRIMARY KEY (student_id, session)
  )`);
  return db;
}

export type Db = Database;
