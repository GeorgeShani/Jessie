import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import type pg from "pg";

const folder = path.join(import.meta.dirname, "..", "..", "migrations");

// Runs every .sql file in migrations/ that has not run yet, in name order.
// Returns the names of the files it ran.
export async function migrate(pool: pg.Pool): Promise<string[]> {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      name       text PRIMARY KEY,
      applied_at timestamptz NOT NULL DEFAULT now()
    )`);

  const { rows } = await pool.query<{ name: string }>(
    "SELECT name FROM schema_migrations",
  );
  const done = new Set(rows.map((row) => row.name));

  const files = (await readdir(folder))
    .filter((file) => file.endsWith(".sql"))
    .sort();
  const ran: string[] = [];

  for (const file of files) {
    if (done.has(file)) continue;
    const sql = await readFile(path.join(folder, file), "utf8");

    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      await client.query(sql);
      await client.query("INSERT INTO schema_migrations (name) VALUES ($1)", [
        file,
      ]);
      await client.query("COMMIT");
      ran.push(file);
    } catch (err) {
      await client.query("ROLLBACK"); // the whole file, or nothing
      throw new Error(`migration ${file} failed`, { cause: err });
    } finally {
      client.release();
    }
  }
  return ran;
}
