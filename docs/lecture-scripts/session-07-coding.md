# Session 7 coding session: PostgreSQL and Real Persistence

**Part 2 of session 7. You do this after the presentation ([session-07-presentation.md](session-07-presentation.md)).**

**Pinned sentence:** *The ORM will faithfully execute your bad schema.*

---

## What this part is

You continue the **Books API** from session 6. Today its data moves from a JSON file to **PostgreSQL**, on **Neon**: a Postgres server in the cloud, so nobody has to install a database. Three backend ideas carry the session: **migrations** (the schema lives in numbered files, and changes only move forward), a **connection pool**, and **transactions**. The layers pay off: only the repository and `index.ts` change. No route, controller or service is touched.

**The rule of this part: never type in silence.** Before each step, say the **CONCEPT**. While typing, say the italic text under the chunk.

| You see | It means |
|---|---|
| **GOAL** | The one thing this step adds. Say it first. |
| **CONCEPT** | The backend idea behind the step. Say it before you type. |
| **TYPE chunk N** | Code to type, one small piece at a time. Type it, do not paste it. |
| **SAY WHILE TYPING** | Italic words for that chunk. Say them as the code appears. |
| **RUN** | A command to run in the VS Code terminal. |
| **SQL EDITOR** | A query to run in Neon's SQL Editor, in the browser. |
| **SEND** | A request to send from Thunder Client. |
| **YOU SEE** | What should appear. |
| **EXPLAIN THE RESULT** | What to say after the output appears. |
| **BREAK IT** | A mistake made on purpose, to show what happens. Undo it after. |
| **ASK THE ROOM** | A question that makes students predict before you run. |
| **IF A STUDENT ASKS** | A ready answer. |

**Time.** About 70 minutes. Step 8's SQL injection demo can be dropped when you are behind.

**Starting point:** `docs/lecture-scripts/labs/session-06/books-api`. **Finished copy:** `docs/lecture-scripts/labs/session-07/books-api`. Every code block below is copied from the finished copy.

**How this script was checked.** All code was run against PostgreSQL 18 with the same `pg` package, and the outputs are what it printed. Neon itself was not used while writing; it runs the same PostgreSQL. Do steps 1 and 5 once on your Neon project before the session.

## Before the coding session

- [ ] A free Neon account ([neon.tech](https://neon.tech)), signed in, in a browser tab you can show.
- [ ] The Books API from session 6 open in VS Code, `npm run check` green, `npm run dev` running.
- [ ] Thunder Client open. Two terminal tabs.
- [ ] Your real `.env` is **never** on the projector. Open it only with the projector paused, or zoom to the line you need.

## The build

| # | Step | Backend idea | Core |
|---|---|---|---|
| 1 | A database on Neon | a database is a separate server; the URL is a secret | yes |
| 2 | First, the problem | twenty requests at once lose nineteen books | yes |
| 3 | The pool | one pool of connections, reused | yes |
| 4 | The first migration | the schema in a numbered file, with constraints | yes |
| 5 | The migration runner | a ledger of what has run; each file all or nothing | yes |
| 6 | The PostgreSQL repository | JOIN, parameters, a transaction, 23505 → 409 | yes |
| 7 | The swap | one line in `index.ts`, and the compiler lists the rest | yes |
| 8 | Try it | twenty out of twenty, a rollback, a foreign key, an injection | yes |

---

## Step 1 · A database on Neon

**GOAL:** *Create a real PostgreSQL database in the cloud and connect the project to it.*

**CONCEPT**

*Until now our data lived inside our project folder. A database is a separate program, usually on a separate machine, that our server talks to over the network. Neon runs PostgreSQL for us in the cloud, with a free plan. The address of the database, with the user and password inside it, is called the connection string. Treat it exactly like a password: it goes in dot env, never in code, never in Git.*

**BROWSER** On neon.tech: **New project** → name `books-api` → the region closest to you (Frankfurt) → **Create**. Then **Connect** → turn **Connection pooling** on → copy the connection string.

*Connection pooling on gives a host name with dash pooler in it. Neon keeps a pool of connections on its side too, so many small requests are cheap.*

**VS CODE** Paste it into `.env` as `DATABASE_URL=...` (projector paused), then change `sslmode=require` to `sslmode=verify-full`.

*Verify full means: encrypt the connection, and also check that the server really is Neon. The pg package now warns if you only say require. Our data travels over the internet, so we ask for the strict version.*

**VS CODE** Add the shape of the line, with no real values, to `.env.example`:

```bash
# From Neon: Connect > Node.js. Keep sslmode=verify-full.
DATABASE_URL=postgresql://USER:PASSWORD@ep-example-123456-pooler.eu-central-1.aws.neon.tech/neondb?sslmode=verify-full&channel_binding=require
```

*The example file is committed, so it shows the shape and never the secret.*

---

## Step 2 · First, the problem

**GOAL:** *Show why a JSON file is not a database, before we replace it.*

**CONCEPT**

*Our file repository reads the whole file, adds one book, and writes the whole file back. That is fine for one user. Now imagine twenty requests at the same moment. Each one reads the same old list, adds its own book, and writes. The last writer wins, and everyone else's book is lost. This is called a lost update, and it is the first reason databases exist.*

**VS CODE** Create `scripts/flood.ts`. It is a script, not part of the server.


**TYPE chunk 1**

```ts
// Sends twenty POST /api/books at the same moment, then counts what was stored.
// Run it while the server is running: npx tsx scripts/flood.ts
const url = "http://localhost:3000/api/books";
const run = Date.now();

const statuses = await Promise.all(
  Array.from({ length: 20 }, async (_, i) => {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: `Book ${i + 1}`,
        author: "Flood Tester",
        slug: `flood-${run}-${i + 1}`,
      }),
    });
    return res.status;
  }),
);
console.log("statuses:", statuses.join(" "));
```

**SAY WHILE TYPING**

*Twenty POST requests at the same moment: Array from with length twenty makes twenty requests, and Promise dot all sends them together without waiting for each one. Each book gets a unique slug, with the time of this run in it, so I can count exactly my twenty later. I collect the status codes.*

**TYPE chunk 2**

```ts
const books: { slug: string }[] = await (
  await fetch(`${url}?limit=100`)
).json();
const stored = books.filter((book) => book.slug.startsWith(`flood-${run}-`));
console.log(`sent 20, stored ${stored.length}`);
```

**SAY WHILE TYPING**

*Then I ask for the list, up to a hundred, and count how many of my twenty slugs are really stored.*

**ASK THE ROOM** *Twenty requests. All of them will answer 201. How many books will be stored?*

**RUN** (with `npm run dev` running in the other terminal)

```bash
npx tsx scripts/flood.ts
```

**YOU SEE**

```
statuses: 201 201 201 201 201 201 201 201 201 201 201 201 201 201 201 201 201 201 201 201
sent 20, stored 1
```

**EXPLAIN THE RESULT**

*Twenty times "created". One book stored. The server told nineteen clients a lie, and nobody got an error. This is the worst kind of bug: silent. Keep that number in mind.*

---

## Step 3 · The pool

**GOAL:** *Install the PostgreSQL client and create one pool of connections for the whole program.*

**CONCEPT**

*Opening a connection to a database is slow: a network handshake, encryption, a login. Doing that for every request would waste most of the time. A pool opens a few connections, keeps them, and lends one to each query. One pool for the whole program, created at startup.*

**RUN**

```bash
npm install -E pg
npm install -E -D @types/pg
```

**VS CODE** Create `src/db/pool.ts`.


**TYPE chunk 1**

```ts
import pg from "pg";

// One pool for the whole program. It opens connections when they are needed
// and reuses them, instead of one new connection per request.
export function createPool(): pg.Pool {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    console.error(
      "DATABASE_URL is not set. Copy it from Neon into .env (see .env.example).",
    );
    process.exit(1);
  }
  return new pg.Pool({ connectionString });
}
```

**SAY WHILE TYPING**

*The connection string comes from the environment. If it is missing, stop at startup with a message that says exactly what to do. A server that starts without a database and fails on the first request is much harder to debug. Then one pool.*

**TYPE chunk 2**

```ts
// Postgres error 23505: a UNIQUE constraint said no
export function isUniqueViolation(err: unknown): boolean {
  return err instanceof Error && "code" in err && err.code === "23505";
}
```

**SAY WHILE TYPING**

*A small helper for later. When a UNIQUE rule refuses a row, Postgres answers with the error code two three five oh five. This function recognises it, so the rest of our code does not have to remember the number.*

---

## Step 4 · The first migration

**GOAL:** *Describe the tables in a numbered SQL file.*

**CONCEPT**

*A migration is one step in the history of your database's shape, saved as a file in Git. The first creates the tables. Later ones add or change things. The rule that makes them work: a migration that has run anywhere is never edited. If you need a change, you write the next number. That way, your laptop, your classmate's laptop and the production server can all reach the same shape by running the same files, in the same order. It is Git, for the database's structure.*

**VS CODE** Create the folder `migrations` at the root of the project (next to `src`), and in it `001_create_authors_and_books.sql`.


**TYPE chunk 1**

```sql
-- 001: the first two tables of the Books API.
-- Never edit this file once it has run anywhere: add a new migration instead.

CREATE TABLE authors (
  id   integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL UNIQUE
);
```

**SAY WHILE TYPING**

*The number in front sorts the files. The comment states the rule for whoever comes next. Authors: an id that Postgres generates itself, and a name that is required and unique. The database itself now guarantees there are no two Frank Herberts.*

**TYPE chunk 2**

```sql
CREATE TABLE books (
  id         integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title      text NOT NULL CHECK (length(title) BETWEEN 1 AND 100),
  slug       text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  author_id  integer NOT NULL REFERENCES authors (id),
  created_at timestamptz NOT NULL DEFAULT now()
);
```

**SAY WHILE TYPING**

*Books. Each column carries its own rule. The title is checked by the database too: between one and a hundred characters. The slug is unique, and the database checks the same regular expression as our Zod schema. Why twice? Zod gives the client a nice message. The database is the last line of defence, for every program that will ever write to this table, including a script you write at two in the morning.*

*Author id references authors: a foreign key. A book cannot point at an author that does not exist. And created at, a timestamp with time zone, filled in by the database.*

**TYPE chunk 3**

```sql
-- "all books by this author" should not read the whole table
CREATE INDEX books_author_id_idx ON books (author_id);
```

**SAY WHILE TYPING**

*An index on author id. "All books by this author" will now jump to the right rows, like the index at the back of a book, instead of reading the whole table.*

---

## Step 5 · The migration runner

**GOAL:** *A small program that runs every migration that has not run yet, and remembers.*

**CONCEPT**

*How does the database know which files already ran? We give it a ledger: a table called schema migrations, one row per file that ran. The runner reads the folder, skips what is in the ledger, and runs the rest in order. Each file runs in a transaction, together with its ledger row: either the whole file and the row, or nothing. A half-run migration is the one state you never want.*

**VS CODE** Create `src/db/migrate.ts`.


**TYPE chunk 1**

```ts
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import type pg from "pg";

const folder = path.join(import.meta.dirname, "..", "..", "migrations");

// Runs every .sql file in migrations/ that has not run yet, in name order.
// Returns the names of the files it ran.
export async function migrate(pool: pg.Pool): Promise<string[]> {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      name       text PRIMARY KEY,
      applied_at timestamptz NOT NULL DEFAULT now()
    )`);
```

**SAY WHILE TYPING**

*The migrations folder, found from this file's own folder: two levels up, then migrations. The function takes the pool and returns the names of the files it ran. First, create the ledger if it does not exist yet. If not exists makes this line safe to run every time.*

**TYPE chunk 2**

```ts
  const { rows } = await pool.query<{ name: string }>(
    "SELECT name FROM schema_migrations",
  );
  const done = new Set(rows.map((row) => row.name));

  const files = (await readdir(folder))
    .filter((file) => file.endsWith(".sql"))
    .sort();
  const ran: string[] = [];
```

**SAY WHILE TYPING**

*Read the names already in the ledger into a Set, for quick lookups. Then list the folder, keep only dot sql files, and sort them by name. This is why the numbers have leading zeros: zero ten sorts after zero zero nine, but ten would sort before nine.*

**TYPE chunk 3**

```ts
  for (const file of files) {
    if (done.has(file)) continue;
    const sql = await readFile(path.join(folder, file), "utf8");

    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      await client.query(sql);
      await client.query("INSERT INTO schema_migrations (name) VALUES ($1)", [
        file,
      ]);
      await client.query("COMMIT");
      ran.push(file);
    } catch (err) {
      await client.query("ROLLBACK"); // the whole file, or nothing
      throw new Error(`migration ${file} failed`, { cause: err });
    } finally {
      client.release();
    }
  }
  return ran;
}
```

**SAY WHILE TYPING**

*For each file not yet done: read it, and borrow one connection from the pool, because a transaction must happen on one connection. Begin. Run the whole file. Write its name in the ledger. Commit. If anything fails, roll back, so neither the file nor the ledger row stays, and stop with a message that names the file. Finally, always give the connection back to the pool, error or not.*

**VS CODE** Create `src/db/migrate-cli.ts`, the command around it.


**TYPE chunk 4**

```ts
import { migrate } from "./migrate.js";
import { createPool } from "./pool.js";

// npm run db:migrate
const pool = createPool();
try {
  const ran = await migrate(pool);
  console.log(ran.length ? `applied: ${ran.join(", ")}` : "already up to date");
} finally {
  await pool.end();
}
```

**SAY WHILE TYPING**

*Create the pool, migrate, print what ran or "already up to date", and close the pool, so the program can exit.*

**RUN**

```bash
npm pkg set scripts.db:migrate="tsx --env-file=.env src/db/migrate-cli.ts"
npm run db:migrate
```

**YOU SEE**

```
applied: 001_create_authors_and_books.sql
```

**ASK THE ROOM** *What happens if I run it again?*

**RUN** `npm run db:migrate`

**YOU SEE**

```
already up to date
```

*Running it twice is safe. That is what you want from a command you will run on every deploy.*

**SQL EDITOR** In Neon, open **SQL Editor** and run:

```sql
SELECT name, applied_at FROM schema_migrations;
```

**YOU SEE** one row: `001_create_authors_and_books.sql` with the time it ran. And in **Tables**, `authors` and `books`.

---

## Step 6 · The PostgreSQL repository

**GOAL:** *A second implementation of the same contract, this time with SQL.*

**CONCEPT**

*Three ideas in one file. A JOIN, because a book stores the author's id and the API returns the author's name. Parameters, the dollar one, dollar two: the SQL text and the values travel separately, so a value can never become code. And a transaction, because creating a book is two inserts that must both happen or both not happen.*

**VS CODE** Create `src/repositories/book.pg-repository.ts`.


**TYPE chunk 1**

```ts
import type pg from "pg";
import { isUniqueViolation } from "../db/pool.js";
import { AppError } from "../errors.js";
import type { Book, BookRepository } from "./book.repository.js";

// Every read returns the same four columns, with the author's name joined in
const SELECT_BOOKS = `
  SELECT b.id, b.title, a.name AS author, b.slug
  FROM books b
  JOIN authors a ON a.id = b.author_id`;

// Keeps the books in PostgreSQL. Same interface as the file repository,
// so nothing above this layer changes.
export function createPgBookRepository(pool: pg.Pool): BookRepository {
```

**SAY WHILE TYPING**

*One query string for every read. The join puts the author's name next to each book, and as author renames the column, so the rows have exactly the shape of our Book type: id, title, author, slug. The function promises to be a book repository: the same contract as the file version.*

**TYPE chunk 2**

```ts
  return {
    async list({ limit, offset }) {
      const { rows } = await pool.query<Book>(
        `${SELECT_BOOKS} ORDER BY b.id LIMIT $1 OFFSET $2`,
        [limit, offset],
      );
      return rows;
    },

    async get(id) {
      const { rows } = await pool.query<Book>(
        `${SELECT_BOOKS} WHERE b.id = $1`,
        [id],
      );
      return rows[0];
    },
```

**SAY WHILE TYPING**

*List: order by id, so pages are stable, then limit and offset, sent as parameters. The pagination now happens in the database, which only sends the rows we asked for. Get: where the id equals dollar one. Rows zero is the book, or undefined, exactly what the contract asks for.*

*The angle brackets after query say what shape the rows have. Be honest about what that is: a statement to the compiler, not a check. If someone renames a column in a migration, this still compiles.*

**TYPE chunk 3**

```ts
    async create(input) {
      const client = await pool.connect(); // one connection for the whole transaction
      try {
        await client.query("BEGIN");
        const author = await client.query<{ id: number }>(
          `INSERT INTO authors (name) VALUES ($1)
           ON CONFLICT (name) DO UPDATE SET name = EXCLUDED.name
           RETURNING id`,
          [input.author],
        );
        const book = await client.query<{ id: number }>(
          `INSERT INTO books (title, slug, author_id)
           VALUES ($1, $2, $3)
           RETURNING id`,
          [input.title, input.slug, author.rows[0]!.id], // RETURNING gives exactly one row
        );
        await client.query("COMMIT");
        return { id: book.rows[0]!.id, ...input };
```

**SAY WHILE TYPING**

*Create. Borrow one connection, begin. First the author: insert the name, and if it already exists, on conflict, do a harmless update so returning still gives us the existing id. Then the book, with that author's id. The exclamation marks say: I know returning gives exactly one row. Commit, and return the new book.*

**TYPE chunk 4**

```ts
      } catch (err) {
        await client.query("ROLLBACK");
        // Translate the database's language (23505) into the application's
        if (isUniqueViolation(err)) {
          throw new AppError(409, "a book with that slug already exists");
        }
        throw err;
      } finally {
        client.release(); // always give the connection back
      }
    },
  };
}
```

**SAY WHILE TYPING**

*If anything failed, roll back: the author insert disappears too. Then translate. A unique violation means the slug is taken, and in the language of our application that is a four oh nine, conflict. The repository is the only layer that knows Postgres codes, so this is where they become app errors. And finally, always release the connection. A connection that is never released is gone from the pool, and after ten of those, the server hangs.*

---

## Step 7 · The swap

**GOAL:** *Use the new repository. Count how many files change.*

**CONCEPT**

*This is the moment the layers were built for. The service, the controller and the routes talk to a book repository. Which one, is decided in one place.*

**VS CODE** Replace `src/index.ts` with:

```ts
import { createApp } from "./app.js";
import { createPool } from "./db/pool.js";
import { createPgBookRepository } from "./repositories/book.pg-repository.js";

// The only file that decides where the data really lives.
const pool = createPool();
const app = createApp({
  books: createPgBookRepository(pool),
  corsOrigin: process.env.CORS_ORIGIN,
});

const PORT = Number(process.env.PORT) || 3000;

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
```

*Create the pool, create the Postgres repository, hand it to create app. That is the whole change above the repository layer.*

**VS CODE** Delete `src/repositories/book.file-repository.ts`. *It is retired. The data folder can go too.*

**RUN**

```bash
npm run typecheck
```

**YOU SEE**

```
tests/app.test.ts(6,42): error TS2307: Cannot find module '../src/repositories/book.file-repository.js' or its corresponding type declarations.
```

*The compiler found the one place that still used the file version: the test. These tests only check the health route and an unknown URL, so they never run a query. A pool connects on its first query, so an empty pool is enough for now.*

**VS CODE** In `tests/app.test.ts`, replace the top, down to the line that creates `app`, with:

```ts
import pg from "pg";
import { describe, it, expect } from "vitest";
import request from "supertest";
import { createApp } from "../src/app.js";
import { createPgBookRepository } from "../src/repositories/book.pg-repository.js";

// These tests never reach a route that queries, and a pool only connects on
// its first query. Session 9 replaces this with a fake repository.
const app = createApp({ books: createPgBookRepository(new pg.Pool()) });
```

**RUN** `npm run check`

**YOU SEE** the typecheck silent, `Tests  3 passed (3)`, the build done.

**ASK THE ROOM** *How many controllers, services or routes did we change today?* (None.)

---

## Step 8 · Try it

**GOAL:** *Watch the database keep promises the file never could.*

**SEND**

| Request | Body | Status | Response |
|---|---|---|---|
| `POST /api/books` | `{ "title": "Dune", "author": "Frank Herbert", "slug": "dune" }` | 201 | `{"id":1,"title":"Dune","author":"Frank Herbert","slug":"dune"}` |
| `POST /api/books` | `{ "title": "Dune Messiah", "author": "Frank Herbert", "slug": "dune-messiah" }` | 201 | `id: 2` |
| `POST /api/books` | `{ "title": "Not Dune", "author": "Brand New Author", "slug": "dune" }` | 409 | `{"error":"a book with that slug already exists"}` |
| `GET /api/books` | | 200 | both books, each with its author's name |

**SQL EDITOR**

```sql
SELECT * FROM authors;
```

**YOU SEE** one row: `1 | Frank Herbert`.

**EXPLAIN THE RESULT**

*Where is Brand New Author? The third request inserted the author first, then the book failed on the slug. The transaction rolled back both. Without it, we would have an author with no books, created by a request that answered "conflict". That is what all or nothing means.*

**RUN** the flood again, with the server running.

```bash
npx tsx scripts/flood.ts
```

**YOU SEE**

```
statuses: 201 201 201 201 201 201 201 201 201 201 201 201 201 201 201 201 201 201 201 201
sent 20, stored 20
```

*Same script, same server code above the repository. Twenty out of twenty. The database handles writes that arrive at the same time; a file cannot.*

**SQL EDITOR** · the foreign key.

```sql
DELETE FROM authors WHERE name = 'Frank Herbert';
```

**YOU SEE**

```
ERROR: update or delete on table "authors" violates foreign key constraint "books_author_id_fkey" on table "books"
DETAIL: Key (id)=(1) is still referenced from table "books".
```

*The database refuses to leave books pointing at nobody. No JavaScript was involved: the rule lives in the table.*

**IF A STUDENT ASKS** *"Why is the next book's id 4 and not 3?"* *The failed insert in the transaction used id three, and the rollback does not give ids back. Ids are unique, not continuous. Never rely on them having no gaps.*

**BREAK IT** · SQL injection. Create `scripts/injection.ts`:

```ts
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
```

**RUN**

```bash
npx tsx --env-file=.env scripts/injection.ts
```

**YOU SEE**

```
glued into the SQL: [
  { id: 1, title: 'Dune' },
  { id: 2, title: 'Dune Messiah' },
  ...every other book...
]
sent as a parameter: []
```

**EXPLAIN THE RESULT**

*The attacker typed a quote, then OR one equals one. Glued into the SQL text, the quote closed our string, and the rest became part of the query: "where slug is nope, or one equals one", which is true for every row. Every book in the table came back. As a parameter, the same text is just a strange slug, and no book has it. This is why there is no string-built SQL anywhere in our repository.*

**RUN**

```bash
git add .
git commit -m "Session 07: PostgreSQL on Neon, migrations, transactions"
git tag session-07
git push origin main --tags
```

*Commit, tag, push. Compare session six with session seven on GitHub: the file repository is gone, the pg repository and the migrations folder are new, and the controllers, the services and the routes did not change at all. That is the layers keeping their promise.*

---

## After the build

- Say: *your homework is your own schema as migrations, and your own PostgreSQL repository behind the same interface. The twenty-request script must store all twenty.*
- Finished copy: `docs/lecture-scripts/labs/session-07/books-api`.
- Go back to the deck for the homework slides.

## If it goes wrong

| Symptom | Likely cause | Fix |
|---|---|---|
| `DATABASE_URL is not set` | no `.env`, or the dev script without `--env-file` | copy `.env.example`, fill it in |
| `SECURITY WARNING: The SSL modes 'prefer', 'require', and 'verify-ca' are treated as aliases` | the URL says `sslmode=require` | change it to `sslmode=verify-full` |
| `password authentication failed` | the password was reset, or copied with a character missing | copy the string again from Neon's Connect dialog |
| `getaddrinfo ENOTFOUND` | no internet, or a typo in the host | check the network and the URL |
| `relation "books" does not exist` | migrations never ran on this database | `npm run db:migrate` |
| `migration 00X failed` | an error in that SQL file; nothing from it was applied | fix the file (it never ran), run again |
| the server hangs after a few POSTs | a connection is never released | `client.release()` in `finally` |
| the first request after a pause is slow | Neon's free plan sleeps when idle and wakes in about a second | normal |
