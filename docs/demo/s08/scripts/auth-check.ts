import { pool } from "../src/db";

const base = "http://localhost:3000";
async function call(method: string, path: string, body?: unknown, token?: string) {
  const res = await fetch(base + path, {
    method,
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text();
  let json: any;
  try { json = JSON.parse(text); } catch { json = text.slice(0, 60); }
  return { status: res.status, json };
}
const show = (label: string, r: { status: number; json: unknown }) => console.log(label.padEnd(34), r.status, JSON.stringify(r.json).slice(0, 90));

const a = { email: "nino@example.com", password: "correct horse battery" };
const b = { email: "luka@example.com", password: "another long password" };

show("register A", await call("POST", "/auth/register", a));
show("register A again (409)", await call("POST", "/auth/register", a));
show("register bad input (400)", await call("POST", "/auth/register", { email: "nope", password: "short" }));
show("register B", await call("POST", "/auth/register", b));

const rows = (await pool.query("SELECT email, password_hash FROM users ORDER BY id")).rows;
console.log("stored hashes start with:", rows.map((r) => r.password_hash.slice(0, 9)).join(", "));
const same = await call("POST", "/auth/register", { email: "same@example.com", password: a.password });
const hashes = (await pool.query("SELECT password_hash FROM users WHERE email IN ($1, $2)", [a.email, "same@example.com"])).rows;
console.log("same password, different hashes:", hashes[0].password_hash !== hashes[1].password_hash, same.status);

show("login wrong password (401)", await call("POST", "/auth/login", { email: a.email, password: "wrong wrong wrong" }));
show("login unknown email (401)", await call("POST", "/auth/login", { email: "ghost@example.com", password: "wrong wrong wrong" }));
const tokenA = (await call("POST", "/auth/login", a)).json.token as string;
const tokenB = (await call("POST", "/auth/login", b)).json.token as string;
console.log("token A:", tokenA.slice(0, 30) + "...");
console.log("payload of A, read with no secret:", Buffer.from(tokenA.split(".")[1]!, "base64url").toString());

show("GET /books, no token (401)", await call("GET", "/books"));
const created = await call("POST", "/books", { title: "Dune", author: "Frank Herbert", slug: "dune" }, tokenA);
show("A creates a book (201)", created);
show("A lists books", await call("GET", "/books", undefined, tokenA));

const [h, p, s] = tokenA.split(".");
const forged = JSON.parse(Buffer.from(p!, "base64url").toString());
forged.sub = "2";
const tampered = `${h}.${Buffer.from(JSON.stringify(forged)).toString("base64url")}.${s}`;
show("tampered token (401)", await call("GET", "/books", undefined, tampered));
const noneHeader = Buffer.from(JSON.stringify({ alg: "none", typ: "JWT" })).toString("base64url");
show("alg none token (401)", await call("GET", "/books", undefined, `${noneHeader}.${p}.`));

const id = created.json.id;
show("A reads own book", await call("GET", `/books/${id}`, undefined, tokenA));
show("B reads A's book (404)", await call("GET", `/books/${id}`, undefined, tokenB));
show("B lists books (empty)", await call("GET", "/books", undefined, tokenB));

let last = 0;
for (let i = 1; i <= 12; i++) last = (await call("POST", "/auth/login", { email: a.email, password: "wrong wrong wrong" })).status;
console.log("login attempt 12 gives:", last, "(429 = rate limited)");
await pool.end();
