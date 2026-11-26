// Run with: npx tsx --env-file=.env scripts/injection.ts
import { createPool } from "../src/db/pool.js";

const pool = createPool();
const slug = "nope' OR '1'='1"; // what an attacker types instead of a slug

// WRONG: the input becomes part of the SQL text
const glued = await pool.query(
  `SELECT id, title FROM books WHERE slug = '${slug}'`,
);
console.log("glued into the SQL:", glued.rows);

// RIGHT: the SQL and the value travel separately
const safe = await pool.query("SELECT id, title FROM books WHERE slug = $1", [
  slug,
]);
console.log("sent as a parameter:", safe.rows);

await pool.end();
