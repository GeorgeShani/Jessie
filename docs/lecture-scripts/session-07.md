# Session 7 script: PostgreSQL and Real Persistence

**Tuesday 8 December, 20:00 · up to 90 minutes · the deck: `presentations/sessions/07-postgresql-and-real-persistence`**

**Pinned sentence:** *The ORM will faithfully execute your bad schema.*

> **The payoff of the whole structure.** In session 5 you passed the store into `createApp`. Today you swap the store, and no route changes. Let the "twenty requests" moment land. It is the point of the session.

---

## How to read this script

| You see | It means |
|---|---|
| *Text in italics* | **Say this out loud**, word for word. Everything else is an instruction to you. |
| **SLIDE 5** | Go to that slide (number in the bottom right). |
| **CLICK** | Press the right arrow once. A code slide may also step through highlighted lines with each click. |
| **VS CODE** | Switch to VS Code and do the thing described. |
| **TYPE** | Type this code. Do not paste it. |
| **RUN** | Run this command in the terminal. |
| **YOU SEE** | What should appear. |
| **ASK** | Ask the room, then count to five in your head. |

**Rules for nerves.** Short sentences, one breath each. You may read everything.

---

## Before the session (15 minutes before)

- [ ] Deck: `cd presentations`, `node scripts/run.mjs dev 7`, press **F**.
- [ ] PostgreSQL running. An **empty database** called `books` (`createdb books`, or your host's web page).
- [ ] A `.env` in your project: `DATABASE_URL=postgres://user:password@localhost:5432/books`
- [ ] Your session 6 project open, **file-backed** (you need it for the "break the file" demo).
- [ ] `psql` (or any SQL client) open in a second window, connected to `books`.
- [ ] A shared drawing tool or blank file ready to sketch the schema live.
- [ ] A finished copy: `docs/demo/s07` (it includes `scripts/twenty.ts`, `sql-demo.ts`, `transaction-demo.ts`).
- [ ] Pair anyone without a working database with someone who has one.

## The map of the 90 minutes

| Minutes | What | Slides | VS Code |
|---|---|---|---|
| 0 to 10 | Review of session 6 | 1, 2 | student repos |
| 10 to 30 | Concept: why a database, tables, keys, constraints, SQL | 3 to 11, 13 to 20 | none |
| 30 to 37 | Design the schema on a shared screen | 12 | V1 |
| 37 to 41 | Create tables, insert, `JOIN` | 14, 15 | V2 |
| 41 to 43 | A foreign key refuses | 16 | V3 |
| 43 to 45 | **Pause** | stay put | none |
| 45 to 50 | Break the file | 4, 5 | V4 |
| 50 to 59 | Replace the store with real queries | 22 to 25 | V5 |
| 59 to 63 | SQL injection, then the fix | 21 | V6 |
| 63 to 65 | A transaction | 18, 23 | V7 |
| 65 to 85 | **Classwork** (you stay quiet) | 27 | none |
| 85 to 90 | Wrap-up | 26 to 29 | `git tag` |

If you fall behind: say the transaction instead of showing it. **Never cut** the twenty-request test.

---

# 0 to 10 minutes · Review

## SLIDE 1 · Cover

*Welcome back. This is session seven: PostgreSQL and real persistence.*

*The pinned sentence: the ORM will faithfully execute your bad schema. We will see why at the end.*

## SLIDE 2 · What we'll do

**CLICK** six times.

**CLICK** *One: why a database. The limits of a JSON file, shown, not told.*

**CLICK** *Two: model the data. Tables, types, keys, constraints, relationships.*

**CLICK** *Three: SQL. Select, insert with returning, and a join.*

**CLICK** *Four: connect from Node. The pg package, a pool, and database URL.*

**CLICK** *Five: parameterized queries. SQL injection, then the fix.*

**CLICK** *Six: indexes and transactions. One paragraph each, one demo.*

*A quick review of session six. I look for two things. A regex with no anchors. And a rate limiter registered after the routes.*

**VS CODE** Open one student repo. Check these two things.

*If your database is not working, tell me now. I will pair you with someone who has one.*

---

# 10 to 30 minutes · Concept

## SLIDE 3 · "Is a JSON file a database?"

*A question. Is a JSON file a database?*

**ASK** Wait.

**CLICK** *Nope.*

**CLICK** *Let us break it first, then explain why.*

## SLIDE 4 · The file store, under load

*Here is a script. It sends twenty post requests, all at the same moment, with Promise dot all.*

*And then it counts how many were stored.*

**CLICK** *Every request said created. Two hundred one. But stored: one of twenty. The file holds one book.*

**CLICK** *All twenty handlers read the same old file. Each added one book. And the last write wiped out the rest. This is session two's event loop, interleaving real work.*

*We will run this live in a moment. First, why a database.*

## SLIDE 5 · Four limits of a file

*Four limits of a file.*

*One: every save rewrites the whole file. One book changed, ten thousand written.*

*Two: overlapping requests lose writes. You just saw it.*

*Three: a crash mid-write leaves a broken file. Half a JSON document does not parse.*

*Four: no way to ask a question. To find one book, you load all of them.*

**CLICK** *A database gives you safe concurrent writes, querying without loading everything, rules that refuse bad data, and surviving a crash.*

## SLIDE 6 · Tables, rows, columns

*Tables, rows, columns.*

*A table is one kind of thing. Books. A row is one book. A column is one fact about every book, with one type.*

*Every column has a type. The database refuses a value of the wrong type.*

**CLICK** *One table per noun. If you are tempted to put two things in one table, you want two tables.*

## SLIDE 7 · Types worth knowing

*Types worth knowing.*

*Text, for names, titles, slugs. Integer, for counts and ids. Boolean for yes or no. Numeric with two decimals for money, never float for money. And timestamp with time zone, for any point in time. Always with time zone.*

**CLICK** *The one rule: never store time as text, and never without a time zone.*

## SLIDE 8 · Keys: primary and foreign

*Keys.*

**CLICK** *A primary key identifies one row. It is unique and never empty.*

**CLICK** *A foreign key points at a row in another table. It is how tables are linked. And referential integrity means: a foreign key must point at something that exists. No book points at an author who is gone.*

## SLIDE 9 · Constraints: the database refuses

*Constraints. The database refuses bad data.*

**CLICK** *Not null: a value is required. Unique: no two rows share it. Check: a rule about the value. Check length of title greater than zero. And a regex rule for the slug. Created at: a default of now.*

**CLICK** *The point: the database refuses bad data even when your code forgets. Session eight relies on unique for email addresses.*

## SLIDE 10 · Relationships: one-to-many

*One-to-many.*

*One author, many books. The foreign key lives on the many side: books dot author id. This is the most common relationship there is.*

**CLICK** *And what it cannot be: an author's books cannot be a column in authors holding a list. A cell holds one value.*

*Rule of thumb: ask, how many of X does one Y have? The foreign key goes on the table with many.*

## SLIDE 11 · Many-to-many: a junction table

*Many-to-many. A book can have many tags. A tag can be on many books.*

*The only way is a junction table, with two foreign keys.*

**CLICK** *Never store tags as a comma list in one column. It looks convenient and breaks fast. No integrity, no search, no counting.*

## SLIDE 13 · Reading: SELECT

**CLICK** *Select the columns you want.*

**CLICK** *From which table.*

**CLICK** *Where: which rows.*

**CLICK** *Order by: in what order.*

**CLICK** *Limit: how many.*

*Five clauses, and you can ask a database almost any question.*

## SLIDE 14 · Writing: INSERT, UPDATE, DELETE

*Writing.*

*Insert adds rows. Update changes rows. Delete removes rows.*

**CLICK** *And one trick: returning. Insert, with returning id, gives you back the new row's id in the same query.*

*Always put a where on update and delete. Without it, you change or delete every row.*

## SLIDE 15 · JOIN: two tables, one answer

*A join. Two tables, one answer.*

*Select title and name. From books. Join authors on authors dot id equals books dot author id.*

**CLICK** *Each book appears next to its author's name.*

**CLICK** *The join follows the foreign key.*

**CLICK** *One join is enough for today.*

## SLIDE 17 · An index is a sorted shortcut

*Indexes. One paragraph.*

*An index is a sorted shortcut to rows. It is used by columns you filter or join on. A primary key and a unique constraint create one for you.*

**CLICK** *Do not index everything. Each index slows every write. Index what you filter or join on.*

## SLIDE 18 · All or nothing

*Transactions. One paragraph.*

**CLICK** *Two writes that must succeed together go between begin and commit.*

**CLICK** *If anything fails, rollback leaves nothing behind. In pg, that means taking one client from the pool, running the statements on it, and releasing it.*

## SLIDE 19 · A pool, not a connection per request

*Connecting from Node. The pg package.*

*Use a pool. One pool for the whole program, not one connection per request. A new connection per request exhausts the database.*

## SLIDE 20 · The environment, again

*The connection string goes in the environment. Database URL. Never in the code. It goes in dot env, which dot gitignore already covers, and an entry goes in dot env dot example, with no real password.*

---

# 30 to 37 minutes · Design the schema on a shared screen

## SLIDE 12 · schema.sql, in full

*Now we design a schema together. I share a blank file.*

**DO:** Open a blank file or drawing tool and share it.

*For the demo: a book has a title, a slug, and one author. An author has a name, and can have many books.*

**ASK** *What tables do we need? What goes in each?* Let two students disagree. Adjudicate openly. The arguing is the lesson.

*Include a unique or a check constraint.*

**VS CODE** Create `schema.sql`.

**TYPE**

```sql
DROP TABLE IF EXISTS books;
DROP TABLE IF EXISTS authors;

CREATE TABLE authors (
  id   integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL UNIQUE
);

CREATE TABLE books (
  id         integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title      text NOT NULL CHECK (length(title) > 0),
  slug       text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  author_id  integer NOT NULL REFERENCES authors (id),
  created_at timestamptz NOT NULL DEFAULT now()
);
```

*Read it out. The foreign key lives on the many side. Timestamp with time zone, never text, for a time. And the database repeats the slug rule, so it refuses bad data even when the code forgets.*

**CLICK** *The drop table lines are there because in development the data is fake. Real data would need a migration.*

---

# 37 to 41 minutes · Create the tables, insert, JOIN

## SLIDE 14 · Writing (go back)

**RUN**

```
npm install pg
npm install -D @types/pg
```

**VS CODE** Create `src/db.ts`.

**TYPE**

```ts
import pg from "pg";

// One pool for the whole program, not one connection per request.
export const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
```

**VS CODE** Create `src/init-db.ts`.

**TYPE**

```ts
import { readFile } from "node:fs/promises";
import path from "node:path";
import { pool } from "./db";

const sql = await readFile(path.join(import.meta.dirname, "..", "schema.sql"), "utf-8");
await pool.query(sql);
console.log("schema applied");
await pool.end();
```

**VS CODE** Add the script to `package.json`.

**TYPE**

```json
"db:init": "tsx --env-file=.env src/init-db.ts"
```

**RUN**

```
npm run db:init
```

**YOU SEE** `schema applied`

**DO:** In `psql` or your SQL client:

**TYPE**

```sql
INSERT INTO authors (name) VALUES ('Frank Herbert'), ('Stanislaw Lem');
INSERT INTO books (title, slug, author_id) VALUES ('Dune', 'dune', 1), ('Dune Messiah', 'dune-messiah', 1), ('Solaris', 'solaris', 2);
```

## SLIDE 15 · JOIN

**TYPE**

```sql
SELECT b.title, a.name
FROM books b
JOIN authors a ON a.id = b.author_id
ORDER BY b.title;
```

**YOU SEE** three rows, each book next to its author's name.

*Three rows. Each book, next to its author.*

---

# 41 to 43 minutes · A foreign key refuses

## SLIDE 16 · The key refuses

**TYPE** in `psql`

```sql
DELETE FROM authors WHERE id = 1;
```

**YOU SEE** `ERROR: update or delete on table "authors" violates foreign key constraint "books_author_id_fkey" on table "books"`

*Read it with me. Update or delete on table authors violates foreign key constraint. On table books.*

**CLICK** *That refusal is a feature. No book is left pointing at an author who is gone.*

**CLICK** *The same family of errors for the other constraints: books title check, books slug check, books slug key.*

---

# 43 to 45 minutes · Pause

*Two minutes. Questions in the text channel.*

**IF NO QUESTIONS:** *Here is one. Why did the delete fail?* (Answer: a book still points at that author.)

---

# 45 to 50 minutes · Break the file

## SLIDE 4 · The file store, under load

**DO:** Make sure your **file-backed** server from session 6 is running. `npm run dev`.

**VS CODE** Create `scripts/twenty.ts`.

**TYPE**

```ts
// Sends twenty POST requests at the same moment and counts how many were stored.
const base = process.env.BASE ?? "http://localhost:3000";

const statuses = await Promise.all(
  Array.from({ length: 20 }, (_, i) =>
    fetch(`${base}/books`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: `Book ${i + 1}`, author: "Test Author", slug: `book-${i + 1}` }),
    }).then((res) => res.status),
  ),
);

const books = (await (await fetch(`${base}/books`)).json()) as { slug: string }[];
console.log("statuses:", [...new Set(statuses)].join(", "));
console.log(`stored: ${books.filter((b) => b.slug.startsWith("book-")).length} of 20`);
```

**RUN**

```
npx tsx scripts/twenty.ts
```

**YOU SEE**

```
statuses: 201
stored: 1 of 20
```

*Every request said created. And one book was stored. Out of twenty.*

**CLICK** *(slide 4)* *All twenty handlers read the same old file. Each added one book. The last write wiped out the rest. This is session two, the event loop, interleaving real work.*

**DO:** Stop the server.

## SLIDE 5 · Four limits of a file

*That is limit number two, live. A file cannot do this safely.*

---

# 50 to 59 minutes · Replace the store with real queries

## SLIDE 22 · list and get: real queries

*Now the real store. The routes do not change. Only the store passed to create app does.*

**VS CODE** Create `src/pg-store.ts`.

**TYPE**

```ts
import type { Pool } from "pg";
import type { Book, Store } from "./store";

const SELECT_BOOKS = `
  SELECT b.id, b.title, b.slug, a.name AS author
  FROM books b
  JOIN authors a ON a.id = b.author_id`;

export function createPgStore(pool: Pool): Store {
  return {
    async list() {
      const { rows } = await pool.query<Book>(`${SELECT_BOOKS} ORDER BY b.id`);
      return rows;
    },

    async get(id) {
      const { rows } = await pool.query<Book>(`${SELECT_BOOKS} WHERE b.id = $1`, [id]);
      return rows[0];
    },

    async create(input) {
      const client = await pool.connect();
      try {
        await client.query("BEGIN");
        const author = await client.query<{ id: number }>(
          `INSERT INTO authors (name) VALUES ($1)
           ON CONFLICT (name) DO UPDATE SET name = EXCLUDED.name
           RETURNING id`,
          [input.author],
        );
        const book = await client.query<{ id: number }>(
          `INSERT INTO books (title, slug, author_id) VALUES ($1, $2, $3) RETURNING id`,
          [input.title, input.slug, author.rows[0]!.id],
        );
        await client.query("COMMIT");
        return { id: book.rows[0]!.id, ...input };
      } catch (err) {
        await client.query("ROLLBACK");
        throw err;
      } finally {
        client.release();
      }
    },
  };
}
```

*Say what is new.*

*The API still takes and returns an author string. Underneath, it is now a row in authors, found or created by name.*

*List and get use the join from earlier. Every value goes in through dollar one, dollar two. Never into the string.*

**CLICK** *(on slide 22)* *List and get.*

**CLICK** *Create uses a transaction, because it does two inserts.*

## SLIDE 23 · create: a transaction, released

*Look at the create function.*

*Begin. Insert the author, or find it. Insert the book. Commit. If anything fails, rollback, and throw. And in the finally block, release the client. Always.*

**CLICK** *(slide 23, step by step as the code highlights)*

**CLICK** *Forget the release, and the pool runs dry after a few requests. Everything hangs.*

## SLIDE 24 · Only the store changes

*Two TypeScript points.*

*One: pool dot query of Book tells the compiler what to expect. It is not a check. The database knows nothing about Book. A column renamed in schema dot sql would still compile.*

*Two: if I leave one method out of create pg store, the compiler refuses at once. That is what the Store interface was for.*

**VS CODE** Swap it in. Replace `src/server.ts`.

**TYPE**

```ts
import { createApp } from "./app";
import { pool } from "./db";
import { createPgStore } from "./pg-store";

const app = createApp({
  store: createPgStore(pool),
  corsOrigin: process.env.CORS_ORIGIN ?? "http://localhost:5500",
  limit: Number(process.env.RATE_LIMIT ?? 100),
});

const port = Number(process.env.PORT ?? 3000);
app.listen(port, () => console.log(`http://localhost:${port}`));
```

**CLICK** *One line changed. Create pg store of pool, instead of create store of file. The routes did not change.*

**CLICK** *The Store interface makes the swap safe. If I forget create, typecheck says: property create is missing.*

**CLICK** *Session five's structure is what this was for.*

**RUN**

```
npm run db:init
npm run dev
```

*Db init drops the tables, so the test starts clean.*

**RUN** in a second terminal

```
npx tsx scripts/twenty.ts
```

**YOU SEE**

```
statuses: 201
stored: 20 of 20
```

*Twenty of twenty. Look at that for a moment.*

## SLIDE 25 · Same test, different store

**CLICK** *The file kept one.*

**CLICK** *PostgreSQL keeps all twenty. All twenty requests answered created. Same routes, same twenty dot ts. Only the store changed.*

*This is the point of the session.*

**VS CODE** Create `.env.example` with `DATABASE_URL=postgres://user:password@localhost:5432/books` and no real password.

---

# 59 to 63 minutes · SQL injection, then the fix

## SLIDE 21 · The client writes your SQL

*Now the scary part. SQL injection.*

**VS CODE** Create `scripts/sql-demo.ts`. (The finished one is in `docs/demo/s07/scripts/sql-demo.ts`.) The part to type:

**TYPE**

```ts
const evil = "nope' OR '1'='1";
await run("injection: string concatenation", `SELECT title FROM books WHERE slug = '${evil}'`);
await run("injection: parameterized", "SELECT title FROM books WHERE slug = $1", [evil]);
```

*Run is a small helper that calls pool dot query and prints the rows.*

**RUN**

```
npx tsx --env-file=.env scripts/sql-demo.ts
```

**YOU SEE** the concatenated version returns **every book**. The parameterized version returns none.

**CLICK** *Concatenation: the value became part of the SQL text. The attacker's text turned into a condition that is always true. Every book returned.*

**CLICK** *Parameterized: the value is data, never part of the SQL text. None returned.*

**CLICK** *Pass values separately. Dollar one, dollar two. Never build SQL with plus or a template string.*

*This demo should feel slightly alarming. It is. It is also the most common way real sites get broken.*

---

# 63 to 65 minutes · A transaction

## SLIDE 18 · All or nothing (go back)

**VS CODE** Create `scripts/transaction-demo.ts`. The part to show:

**TYPE**

```ts
console.log("authors before:", await authors());
try {
  // 'dune' is already taken, so the book insert fails AFTER the new author was inserted.
  await store.create({ title: "Another Dune", slug: "dune", author: "Brand New Author" });
} catch (err) {
  console.log("create failed:", err instanceof Error ? err.message : err);
}
console.log("authors after: ", await authors(), "(Brand New Author is gone: the transaction rolled back)");
```

**RUN**

```
npx tsx --env-file=.env scripts/transaction-demo.ts
```

**YOU SEE** the new author is gone.

*The new author is gone. The book failed, so the author was rolled back too. All or nothing.*

*If you are short on time, say this step instead of showing it.*

---

# 65 to 85 minutes · Classwork

## SLIDE 27 · Homework (the checklist on screen)

*Twenty minutes. Two exercises.*

*One: a join by hand. Against the tables we just built. Write and run a join that answers a real question about the data. For example, every book by one author. Done when the query runs and returns rows that actually answer your question, not just select star.*

*Two: a constraint that bites. Try to insert a row that breaks a unique or check rule, and read the error. Done when you can say which constraint refused it, from the error message.*

**DO:** Go quiet. Watch the text channel.

---

# 85 to 90 minutes · Wrap-up

## SLIDE 26 · The usual mistakes

*Mistakes for later. The three I say aloud: a new connection per request. String-concatenated SQL. And forgetting to release the client after a transaction.*

## SLIDE 27 · Real tables

*Your homework. About an hour. Five items.*

**CLICK** *Design your schema. Two tables, keys, one constraint.*

**CLICK** *Commit schema dot sql. It runs on an empty database.*

**CLICK** *Replace the JSON store. Parameterized everywhere.*

**CLICK** *Database URL from dot env. An entry in dot env dot example.*

**CLICK** *Retire the JSON store and its check script. Push it.*

**CLICK** *This is what done looks like: db init says schema applied, your twenty-request script says twenty of twenty, and typecheck is clean.*

*Remember: your university courses come first. If you are short on time, message me.*

## SLIDE 28 · Six myths, busted (skip if short)

**CLICK** six times.

*A JSON file is fine for a small app: until two requests overlap. I will sanitize the input myself: use parameters. Foreign keys slow me down: they stop orphaned rows. Store tags as a comma list: use a junction table. Query of Book checks the rows: it only tells the compiler what to expect. Index every column: each index slows every write.*

## SLIDE 29 · Checkpoint

*You made it. Session seven is done.*

*Push your schema and store. Post in the homework channel as S7.*

*Next session: authentication. Please run the install check first: npm install argon2 jsonwebtoken. Thank you.*

---

# After the session

**RUN**

```
git tag session-07
git push --tags
```

- [ ] Post the recording and the homework spec.
- [ ] Post the `argon2` pre-flight message (and `bcryptjs` as the fallback).

## Things to say if asked

- A duplicate slug through the API currently comes back as `500 Something went wrong`, because the error handler does not know PostgreSQL's unique-violation code (`23505`). Session 8 handles it for email addresses.
- A failed insert uses up an identity number, so ids can have gaps. That is normal.

## If it goes wrong

| Problem | What to do |
|---|---|
| `ECONNREFUSED` | PostgreSQL is not running, or the port in `DATABASE_URL` is wrong. |
| `password authentication failed` | Fix the user and password in `.env`. |
| `database "books" does not exist` | `createdb books`. |
| Twenty-request test shows fewer than twenty | You are still on the file store. Check `server.ts`. |
| You blank | *"Let me read the next point from my notes."* |
