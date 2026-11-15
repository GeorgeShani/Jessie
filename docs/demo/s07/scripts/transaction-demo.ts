import { pool } from "../src/db";
import { createPgStore } from "../src/pg-store";

const store = createPgStore(pool);
const authors = async () => (await pool.query("SELECT name FROM authors ORDER BY name")).rows.map((r) => r.name);

console.log("authors before:", await authors());
try {
  // 'dune' is already taken, so the book insert fails AFTER the new author was inserted.
  await store.create({ title: "Another Dune", slug: "dune", author: "Brand New Author" });
} catch (err) {
  console.log("create failed:", err instanceof Error ? err.message : err);
}
console.log("authors after: ", await authors(), "(Brand New Author is gone: the transaction rolled back)");
await pool.end();
