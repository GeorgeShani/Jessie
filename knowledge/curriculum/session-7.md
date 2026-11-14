# Session 7 — PostgreSQL and Real Persistence

**Pinned idea:** The ORM will faithfully execute your bad schema.

**Objective:** model a small domain in tables with sensible constraints, write the SQL, and connect it safely from Node.

**Concepts**
- Why a database: a JSON file rewrites everything on each save and loses writes when requests overlap.
- Tables, rows, columns and the types worth knowing. Primary and foreign keys. Constraints: `NOT NULL`, `UNIQUE`, `CHECK`.
- One-to-many and many-to-many (a junction table).
- `SELECT`, `WHERE`, `ORDER BY`, `LIMIT`, `INSERT ... RETURNING`, `UPDATE`, `DELETE` and one `JOIN`. Indexes and transactions, briefly.
- The `pg` package and a connection pool. `pool.query<Item>(...)` types the rows, but it is a statement about the database, not a check of it.
- Parameterized queries (`$1`, `$2`) and SQL injection. Raw SQL is used on purpose, with no ORM.

**Live build:** a schema designed on a shared screen; tables, inserts and a `JOIN`; a foreign key refusing to delete a parent row; twenty simultaneous `POST` requests against the JSON-file version, counting what was stored; `store.ts` replaced by real queries (only the store passed to `createApp` changes, the routes do not; the `Store` interface makes the swap safe, and `npm run typecheck` says so if a method is missing; `pg` and `@types/pg` with `-D`) and the same twenty requests run again; SQL injection, then the parameterized fix; a transaction that rolls back.

**Classwork:** write a `JOIN` by hand that answers a real question about the data on screen, and trigger a constraint on purpose.

**Homework — real tables:** design your schema (two tables with proper keys and at least one constraint), commit it as a `.sql` file, and replace the JSON-file store with real queries, parameterized everywhere, with the connection string read from `DATABASE_URL` (and an entry for it in `.env.example`). Retire the JSON store and its check script together. (about 1 hour)
**Acceptance:** the schema file runs on an empty database, the twenty-request script stores all twenty, there is no string-concatenated SQL anywhere, `DATABASE_URL` comes from the environment, and `npm run typecheck` still passes.

**Common mistakes**
- A new database connection per request: use the pool.
- String-concatenated SQL: an injection hole. Parameterize everything.
- Timestamps stored as text or without a time zone: use `timestamptz`.
- Skipping foreign keys "for flexibility" — that is how orphaned rows happen.
- Many-to-many as a comma-separated column: use a junction table.
- Forgetting to release the client after a transaction: release it in a `finally` block.
- Treating `pool.query<Item>` as proof: the generic tells the compiler what to expect, the database does not know about it, so a column renamed in `schema.sql` still compiles.
- A password or connection string in the code: read it from `process.env.DATABASE_URL`.

**Optional reading:** the PostgreSQL tutorial and the node-postgres documentation (nodejs.org/learn has no database pages).
