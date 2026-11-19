import pg from "pg";

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

const { rows: now } = await pool.query("SELECT now() AS time");
console.log("the database says it is:", now[0].time);

const { rows } = await pool.query(
  "INSERT INTO authors (name) VALUES ($1) RETURNING id, name",
  ["Octavia Butler"],
);
console.log("created:", rows[0]);

await pool.end();
