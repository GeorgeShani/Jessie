# Session 7 (week 14) — PostgreSQL and Real Persistence

**Pinned idea:** The ORM will faithfully execute your bad schema.

**Why raw SQL, no ORM:** with eight hours, teaching Prisma would teach a tool instead of a concept. Parameterized SQL with `pg` is about the same amount of code at this size and shows what is actually happening. ORMs (Prisma, Drizzle) are a "where to go next" topic — easier to evaluate once you know what they hide.

**Objective:** model a small domain in tables, write the SQL, and connect it safely from Node.

**Concepts**
- Why a database: persistence across restarts, concurrent access, querying at scale, integrity constraints. (Restart the in-memory server and lose everything — that is the motivation.)
- Types worth knowing: `text`, `integer`, `timestamptz` (always with timezone), `uuid`.
- Keys: primary keys, foreign keys, and what referential integrity prevents.
- One-to-many: the foreign key lives on the "many" side. Many-to-many: a junction table — there is no other way.
- SQL essentials: `SELECT`, `WHERE`, `ORDER BY`, `LIMIT`, `INSERT`, `UPDATE`, `DELETE`, and one `JOIN`.
- Connecting from Node: the `pg` package and a connection **pool**, not a connection per request.
- Parameterized queries (`$1`, `$2`, …) prevent SQL injection; string concatenation causes it.

**Live build:** design the schema together (arguing about it is the lesson); create tables, insert, run a `JOIN`; delete a parent row that has children and watch the foreign key refuse (a feature); replace the in-memory array with real queries and restart — the data survives; demonstrate SQL injection, then the parameterized fix.

**Classwork:** write and run one more `JOIN` that answers a real question about the data (for example, every book by one author) — it must return rows that answer the question, not just a syntactically valid `SELECT *`.

**Homework:** design a schema of two or three tables with proper keys; commit it as a `.sql` file; replace in-memory storage with parameterized queries.
**Acceptance:** schema file runs on an empty database; data survives a restart; no string-concatenated SQL anywhere.

**Common mistakes**
- A new connection per request, exhausting the pool.
- String-concatenated queries (injection hole).
- Timestamps as strings or without a timezone.
- Skipping foreign keys "for flexibility" — that's how orphaned rows happen.
- Many-to-many as a comma-separated column.
