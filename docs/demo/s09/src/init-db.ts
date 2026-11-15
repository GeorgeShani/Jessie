import { readFile } from "node:fs/promises";
import path from "node:path";
import { pool } from "./db";

const sql = await readFile(path.join(import.meta.dirname, "..", "schema.sql"), "utf-8");
await pool.query(sql);
console.log("schema applied");
await pool.end();
