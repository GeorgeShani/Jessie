import pg from "pg";

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

await pool.query(`
  DROP TABLE IF EXISTS users;
  CREATE TABLE users (id SERIAL PRIMARY KEY, name TEXT, secret TEXT);
  INSERT INTO users (name, secret) VALUES ('alice', 'alice-secret'), ('bob', 'bob-secret');
`);

const evil = "x' OR '1'='1";

const unsafeSql = `SELECT name FROM users WHERE name = '${evil}'`;
console.log("UNSAFE query text :", unsafeSql);
console.log("UNSAFE result     :", (await pool.query(unsafeSql)).rows);

console.log();
console.log("SAFE query text   : SELECT name FROM users WHERE name = $1");
console.log("SAFE parameter    :", JSON.stringify(evil));
console.log("SAFE result       :", (await pool.query("SELECT name FROM users WHERE name = $1", [evil])).rows);

await pool.end();
