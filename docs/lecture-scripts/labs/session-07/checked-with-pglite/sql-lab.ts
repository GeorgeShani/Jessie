import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";

const db = new PGlite();
await db.exec(readFileSync("schema.sql", "utf8"));

async function show(label: string, sql: string, params: unknown[] = []) {
  console.log(`\n-- ${label}\n${sql.trim()}`);
  try {
    const { rows } = await db.query(sql, params);
    if (rows.length) console.table(rows);
    else console.log("(no rows)");
  } catch (err) {
    console.log("ERROR:", (err as Error).message);
  }
}

await show("insert authors", "INSERT INTO authors (name) VALUES ('Frank Herbert'), ('Ursula Le Guin') RETURNING *");
await show("insert a book, ask for the new row back", "INSERT INTO books (title, pages, author_id) VALUES ($1, $2, $3) RETURNING *", ["Dune", 412, 1]);
await db.query("INSERT INTO books (title, pages, author_id) VALUES ('Dune Messiah', 256, 1), ('The Dispossessed', 387, 2)");
await show("JOIN", "SELECT b.id, b.title, a.name AS author FROM books b JOIN authors a ON a.id = b.author_id ORDER BY b.id");
await show("GROUP BY", "SELECT a.name, count(*) AS books FROM books b JOIN authors a ON a.id = b.author_id GROUP BY a.name");
await show("the key refuses: author 99 does not exist", "INSERT INTO books (title, pages, author_id) VALUES ('Ghost', 10, 99)");
await show("CHECK refuses: negative pages", "INSERT INTO books (title, pages, author_id) VALUES ('Bad', -5, 1)");
await show("UNIQUE refuses: same author twice", "INSERT INTO authors (name) VALUES ('Frank Herbert')");
await show("NOT NULL refuses: no title", "INSERT INTO books (pages, author_id) VALUES (10, 1)");
await show("delete an author that still has books", "DELETE FROM authors WHERE id = 1");
