---
theme: ../../theme
title: "Session 7 · PostgreSQL and Real Persistence"
layout: jessie
mascot: none
clicks: 1
---

<Cover :n="7" title="PostgreSQL and Real Persistence" when="Tue 8 Dec · 20:00" pinned="The ORM will faithfully execute your bad schema." />

---
layout: jessie
mascot: "waving|thinking|coding|thinking|coding|startled|happy"
say: "Welcome back!|First: why a database.|Then: tables, keys, constraints.|Then: SQL and a JOIN.|Then: connect from Node.|Then: injection, and transactions.|And your schema!"
clicks: 6
transition: jump
---

<div class="s-head"><div class="j-kicker">Today · up to 90 minutes</div><h1 class="j-title">What we'll do</h1></div>
<div class="s-agenda">
  <div v-click class="row"><div class="num">1</div><div class="txt">Why a database<small>the JSON file's limits, shown, not told</small></div></div>
  <div v-click class="row"><div class="num">2</div><div class="txt">Model the data<small>tables, types, keys, constraints, relationships</small></div></div>
  <div v-click class="row"><div class="num">3</div><div class="txt">SQL<small><code>SELECT</code>, <code>INSERT ... RETURNING</code>, <code>JOIN</code></small></div></div>
  <div v-click class="row"><div class="num">4</div><div class="txt">Connect from Node<small><code>pg</code>, a pool, <code>DATABASE_URL</code></small></div></div>
  <div v-click class="row"><div class="num">5</div><div class="txt">Parameterized queries<small>SQL injection, then the fix</small></div></div>
  <div v-click class="row"><div class="num">6</div><div class="txt">Indexes and transactions<small>one paragraph each, one demo</small></div></div>
</div>

---
layout: jessie
mascot: "thinking|startled|laughing"
say: "Is a JSON file a database?|Nope!|It breaks when requests overlap."
clicks: 2
---

<div class="s-question">
  <h1 class="j-title">Is a <span class="j-hl">JSON file</span> a database?</h1>
  <div v-click class="answer j-glitch" style="color: var(--red)">Nope.</div>
  <div v-click class="why">Let's break it first, then explain why.</div>
</div>

---
layout: jessie
mascot: none
clicks: 2
---

<div class="s-head"><div class="j-kicker">01 · Why a database</div><h1 class="j-title">The file repository, <span class="j-hl">under load</span></h1></div>

```ts
// Twenty POST /books requests, sent at the same moment (Promise.all)
const statuses = await Promise.all(
  Array.from({ length: 20 }, (_, i) => post({ title: `Book ${i + 1}` })),
);
```

<div v-click>

```text
statuses: 201            every request said "created"
stored:   1 of 20        the file holds ONE book
```

</div>

<div v-click class="rule bad">All twenty handlers read the <b>same old file</b>, each added one book, and the <b>last write wiped out the rest</b>. This is session 2's event loop, interleaving real work.</div>

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">01 · Why a database</div><h1 class="j-title">Four limits of a <span class="j-hl">file</span></h1></div>

<div class="pts">

1. **Every save rewrites the whole file.** One book changed, ten thousand written.
2. **Overlapping requests lose writes** (the demo you just saw).
3. **A crash mid-write leaves a broken file.** Half a JSON document does not parse.
4. **No way to ask a question.** To find one book you load all of them.

</div>

<div v-click class="rule">A database gives you: safe concurrent writes, querying without loading everything, rules that refuse bad data, and surviving a crash.</div>

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">02 · Model the data</div><h1 class="j-title">Tables, rows, <span class="j-hl">columns</span></h1></div>

<div class="tbl">

| id | title | slug | author_id |
|---|---|---|---|
| 1 | Dune | dune | 1 |
| 2 | Dune Messiah | dune-messiah | 1 |
| 3 | Solaris | solaris | 2 |

</div>

<div class="pts sm">

- A **table** is one kind of thing (`books`). A **row** is one book. A **column** is one fact about every book, with one **type**.
- Every column has a type. The database refuses a value of the wrong type.

</div>

<div v-click class="rule">One table per noun. If you are tempted to put two things in one table, you want two tables.</div>

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">02 · Model the data</div><h1 class="j-title">Types worth <span class="j-hl">knowing</span></h1></div>

<div class="tbl">

| Type | For | Note |
|---|---|---|
| `text` | names, titles, slugs | no length limit to guess |
| `integer` | counts, ids | whole numbers |
| `boolean` | yes/no flags | `true` / `false` |
| `numeric(10,2)` | money | exact decimals. Never `float` for money |
| `timestamptz` | any point in time | **always with time zone** |
| `uuid` | ids that must not be guessable | random, 36 characters |

</div>

<div v-click class="rule bad">Never store a time as <code>text</code> or without a time zone. <code>timestamptz</code>, every time.</div>

---
layout: jessie
mascot: none
clicks: 3
---

<div class="s-head"><div class="j-kicker">02 · Model the data</div><h1 class="j-title">Keys: <span class="j-hl">primary</span> and <span class="j-hl">foreign</span></h1></div>

```sql {1-4|6-10|all}
CREATE TABLE authors (
  id   integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL UNIQUE
);

CREATE TABLE books (
  id        integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title     text NOT NULL,
  author_id integer NOT NULL REFERENCES authors (id)
);
```

<div v-click class="pts sm">

- **Primary key:** identifies a row, unique and never null. `GENERATED ... AS IDENTITY` makes the database number them.
- **Foreign key** (`REFERENCES`): a column that must match a row in another table. This is **referential integrity**: no book can point at an author that does not exist.

</div>

---
layout: jessie
mascot: none
clicks: 3
---

<div class="s-head"><div class="j-kicker">02 · Model the data</div><h1 class="j-title">Constraints: the database <span class="j-hl">refuses</span></h1></div>

```sql {1|2|3-5}
title      text NOT NULL,                       -- a value is required
slug       text NOT NULL UNIQUE,                -- no two rows share it
CHECK (length(title) > 0),                      -- a rule about the value
slug       text CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),   -- a regex rule
created_at timestamptz NOT NULL DEFAULT now()   -- filled in if you omit it
```

<div v-click class="rule">Even when your code forgets to validate, the database still refuses bad data. Session 8 relies on <code>UNIQUE</code> for email addresses.</div>

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">02 · Model the data</div><h1 class="j-title">Relationships: <span class="j-hl">one-to-many</span></h1></div>

<div class="cols">
<div class="pn">

#### one author, many books

`authors` (1) ← `books` (many)

The **foreign key lives on the "many" side**: `books.author_id`.

This is the most common relationship there is.

</div>
<div class="pn">

#### what it cannot be

An author's books **cannot** be a column in `authors` holding a list. A cell holds one value.

</div>
</div>

<div v-click class="rule">Rule of thumb: ask "how many of X does one Y have?" The foreign key goes on the table with <b>many</b>.</div>

---
layout: jessie
mascot: none
clicks: 0
---

<div class="s-head"><div class="j-kicker">02 · Model the data</div><h1 class="j-title">Many-to-many: a <span class="j-hl">junction table</span></h1></div>

```sql
-- a book can have many tags, a tag can be on many books
CREATE TABLE book_tags (
  book_id integer NOT NULL REFERENCES books (id),
  tag_id  integer NOT NULL REFERENCES tags (id),
  PRIMARY KEY (book_id, tag_id)
);
```

<div class="cols">
<div class="pn bad">

#### Never

`tags = "scifi,classic"` in one column. It looks convenient and breaks fast: no integrity, no search, no counting.

</div>
<div class="pn good">

#### Always

A junction table with two foreign keys. There is no other way to model it.

</div>
</div>

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">02 · The demo schema</div><h1 class="j-title">The first <span class="j-hl">migration</span></h1></div>

<div class="tight">

```sql
-- migrations/001_create_authors_and_books.sql
CREATE TABLE authors (
  id   integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL UNIQUE
);

CREATE TABLE books (
  id         integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title      text NOT NULL CHECK (length(title) BETWEEN 1 AND 100),
  slug       text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  author_id  integer NOT NULL REFERENCES authors (id),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX books_author_id_idx ON books (author_id);
```

</div>

<div v-click class="note">No <code>DROP</code> lines. A migration never throws data away to start again: it only moves the schema forward.</div>

---
layout: jessie
mascot: "thinking|coding|startled"
say: "How does a database change shape?|Numbered files, and a ledger.|Never edit one that has run."
clicks: 2
---

<div class="s-head"><div class="j-kicker">02 · Migrations</div><h1 class="j-title">Git for the <span class="j-hl">schema</span></h1></div>

```text
migrations/  (files, in Git)           schema_migrations  (a table)
  001_create_authors_and_books.sql      001_create_authors_and_books.sql
  002_create_users.sql                  002_create_users.sql
  003_books_belong_to_users.sql         (not run yet)
```

<div v-click class="pts sm">

- Each change to the schema is **one numbered file**, committed with the code that needs it.
- `npm run db:migrate` runs every file that is **not in the ledger yet**, in order, each one **all or nothing** (a transaction), and writes its name in the ledger.
- Your laptop, a classmate's laptop and the server reach **the same schema** by running the same files.

</div>

<div v-click class="rule bad">Never edit a migration that has already run: the ledger says it is done, so nobody's database changes. Write the next number.</div>

---
layout: jessie
mascot: none
clicks: 3
---

<div class="s-head"><div class="j-kicker">03 · SQL</div><h1 class="j-title">Reading: <span class="j-hl">SELECT</span></h1></div>

```sql {1|2|3-5}
SELECT id, title, slug        -- which columns
FROM books                    -- which table
WHERE author_id = 1           -- which rows
ORDER BY title                -- in what order
LIMIT 20;                     -- how many
```

<div v-click class="pts sm">

- The clauses always come in this order. `SELECT *` means every column: fine to explore, wasteful in code.
- `WHERE` takes `=`, `<>`, `<`, `>`, `LIKE`, `IN (...)`, `AND`, `OR`.
- `ORDER BY title DESC` reverses it. `LIMIT` plus `OFFSET` is your `?limit=` and `?offset=` from session 6.

</div>

---
layout: jessie
mascot: none
clicks: 3
---

<div class="s-head"><div class="j-kicker">03 · SQL</div><h1 class="j-title">Writing: INSERT, UPDATE, DELETE</h1></div>

```sql {1-3|5-7|9}
INSERT INTO books (title, slug, author_id)
VALUES ('Dune', 'dune', 1)
RETURNING id, title;                  -- gives the new row back

UPDATE books
SET title = 'Dune (revised)'
WHERE id = 1;                         -- without WHERE: every row

DELETE FROM books WHERE id = 1;       -- without WHERE: every row
```

<div v-click class="rule bad">An <code>UPDATE</code> or <code>DELETE</code> with no <code>WHERE</code> changes <b>every row</b>. <code>RETURNING</code> saves a second query to find out the new id.</div>

---
layout: jessie
mascot: "thinking|coding|happy|celebrating"
say: "A JOIN answers a real question.|Match each book to its author.|Rows from two tables, side by side.|The foreign key does the matching."
clicks: 3
---

<div class="s-head"><div class="j-kicker">03 · SQL</div><h1 class="j-title">JOIN: two tables, <span class="j-hl">one answer</span></h1></div>

```sql
SELECT b.title, a.name
FROM books b
JOIN authors a ON a.id = b.author_id
ORDER BY b.title;
```

<div v-click class="tbl sm">

| title | name |
|---|---|
| Dune | Frank Herbert |
| Dune Messiah | Frank Herbert |
| Solaris | Stanislaw Lem |

</div>

<div v-click class="note">Every book next to its author. <code>b</code> and <code>a</code> are short names (aliases). <code>ON</code> says which columns match.</div>

---
layout: jessie
mascot: "thinking|startled|happy"
say: "Delete a parent that has children.|The foreign key refuses.|That refusal is a feature."
clicks: 2
transition: jump
---

<div class="s-head"><div class="j-kicker">03 · SQL</div><h1 class="j-title">The key <span class="j-hl">refuses</span></h1></div>

```sql
DELETE FROM authors WHERE id = 1;     -- Frank Herbert still has books
```

<div v-click class="j-term">
<div class="j-term-bar"><i /><i /><i /><span>Neon · SQL Editor</span></div>
<pre class="j-term-body" style="margin:0;font-size:18px;line-height:1.45;padding:8px 14px;color:var(--red)">ERROR: update or delete on table "authors" violates foreign
key constraint "books_author_id_fkey" on table "books"</pre>
</div>

<div v-click class="rule">No book is left pointing at an author who is gone. The same family of errors for the other constraints: <code>books_title_check</code>, <code>books_slug_check</code>, <code>books_slug_key</code>.</div>

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">03 · Indexes</div><h1 class="j-title">An index is a sorted <span class="j-hl">shortcut</span></h1></div>

<div class="pts">

- Without an index, `WHERE slug = 'dune'` reads every row. With one, it jumps to the row.
- A **primary key** and a **`UNIQUE`** constraint create one for you.
- Add one on columns you often **filter or join on**: `CREATE INDEX ON books (author_id);`

</div>

<div v-click class="rule bad">Do not index everything. Every index makes every write slower, because it must be updated too.</div>

---
layout: jessie
mascot: none
clicks: 3
---

<div class="s-head"><div class="j-kicker">03 · Transactions</div><h1 class="j-title">All or <span class="j-hl">nothing</span></h1></div>

```sql {1|2-3|4}
BEGIN;
INSERT INTO authors (name) VALUES ('Brand New Author');
INSERT INTO books (title, slug, author_id) VALUES ('X', 'dune', 2);  -- fails
ROLLBACK;                         -- the new author is gone too
-- COMMIT;                        -- would make both permanent
```

<div v-click class="pts sm">

- Two writes that must succeed **together** go inside `BEGIN` … `COMMIT`. If anything fails, `ROLLBACK` leaves nothing behind.
- In `pg`: take **one client** from the pool, run the statements on it, release it.

</div>

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">04 · Node</div><h1 class="j-title">A pool, <span class="j-hl">not a connection per request</span></h1></div>

```ts
import pg from "pg";

// One pool for the whole program
export const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
```

<div class="pts">

- Opening a connection is slow and the server allows only so many. A **pool** keeps a few open and lends them out.
- `pool.query(...)` borrows one, runs the query, returns it. `pool.connect()` borrows one for a **transaction**.
- The connection string lives in `.env` as `DATABASE_URL`, never in the code.

</div>

<div v-click class="rule bad">A new client per request exhausts the connections fast. Everything hangs.</div>

---
layout: jessie
mascot: none
clicks: 0
---

<div class="s-head"><div class="j-kicker">04 · Node</div><h1 class="j-title">The environment, <span class="j-hl">again</span></h1></div>

```bash
# .env          (never committed: the real string from Neon)
DATABASE_URL=postgresql://nino:a8F...@ep-...-pooler.neon.tech/neondb?sslmode=verify-full

# .env.example  (committed: the shape, no real values)
DATABASE_URL=postgresql://USER:PASSWORD@HOST-pooler.neon.tech/neondb?sslmode=verify-full
```

```json
"db:migrate": "tsx --env-file=.env src/db/migrate-cli.ts"
```

<div class="pts sm">

- **Neon** runs PostgreSQL in the cloud, free: nothing to install. Copy the string from **Connect**, with connection pooling on.
- `sslmode=verify-full`: encrypted, and the server's identity is checked. The data travels over the internet.

</div>

---
layout: jessie
mascot: "thinking|startled|startled|laughing"
say: "Parameterized queries.|Glue strings, and the client writes your SQL.|One quote breaks out.|Pass values separately."
clicks: 3
transition: jump
---

<div class="s-head"><div class="j-kicker">05 · Parameterized queries</div><h1 class="j-title">The client writes <span class="j-hl">your SQL</span></h1></div>

<div class="cols">
<div class="pn bad">

#### Concatenation

```ts
const slug = "nope' OR '1'='1";
pool.query(
  `SELECT title FROM books
   WHERE slug = '${slug}'`
);
```

</div>
<div class="pn good">

#### Parameterized

```ts
pool.query(
  "SELECT title FROM books WHERE slug = $1",
  [slug],
);
```

</div>
</div>

<div v-click class="tbl sm">

| | Rows returned |
|---|---|
| string concatenation | **every book** (3) |
| parameterized | none (0) |

</div>

<div v-click class="rule bad">The value is data, never part of the SQL text. Every value goes in through <code>$1</code>, <code>$2</code>. Never build SQL with <code>+</code> or a template string.</div>

---
layout: jessie
mascot: none
clicks: 3
---

<div class="s-head"><div class="j-kicker">06 · The repository</div><h1 class="j-title">list and get: <span class="j-hl">real queries</span></h1></div>

<div class="tighter">

```ts {1-4|6-20|all}
const SELECT_BOOKS = `
  SELECT b.id, b.title, a.name AS author, b.slug
  FROM books b
  JOIN authors a ON a.id = b.author_id`;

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

</div>

<div v-click class="note">The API still takes and returns an <code>author</code> string. Underneath it is now a row in <code>authors</code>, found or created by name.</div>

---
layout: jessie
mascot: none
clicks: 5
---

<div class="s-head"><div class="j-kicker">06 · The repository</div><h1 class="j-title">create: a transaction, <span class="j-hl">released</span></h1></div>

<div class="cols">
<div class="tightest">

```ts {1-3|4-10|11-18|19-28|all}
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
```

</div>
<div v-click class="rule bad"><code>finally { client.release() }</code>: forget it and the pool runs dry. Everything hangs.</div>
</div>

---
layout: jessie
mascot: "thinking|coding|happy|celebrating"
say: "The routes do not change.|Only the repository passed to createApp does.|That is what session 5's structure was for.|One interface makes the swap safe."
clicks: 3
---

<div class="s-head"><div class="j-kicker">06 · The swap</div><h1 class="j-title">Only the <span class="j-hl">repository</span> changes</h1></div>

```ts
// index.ts: one line
// was: createApp({ books: createFileBookRepository(file) })
const app = createApp({ books: createPgBookRepository(pool) });
```

<div v-click class="pts sm">

- Leave one method out of `createPgBookRepository` and `npm run typecheck` refuses at once: *Property 'create' is missing in type … but required in type 'BookRepository'.*
- `pool.query<Book>(...)` tells the compiler what to expect. It is **not a check**: the database knows nothing about `Book`. A column renamed in a migration still compiles.

</div>

<div v-click class="rule">Retire the file repository and its check script together: one source of truth.</div>

---
layout: jessie
mascot: "thinking|startled|celebrating"
say: "The same twenty requests, again.|The file kept one.|PostgreSQL keeps all twenty!"
clicks: 2
---

<div class="s-head"><div class="j-kicker">06 · The payoff</div><h1 class="j-title">Same test, <span class="j-hl">different repository</span></h1></div>

<TwentyRequests />

---
layout: jessie
mascot: none
clicks: 0
---

<div class="s-head"><div class="j-kicker">Watch out</div><h1 class="j-title">The usual <span class="j-hl">mistakes</span></h1></div>

<div class="tbl sm">

| Mistake | Why it hurts | Fix |
|---|---|---|
| a new connection per request | exhausts the pool | one shared `Pool` |
| string-concatenated SQL | injection | `$1`, `$2` everywhere |
| timestamps as text or without time zone | wrong across zones | `timestamptz` |
| no foreign keys "for flexibility" | orphaned rows | always `REFERENCES` |
| many-to-many in a comma-separated column | no integrity | junction table |
| no `client.release()` after a transaction | the pool runs dry | `finally` |
| a password or connection string in code | leaked secret | `process.env.DATABASE_URL` |
| treating `query<Book>` as proof | compiles, still wrong | the schema is the truth |

</div>

---
layout: jessie
mascot: "coding|coding|coding|coding|coding|happy"
say: "Your homework!|Design your schema: two tables, keys, one constraint.|Commit it as migrations.|Replace the file repository with real queries.|The database URL comes from .env.|That is what done looks like."
clicks: 5
---

<div class="s-head"><div class="j-kicker">Homework</div><h1 class="j-title">Real <span class="j-hl">tables</span></h1></div>

<Checklist
  :items="[
    'Design your schema: two tables, keys, one constraint',
    'Commit it as migrations: they build an empty database',
    'Replace the file repository: parameterized everywhere',
    'DATABASE_URL from .env; entry in .env.example',
    'Retire the file repository and its check script. Push it',
  ]"
  title="acceptance"
  terminal="$ npm run db:migrate
applied: 001_create_tables.sql
$ npx tsx scripts/twenty.ts
statuses: 201
stored: 20 of 20
$ npm run typecheck   (clean)"
/>

---
layout: jessie
mascot: "thinking|laughing|laughing|laughing|laughing|laughing|celebrating"
say: "Think you know?|Myth one…|Myth two…|Myth three…|Myth four…|Myth five…|Six myths, busted!"
clicks: 6
transition: jump
---

<div class="s-head"><div class="j-kicker">Watch out</div><h1 class="j-title">Six myths, busted</h1></div>

<FlipCards
  :cards="[
    { myth: '“A JSON file is fine for a small app.”', truth: 'Until two requests overlap. Then writes vanish.' },
    { myth: '“I will sanitize the input myself.”', truth: 'Use parameters. Escaping by hand always misses a case.' },
    { myth: '“Foreign keys slow me down.”', truth: 'They stop orphaned rows. Skipping them is how data rots.' },
    { myth: '“Store tags as a comma list.”', truth: 'It looks fine, then breaks. Use a junction table.' },
    { myth: '“query<Book> checks the rows.”', truth: 'It only tells the compiler what to expect.' },
    { myth: '“Index every column.”', truth: 'Each index slows every write. Index what you filter or join on.' },
  ]"
/>

---
layout: jessie
mascot: none
clicks: 1
---

<Finale>
  <div class="s-finale">
    <div>
      <div class="j-kicker">Checkpoint</div>
      <h1 class="j-title">You made it! <span class="j-hl">Session 7</span> ✓</h1>
      <ul>
        <li>Push your schema and repository; post in <b>#homework</b> as <code>S7</code></li>
        <li>Stuck? Tag me: <code>@Jessie</code></li>
        <li class="j-green">Next: authentication (run the install check first)</li>
      </ul>
    </div>
    <Mascot pose="celebrating" :size="440" />
  </div>
</Finale>
