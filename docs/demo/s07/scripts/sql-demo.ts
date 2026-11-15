import { pool } from "../src/db";

async function run(label: string, sql: string, params: unknown[] = []) {
  try {
    const res = await pool.query(sql, params);
    console.log(`${label}:`, res.rows.length ? res.rows : `${res.rowCount} row(s)`);
  } catch (err) {
    console.log(`${label}: REFUSED ->`, err instanceof Error ? err.message : err);
  }
}

await pool.query("TRUNCATE books, authors RESTART IDENTITY CASCADE");
await run("insert authors", "INSERT INTO authors (name) VALUES ('Frank Herbert'), ('Stanislaw Lem')");
await run("insert books", "INSERT INTO books (title, slug, author_id) VALUES ('Dune','dune',1), ('Dune Messiah','dune-messiah',1), ('Solaris','solaris',2)");
await run("JOIN", "SELECT b.title, a.name FROM books b JOIN authors a ON a.id = b.author_id ORDER BY b.title");
await run("every book by Frank Herbert", "SELECT b.title FROM books b JOIN authors a ON a.id = b.author_id WHERE a.name = $1", ["Frank Herbert"]);
await run("delete a parent with children", "DELETE FROM authors WHERE id = 1");
await run("empty title (CHECK)", "INSERT INTO books (title, slug, author_id) VALUES ('', 'empty', 1)");
await run("bad slug (CHECK)", "INSERT INTO books (title, slug, author_id) VALUES ('X', 'Bad Slug', 1)");
await run("duplicate slug (UNIQUE)", "INSERT INTO books (title, slug, author_id) VALUES ('Dune again', 'dune', 1)");
await run("book with no author (FK)", "INSERT INTO books (title, slug, author_id) VALUES ('Orphan', 'orphan', 99)");

// SQL injection, then the fix
const evil = "nope' OR '1'='1";
await run("injection: string concatenation", `SELECT title FROM books WHERE slug = '${evil}'`);
await run("injection: parameterized", "SELECT title FROM books WHERE slug = $1", [evil]);
await pool.end();
