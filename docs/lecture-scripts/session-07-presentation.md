# Session 7 presentation script: PostgreSQL and Real Persistence

**Tuesday 8 December, 20:00 · up to 90 minutes · the deck: `presentations/sessions/07-postgresql-and-real-persistence`**
**Pinned sentence:** *The ORM will faithfully execute your bad schema.*
> **The payoff of the whole structure.** In session 5 you passed the store into `createApp`. Today you swap the store, and no route changes. Let the "twenty requests" moment land. It is the point of the session.

**This is Part 1: the presentation.** You only explain. You show the slides, and where a slide has code, you explain what the code does. You type nothing. The live coding demonstrations come later, in Part 2: [session-07-coding.md](session-07-coding.md).

---

## How to read this script

| You see | It means |
|---|---|
| *Text in italics* | **Say this out loud**, word for word. Everything else is an instruction to you. |
| **SLIDE 5** | Go to that slide. The number is in the bottom right of the deck. |
| **CLICK** | Press the right arrow once. The next item appears. |
| **EXPLAIN THE CODE** | The code is on the slide (or in the finished file). Explain it line by line from the italic text. The code is repeated here so you can read along. |
| **DEEP DIVE · CORE** | A deeper explanation of the topic. Say it. |
| **DEEP DIVE · IF TIME** | An even deeper layer. Say it only if you are on schedule. |
| **IF A STUDENT ASKS** | A ready answer to a common question. Read it only if somebody asks. |
| **ASK** | Ask the room, then count to five in your head. |

**Rules for nerves.** Speak slowly. Every italic paragraph is short on purpose: one paragraph is one breath. You may read. If you lose your place, say *"let me look at my notes for a second"* and look.

**Order of the day.** 1. Present slides 1 to 25. 2. Do the coding session (Part 2). 3. Finish with slides 26 to 29 (homework, checkpoint).

**Time.** The presentation has no fixed length. With the deep dives it takes roughly 45 to 60 minutes. Drop every **IF TIME** block when you are behind.

## Before the presentation

- [ ] Deck open: `cd presentations`, then `node scripts/run.mjs dev 7`, open the address it prints, press **F** for full screen.
- [ ] Discord: voice channel joined, screen share working, text channel open on a second screen.

## The slides in this part

| Slide | Topic |
|---|---|
| 1 | Cover |
| 2 | What we'll do |
| 3 | "Is a JSON file a database?" |
| 4 | The file store, under load |
| 5 | Four limits of a file |
| 6 | Tables, rows, columns |
| 7 | Types worth knowing |
| 8 | Keys: primary and foreign |
| 9 | Constraints: the database refuses |
| 10 | Relationships: one-to-many |
| 11 | Many-to-many: a junction table |
| 12 | schema.sql, in full |
| 13 | Reading: SELECT |
| 14 | Writing: INSERT, UPDATE, DELETE |
| 15 | JOIN: two tables, one answer |
| 16 | The key refuses |
| 17 | An index is a sorted shortcut |
| 18 | All or nothing |
| 19 | A pool, not a connection per request |
| 20 | The environment, again |
| 21 | The client writes your SQL |
| 22 | list and get: real queries |
| 23 | create: a transaction, released |
| 24 | Only the store changes |
| 25 | Same test, different store |
| 26 | The usual mistakes |
| 27 | Homework (the checklist on screen) |
| 28 | Six myths, busted |
| 29 | Checkpoint |

---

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

## SLIDE 3 · "Is a JSON file a database?"

*A question. Is a JSON file a database?*

**ASK** Wait.

**CLICK** *Nope.*

**CLICK** *Let us break it first, then explain why.*

## SLIDE 4 · The file store, under load

**THE CODE ON THE SLIDE** (exactly what the slide shows; read it from here, then explain it):

```ts
// Twenty POST /books requests, sent at the same moment (Promise.all)
const statuses = await Promise.all(
  Array.from({ length: 20 }, (_, i) => post({ title: `Book ${i + 1}` })),
);
```

*Here is a script. It sends twenty post requests, all at the same moment, with Promise dot all.*

*And then it counts how many were stored.*

**CLICK** *Every request said created. Two hundred one. But stored: one of twenty. The file holds one book.*

**CLICK** *All twenty handlers read the same old file. Each added one book. And the last write wiped out the rest. This is session two's event loop, interleaving real work.*

*We will run this live in a moment. First, why a database.*

**DEEP DIVE · CORE** *Let me explain exactly how the data is lost, step by step, because it is the heart of this session.*

*Each request does three things: read the whole file, add its book to the list in memory, and write the whole list back. Each step takes time, and while one request waits for the file, the event loop starts another request.*

*So twenty requests arrive together. All twenty read the file, and all see the same empty list. Each one adds its own single book to its own copy of the list. Then each one writes back its list, which contains exactly one book. The first write saves one book. The second write replaces the file with a different list with one book. And so on. The last writer wins, and the file ends with one book. Nineteen books are lost.*

*And every request answered two oh one. Every client was told: created. Nobody knows that the data is gone. That is the worst kind of bug: silent data loss.*

*It is not a bug in Node. It is a fact about reading a whole file, changing it, and writing it back, when several things happen at the same time. A database is built to solve this.*

**EXPLAIN THE CODE**

**FULL VERSION, for your notes only.** The slide shows just the essential part, which is the block above.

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

*Base is the address of the server. It can be overridden by an environment variable, otherwise localhost three thousand.*

*Then twenty requests. Array dot from with an object that has length twenty creates an array of twenty empty slots. The second argument is a function that runs for each slot: underscore for the unused value, and i for the index, from zero to nineteen. For each slot I send a fetch: a post to slash books, with a JSON header, and a JSON body: a book with the title Book, number i plus one, an author, and a slug book dash number. Dot then takes only the status number from the response. So I get twenty promises, each resolving to a status.*

*Promise dot all waits for all twenty, which were started at the same moment. Statuses is the array of twenty status numbers.*

*Then I fetch the list of books and parse the JSON. As, in curly brackets, is a type assertion for the result: I say it is a list of objects with a slug. Here it is fine, because it is a demo script.*

*Then two prints. First, the distinct statuses: new Set of statuses removes duplicates, and the three dots turn it back into an array, and join makes it text. So if all twenty were two oh one, it prints just 201. Second: how many of the stored books have a slug starting with book dash. That is the count of stored books out of twenty.*

**CLICK** *(slide 4)* *All twenty handlers read the same old file. Each added one book. The last write wiped out the rest. This is session two, the event loop, interleaving real work.*

**ALSO ON THE SLIDE** (terminal or output; it appears after the clicks, so do not read it before the room has had a chance to guess):

```text
statuses: 201            every request said "created"
stored:   1 of 20        the file holds ONE book
```

## SLIDE 5 · Four limits of a file

*Four limits of a file.*

*One: every save rewrites the whole file. One book changed, ten thousand written.*

*Two: overlapping requests lose writes. You just saw it.*

*Three: a crash mid-write leaves a broken file. Half a JSON document does not parse.*

*Four: no way to ask a question. To find one book, you load all of them.*

**CLICK** *A database gives you safe concurrent writes, querying without loading everything, rules that refuse bad data, and surviving a crash.*

**DEEP DIVE · CORE** *What is a database, really?*

*A database is a separate program, a server, whose only job is to store data safely and answer questions about it. Your Node program does not touch the data files. It sends requests to the database server over the network, even if it is on the same computer, and the database answers. PostgreSQL is one of the most respected databases in the world. It is free, open source, and over thirty years old.*

*It is a relational database. Relational means the data lives in tables, with rows and columns, and the tables are related to each other. You talk to it in a language called SQL, structured query language.*

*The key promises: it handles many clients at the same time, without losing data. It can find one row among millions using an index, without reading everything. It enforces rules about the data. And it writes to disk in a way that survives a crash: if the power fails in the middle of a write, either the write fully happened, or it did not happen at all.*

*That is limit number two, live. A file cannot do this safely.*

---

## SLIDE 6 · Tables, rows, columns

*Tables, rows, columns.*

*A table is one kind of thing. Books. A row is one book. A column is one fact about every book, with one type.*

*Every column has a type. The database refuses a value of the wrong type.*

**CLICK** *One table per noun. If you are tempted to put two things in one table, you want two tables.*

**DEEP DIVE · CORE** *Think of a spreadsheet. A table is one sheet. The columns are the headings at the top, each with a fixed type: text, whole number, date. Each row below is one record.*

*But unlike a spreadsheet, the database enforces the types and the rules. You cannot put the word banana in a number column. And you can ask questions across many sheets at once, which we do with a join.*

*Why one table per noun? Because mixing two kinds of things in one table causes repetition and mistakes. If the book table also holds the author's name and birth year, and an author has ten books, you store the same name ten times. If it changes, you must update ten rows, and you will forget one. Putting authors in their own table, and pointing to them, solves it.*

## SLIDE 7 · Types worth knowing

*Types worth knowing.*

*Text, for names, titles, slugs. Integer, for counts and ids. Boolean for yes or no. Numeric with two decimals for money, never float for money. And timestamp with time zone, for any point in time. Always with time zone.*

**CLICK** *The one rule: never store time as text, and never without a time zone.*

**DEEP DIVE · CORE** *A few details.*

*Text. In PostgreSQL, text holds any length of text. You do not need to guess a maximum length, like in some other databases.*

*Integer holds whole numbers up to about two billion. For bigger, there is big integer.*

*Numeric for money, with exact decimals. Floating point numbers, like in JavaScript, cannot represent some decimals exactly. Zero point one plus zero point two is not exactly zero point three. For money, a tiny error is unacceptable. So we use numeric, which is exact.*

*Timestamp with time zone. It stores a moment in time, internally in UTC, the universal time. When you read it, it can be shown in any time zone. A timestamp without a time zone is just a clock reading with no meaning: is it Tbilisi time, or London time? You will get wrong answers when two places are involved. The rule is simple: always use timestamp with time zone. We write it as timestamptz.*

## SLIDE 8 · Keys: primary and foreign

**THE CODE ON THE SLIDE** (exactly what the slide shows; read it from here, then explain it):

```sql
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

*Keys.*

**CLICK** *A primary key identifies one row. It is unique and never empty.*

**CLICK** *A foreign key points at a row in another table. It is how tables are linked. And referential integrity means: a foreign key must point at something that exists. No book points at an author who is gone.*

**DEEP DIVE · CORE** *The primary key is the identity of a row. Like a passport number. No two rows have the same, and it is never empty. It is how everything else refers to the row. In our tables it is a column called id, a whole number that the database assigns itself, one, two, three.*

*A foreign key is a column that holds the primary key of another table's row. In the books table, author id holds the id of a row in the authors table. That is the link. We say: references authors. The database then guarantees that the link is valid: you cannot save a book with an author id that does not exist, and you cannot delete an author that still has books. That guarantee is called referential integrity.*

*Without it, your data rots slowly. Books pointing at deleted authors. Orders pointing at users who do not exist. You discover it months later, when a page crashes. A foreign key makes it impossible.*

## SLIDE 9 · Constraints: the database refuses

**THE CODE ON THE SLIDE** (exactly what the slide shows; read it from here, then explain it):

```sql
title      text NOT NULL,                       -- a value is required
slug       text NOT NULL UNIQUE,                -- no two rows share it
CHECK (length(title) > 0),                      -- a rule about the value
slug       text CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),   -- a regex rule
created_at timestamptz NOT NULL DEFAULT now()   -- filled in if you omit it
```

*Constraints. The database refuses bad data.*

**CLICK** *Not null: a value is required. Unique: no two rows share it. Check: a rule about the value. Check length of title greater than zero. And a regex rule for the slug. Created at: a default of now.*

**CLICK** *The point: the database refuses bad data even when your code forgets. Session eight relies on unique for email addresses.*

**DEEP DIVE · CORE** *A constraint is a rule that the database enforces on every write.*

*Not null means the column must have a value. Unique means no two rows may have the same value in that column. A check is a condition that must be true, for example the length of the title is greater than zero. A default is the value used when you do not provide one, for example now for the creation time.*

*Why repeat rules that your code already checks with Zod? Because your code is not the only way data enters. A script, a colleague with a SQL client, a bug in another service. The database is the last line of defence. Rules in the database cannot be forgotten and cannot be bypassed. We call this defence in depth.*

## SLIDE 10 · Relationships: one-to-many

*One-to-many.*

*One author, many books. The foreign key lives on the many side: books dot author id. This is the most common relationship there is.*

**CLICK** *And what it cannot be: an author's books cannot be a column in authors holding a list. A cell holds one value.*

*Rule of thumb: ask, how many of X does one Y have? The foreign key goes on the table with many.*

## SLIDE 11 · Many-to-many: a junction table

**THE CODE ON THE SLIDE** (exactly what the slide shows; read it from here, then explain it):

```sql
-- a book can have many tags, a tag can be on many books
CREATE TABLE book_tags (
  book_id integer NOT NULL REFERENCES books (id),
  tag_id  integer NOT NULL REFERENCES tags (id),
  PRIMARY KEY (book_id, tag_id)
);
```

*Many-to-many. A book can have many tags. A tag can be on many books.*

*The only way is a junction table, with two foreign keys.*

**CLICK** *Never store tags as a comma list in one column. It looks convenient and breaks fast. No integrity, no search, no counting.*

**DEEP DIVE · IF TIME** *A junction table has one row for each pair. To say that book seven has the tag classic, you add a row with book id seven and tag id two. A book with three tags has three rows. A tag on five books has five rows.*

*Both columns are foreign keys, so both sides must exist. And the pair is usually the primary key, so you cannot add the same tag twice to the same book.*

*Why not a comma-separated list, like classic comma scifi? Because you cannot ask the database for all books tagged classic, without parsing text in every row. You cannot count tags. You cannot make sure a tag exists. And renaming a tag means rewriting every row. The junction table makes all of these simple.*

## SLIDE 12 · schema.sql, in full

*Now we design a schema together. I share a blank file.*

*For the demo: a book has a title, a slug, and one author. An author has a name, and can have many books.*

**ASK** *What tables do we need? What goes in each?* Let two students disagree. Adjudicate openly. The arguing is the lesson.

*Include a unique or a check constraint.*

**EXPLAIN THE CODE**

**The code to explain:**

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

*Line one and two. Drop table if exists removes a table, if it is there, so I can run the file again and again. I drop books first, because books depends on authors. You must drop the dependent table first.*

*Create table authors. A table with two columns.*

*Id: integer, generated always as identity, primary key. Generated always as identity means the database creates the number itself, one, two, three, automatically. You never write it. Primary key means it identifies the row, unique and not empty.*

*Name: text, not null, unique. Required, and no two authors with the same name.*

*Create table books. Seven things.*

*Id, the same as before.*

*Title: text, not null, and a check: the length of the title is greater than zero. So an empty title is refused by the database.*

*Slug: text, not null, unique, and a check with the tilde operator. In PostgreSQL, the tilde means: matches this regular expression. It is the same slug pattern from session six. So the database repeats the rule from our Zod schema.*

*Author id: integer, not null, references authors of id. That is the foreign key. This column holds the id of a row in authors. And the database checks that it exists.*

*Created at: timestamp with time zone, not null, default now. If I do not provide a time, the database writes the current moment.*

*Read it out. The foreign key lives on the many side. Timestamp with time zone, never text, for a time. And the database repeats the slug rule, so it refuses bad data even when the code forgets.*

**CLICK** *The drop table lines are there because in development the data is fake. Real data would need a migration.*

**IF A STUDENT ASKS** *"What is a migration?"*

*A script that changes an existing database from one structure to the next, while keeping the data. For example, adding a column to a table that already has thousands of rows. In production you never drop and recreate. Migrations are a topic for later, and tools like Prisma and Drizzle help with them.*

---

## SLIDE 13 · Reading: SELECT

**THE CODE ON THE SLIDE** (exactly what the slide shows; read it from here, then explain it):

```sql
SELECT id, title, slug        -- which columns
FROM books                    -- which table
WHERE author_id = 1           -- which rows
ORDER BY title                -- in what order
LIMIT 20;                     -- how many
```

**CLICK** *Select the columns you want.*

**CLICK** *From which table.*

**CLICK** *Where: which rows.*

**CLICK** *Order by: in what order.*

**CLICK** *Limit: how many.*

*Five clauses, and you can ask a database almost any question.*

**DEEP DIVE · CORE** *SQL reads almost like English. Select id, title, slug: which columns I want. From books: from which table. Where author id equals one: only the rows that satisfy this condition. Order by title: sorted by title. Limit twenty: at most twenty rows.*

*The clauses always come in this order: select, from, where, order by, limit. Everything after select is optional except from.*

*Where can use comparisons: equals, greater than, and combinations with and, or, not. And there are helpers like like for text patterns, and in for a list of values.*

*Notice that SQL says what you want, not how to get it. The database decides the best way. That is called declarative, and it is why SQL has lasted fifty years.*

## SLIDE 14 · Writing: INSERT, UPDATE, DELETE

**THE CODE ON THE SLIDE** (exactly what the slide shows; read it from here, then explain it):

```sql
INSERT INTO books (title, slug, author_id)
VALUES ('Dune', 'dune', 1)
RETURNING id, title;                  -- gives the new row back

UPDATE books
SET title = 'Dune (revised)'
WHERE id = 1;                         -- without WHERE: every row

DELETE FROM books WHERE id = 1;       -- without WHERE: every row
```

*Writing.*

*Insert adds rows. Update changes rows. Delete removes rows.*

**CLICK** *And one trick: returning. Insert, with returning id, gives you back the new row's id in the same query.*

*Always put a where on update and delete. Without it, you change or delete every row.*

**DEEP DIVE · CORE** *Insert into books, the list of columns, values, and the list of values. If a column has a default, or the database fills it, like the id, you leave it out.*

*Update books set title equals something where id equals one. Set says what to change. Where says which rows. Forget the where, and every row in the table changes. That is a classic disaster. Always type the where first, then the set.*

*Delete from books where id equals one. Same warning.*

*And returning is a PostgreSQL feature that saves a trip. After an insert, you usually need the new id. Instead of inserting and then asking, you write returning id at the end, and the database sends back the id of the row it just created, in the same answer.*

**EXPLAIN THE CODE**

**NOT ON THE SLIDE.** Type it live, or just say it.

```ts
import pg from "pg";

// One pool for the whole program, not one connection per request.
export const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
```

*Import pg. Then I create a new pool, with one option: the connection string, read from the environment. The pool is exported, so other files can import it. This is the only place where connections are created.*

*Nothing connects yet. The pool opens connections lazily, when the first query runs.*

**EXPLAIN THE CODE**

**NOT ON THE SLIDE.** Type it live, or just say it.

```ts
import { readFile } from "node:fs/promises";
import path from "node:path";
import { pool } from "./db";

const sql = await readFile(path.join(import.meta.dirname, "..", "schema.sql"), "utf-8");
await pool.query(sql);
console.log("schema applied");
await pool.end();
```

*This script applies the schema without needing the psql program.*

*It reads the text of schema dot sql, built from this file's own folder. Pool dot query sends that SQL text to the database, which runs all the statements in it. Then I print a message. And pool dot end closes all the connections. Without it, the script would not end, because open connections keep the program alive.*

**EXPLAIN THE CODE**

**NOT ON THE SLIDE.** Type it live, or just say it.

```sql
INSERT INTO authors (name) VALUES ('Frank Herbert'), ('Stanislaw Lem');
INSERT INTO books (title, slug, author_id) VALUES ('Dune', 'dune', 1), ('Dune Messiah', 'dune-messiah', 1), ('Solaris', 'solaris', 2);
```

*The first statement adds two authors. I name the column, name, and give two rows of values, separated by a comma. The id is not written: the database generates it, so Frank Herbert is one, and Stanislaw Lem is two.*

*The second adds three books. The columns are title, slug, and author id. Dune and Dune Messiah point to author one. Solaris points to author two. The foreign key checks that those authors exist. Created at is not written: its default is now.*

## SLIDE 15 · JOIN: two tables, one answer

*A join. Two tables, one answer.*

*Select title and name. From books. Join authors on authors dot id equals books dot author id.*

**CLICK** *Each book appears next to its author's name.*

**CLICK** *The join follows the foreign key.*

**CLICK** *One join is enough for today.*

**DEEP DIVE · CORE** *Our data lives in two tables, but a question often needs both: the title of the book, and the name of its author. A join combines rows from two tables, matching them on a condition.*

*From books b join authors a on a dot id equals b dot author id. B and a are short names, aliases, for the two tables, so I do not repeat the long names. The word on introduces the matching rule: take each book, and find the author whose id equals the book's author id. The result is one row per book, with the columns from both tables side by side.*

*A book with no author would not appear, because there is nothing to match. In our schema, every book has an author, because the foreign key is not null.*

**EXPLAIN THE CODE**

**The code to explain:**

```sql
SELECT b.title, a.name
FROM books b
JOIN authors a ON a.id = b.author_id
ORDER BY b.title;
```

*Select the book's title and the author's name. From books, called b. Join authors, called a, matching rows where the author's id equals the book's author id. Order by title.*

## SLIDE 16 · The key refuses

**THE CODE ON THE SLIDE** (exactly what the slide shows; read it from here, then explain it):

```sql
DELETE FROM authors WHERE id = 1;     -- Frank Herbert still has books
```

**CLICK** *That refusal is a feature. No book is left pointing at an author who is gone.*

**CLICK** *The same family of errors for the other constraints: books title check, books slug check, books slug key.*

---

## SLIDE 17 · An index is a sorted shortcut

*Indexes. One paragraph.*

*An index is a sorted shortcut to rows. It is used by columns you filter or join on. A primary key and a unique constraint create one for you.*

**CLICK** *Do not index everything. Each index slows every write. Index what you filter or join on.*

**DEEP DIVE · IF TIME** *Imagine looking for a name in a phone book. If the names are in alphabetical order, you can jump to the right page. If they are in random order, you must read every line. An index is that alphabetical order, kept up to date by the database.*

*Without an index, a query like where slug equals dune reads every row in the table. With ten rows, nobody notices. With ten million, it takes seconds. With an index on slug, it jumps straight to the row.*

*The cost: every insert, update, and delete must also update the index. So an index makes reads faster and writes slower, and uses space. Index the columns you search or join by often, not everything.*

## SLIDE 18 · All or nothing

**THE CODE ON THE SLIDE** (exactly what the slide shows; read it from here, then explain it):

```sql
BEGIN;
INSERT INTO authors (name) VALUES ('Brand New Author');
INSERT INTO books (title, slug, author_id) VALUES ('X', 'dune', 2);  -- fails
ROLLBACK;                         -- the new author is gone too
-- COMMIT;                        -- would make both permanent
```

*Transactions. One paragraph.*

**CLICK** *Two writes that must succeed together go between begin and commit.*

**CLICK** *If anything fails, rollback leaves nothing behind. In pg, that means taking one client from the pool, running the statements on it, and releasing it.*

**DEEP DIVE · CORE** *A classic example: moving money. Take a hundred from account A, and add a hundred to account B. If the program crashes after the first step, the money has vanished. A transaction makes both steps one unit: all or nothing.*

*You write begin, then the statements, then commit. If anything goes wrong, you write rollback, and the database undoes everything since begin, as if it never happened. During the transaction, other users do not see half-done changes.*

*In our app, creating a book can mean two writes: insert the author, if new, and insert the book. If the second fails, we do not want a leftover author. A transaction guarantees it.*

**EXPLAIN THE CODE**

**NOT ON THE SLIDE.** Type it live, or just say it.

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

*First I print the list of authors. Then I try to create a book with a brand new author, Brand New Author, but with a slug that already exists, dune. The first insert, the author, will succeed. The second insert, the book, will fail, because the slug must be unique.*

*In the catch, I print the error message. Then I print the authors again.*

*If there were no transaction, Brand New Author would be left in the table, an author with no books. With the transaction, the failure triggered the rollback, and the author insert was undone.*

## SLIDE 19 · A pool, not a connection per request

**THE CODE ON THE SLIDE** (exactly what the slide shows; read it from here, then explain it):

```ts
import pg from "pg";

// One pool for the whole program
export const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
```

*Connecting from Node. The pg package.*

*Use a pool. One pool for the whole program, not one connection per request. A new connection per request exhausts the database.*

**DEEP DIVE · CORE** *Opening a connection to a database takes time, and the database can only handle a limited number of connections at once. If each web request opened a new connection, a busy server would soon exceed the limit.*

*A pool is a small set of connections, opened once, and shared. When your code runs a query, it borrows a connection, uses it, and gives it back automatically. The next query reuses it. By default the pg pool keeps up to ten connections. Requests wait for a free one if all are busy.*

*So: one pool for the whole program, created once at startup, in one file, imported everywhere.*

## SLIDE 20 · The environment, again

**THE CODE ON THE SLIDE** (exactly what the slide shows; read it from here, then explain it):

```bash
# .env            (never committed)
DATABASE_URL=postgres://user:password@localhost:5432/books

# .env.example    (committed: names, no real values)
DATABASE_URL=postgres://user:password@localhost:5432/books
```

```json
"db:init": "tsx --env-file=.env src/init-db.ts"
```

*The connection string goes in the environment. Database URL. Never in the code. It goes in dot env, which dot gitignore already covers, and an entry goes in dot env dot example, with no real password.*

**DEEP DIVE · CORE** *Let us read a connection string: postgres colon slash slash user colon password at localhost colon five four three two slash books.*

*Postgres: the protocol. User and password: the login. At localhost: the computer where the database runs. Five four three two: the port, the default for PostgreSQL. And slash books: the name of the database. It is one text that holds everything a program needs to connect.*

*It contains a password, so it is a secret: it lives in dot env and never in Git, exactly as in session one.*

---

## SLIDE 21 · The client writes your SQL

**THE CODE ON THE SLIDE** (exactly what the slide shows; read it from here, then explain it):

```ts
const slug = "nope' OR '1'='1";
pool.query(
  `SELECT title FROM books
   WHERE slug = '${slug}'`
);
```

```ts
pool.query(
  "SELECT title FROM books WHERE slug = $1",
  [slug],
);
```

*Now the scary part. SQL injection.*

**EXPLAIN THE CODE**

**NOT ON THE SLIDE.** Type it live, or just say it.

```ts
const evil = "nope' OR '1'='1";
await run("injection: string concatenation", `SELECT title FROM books WHERE slug = '${evil}'`);
await run("injection: parameterized", "SELECT title FROM books WHERE slug = $1", [evil]);
```

*Evil is a text that an attacker could type into a form field. Look at it: nope, then a single quote, then OR, then a quote, one, a quote, equals, a quote, one. The attacker wrote it to break out of the quotes in my query.*

*The first call builds the SQL by gluing the text into a template string. After the substitution, the query is: select title from books where slug equals quote nope quote, OR, quote one quote equals quote one quote. The first quote of the attacker's text closed my quote. And then OR one equals one became part of the query itself. One equals one is always true. So the condition is true for every row. The query returns every book.*

*The second call uses a placeholder, dollar one, and passes the value separately as a parameter. The database receives the SQL text and the value as two different things. It never mixes them. The value is only ever data. The whole evil text is compared to the slug as one string. No book has that slug, so none is returned.*

*Run is a small helper that calls pool dot query and prints the rows.*

**CLICK** *Concatenation: the value became part of the SQL text. The attacker's text turned into a condition that is always true. Every book returned.*

**CLICK** *Parameterized: the value is data, never part of the SQL text. None returned.*

**CLICK** *Pass values separately. Dollar one, dollar two. Never build SQL with plus or a template string.*

*This demo should feel slightly alarming. It is. It is also the most common way real sites get broken.*

**DEEP DIVE · CORE** *Imagine something worse than returning all the books. With the same trick, an attacker can add semicolon and a second statement, for example drop table users. Or read data from other tables, like passwords. All from a single text box in your form. This attack has been used to steal millions of records from big companies. It has been well known for twenty-five years, and it still happens, always for the same reason: somebody glued text into a query.*

*The cure is always the same: parameters. The database driver sends the query with its placeholders to the database first, and the values separately. The database has already decided what the query means before it sees the values. The values can never change the meaning. Not by quotes, not by anything.*

*So the rule has no exceptions. Never glue user data into SQL. Use dollar one, dollar two. Always.*

**IF A STUDENT ASKS** *"Can I escape the quotes myself?"*

*Please do not. Hand-written escaping always misses a case. Parameters are the only safe tool.*

---

## SLIDE 22 · list and get: real queries

**THE CODE ON THE SLIDE** (exactly what the slide shows; read it from here, then explain it):

```ts
const SELECT_BOOKS = `
  SELECT b.id, b.title, b.slug, a.name AS author
  FROM books b
  JOIN authors a ON a.id = b.author_id`;

async list() {
  const { rows } = await pool.query<Book>(`${SELECT_BOOKS} ORDER BY b.id`);
  return rows;
},
async get(id) {
  const { rows } = await pool.query<Book>(`${SELECT_BOOKS} WHERE b.id = $1`, [id]);
  return rows[0];
},
```

*Now the real store. The routes do not change. Only the store passed to create app does.*

**EXPLAIN THE CODE**

**FULL VERSION, for your notes only.** The slide shows just the essential part, which is the block above.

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

*First the types. I import the type Pool from pg, and Book and Store from my store file. This function must return a Store, with the same three methods as the file store.*

*Select books is a constant with the SQL text that I reuse: select the book's id, title, and slug, and the author's name, renamed with as author, so the property is called author, exactly like our Book type. From books, joined with authors. I keep it in one place so list and get use the same query.*

*List. Pool dot query runs the SQL. I append order by id. Query of Book is a generic: it tells the compiler that the rows are Books. The result has a property rows, an array. I destructure it and return the rows.*

*Get. The same query, with where b dot id equals dollar one. The dollar one is a placeholder: a hole that will be filled with the first value of the array I pass as the second argument: the id. This is a parameterized query. I explain why in the injection demo. It returns rows, and I return the first one, or undefined if there are none. Matching the Store interface, which says Book or undefined.*

*Create. This is the long one. It needs two inserts that must succeed together, so I use a transaction, and a transaction needs a single connection, not the pool at large. Pool dot connect borrows one client from the pool.*

*In the try block, I send begin. Then the first insert, the author. Insert into authors, the name, dollar one. Then on conflict, name, do update set name equals excluded dot name. This is called an upsert. If an author with that name already exists, which would violate the unique constraint, instead of failing, do a harmless update that sets the name to the same value. Excluded means: the row I tried to insert. The point of that odd update is to make the next part work: returning id gives me the id of the author, either the new one or the existing one.*

*Then the second insert, the book, with three placeholders: title, slug, and the author's id. The author's id comes from author dot rows at zero dot id. The exclamation mark is the non-null assertion: I know the row exists, because returning always gives a row here. Returning id gives me the new book's id.*

*Then commit, which makes both inserts permanent. And I return an object with the new book's id, and everything from the input, using the spread.*

*In the catch: if anything failed, send rollback, which undoes both inserts, and throw the error again so the route reports it.*

*In the finally block: client dot release. This always runs, whether it succeeded or failed. It gives the connection back to the pool. If I forget it, the pool slowly runs out of connections, and every request hangs.*

*Say what is new.*

*The API still takes and returns an author string. Underneath, it is now a row in authors, found or created by name.*

*List and get use the join from earlier. Every value goes in through dollar one, dollar two. Never into the string.*

**CLICK** *(on slide 22)* *List and get.*

**CLICK** *Create uses a transaction, because it does two inserts.*

## SLIDE 23 · create: a transaction, released

**THE CODE ON THE SLIDE** (exactly what the slide shows; read it from here, then explain it):

```ts
async create(input) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const author = await client.query(
      `INSERT INTO authors (name) VALUES ($1)
       ON CONFLICT (name) DO UPDATE SET name = EXCLUDED.name
       RETURNING id`, [input.author]);
    const book = await client.query(
      `INSERT INTO books (title, slug, author_id)
       VALUES ($1, $2, $3) RETURNING id`,
      [input.title, input.slug, author.rows[0].id]);
    await client.query("COMMIT");
    return { id: book.rows[0].id, ...input };
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();       // always
  }
}
```

*Look at the create function.*

*Begin. Insert the author, or find it. Insert the book. Commit. If anything fails, rollback, and throw. And in the finally block, release the client. Always.*

**CLICK** *(slide 23, step by step as the code highlights)*

**CLICK** *Forget the release, and the pool runs dry after a few requests. Everything hangs.*

## SLIDE 24 · Only the store changes

**THE CODE ON THE SLIDE** (exactly what the slide shows; read it from here, then explain it):

```ts
// server.ts: one line
// was: createApp({ store: createStore(file) })
const app = createApp({ store: createPgStore(pool) });
```

*Two TypeScript points.*

*One: pool dot query of Book tells the compiler what to expect. It is not a check. The database knows nothing about Book. A column renamed in schema dot sql would still compile.*

*Two: if I leave one method out of create pg store, the compiler refuses at once. That is what the Store interface was for.*

**EXPLAIN THE CODE**

**NOT ON THE SLIDE.** Type it live, or just say it.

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

*The imports: the app, the pool, and the new store. The old file store import is gone.*

*Then the port and listen, as before.*

**CLICK** *One line changed. Create pg store of pool, instead of create store of file. The routes did not change.*

**CLICK** *The Store interface makes the swap safe. If I forget create, typecheck says: property create is missing.*

**CLICK** *Session five's structure is what this was for.*

## SLIDE 25 · Same test, different store

**CLICK** *The file kept one.*

**CLICK** *PostgreSQL keeps all twenty. All twenty requests answered created. Same routes, same twenty dot ts. Only the store changed.*

*This is the point of the session.*

---

# SHOW THE REST AFTER THE CODING SESSION

*Stop here. Go to Part 2, the coding session. When the demonstrations are done, come back and show the slides below.*

## SLIDE 26 · The usual mistakes

*Mistakes for later. The three I say aloud: a new connection per request. String-concatenated SQL. And forgetting to release the client after a transaction.*

## SLIDE 27 · Homework (the checklist on screen)

*Your homework. About an hour. Five items.*

**CLICK** *Design your schema. Two tables, keys, one constraint.*

**CLICK** *Commit schema dot sql. It runs on an empty database.*

**CLICK** *Replace the JSON store. Parameterized everywhere.*

**CLICK** *Database URL from dot env. An entry in dot env dot example.*

**CLICK** *Retire the JSON store and its check script. Push it.*

**CLICK** *This is what done looks like: db init says schema applied, your twenty-request script says twenty of twenty, and typecheck is clean.*

*Remember: your university courses come first. If you are short on time, message me.*

## SLIDE 28 · Six myths, busted

**CLICK** six times.

*A JSON file is fine for a small app: until two requests overlap. I will sanitize the input myself: use parameters. Foreign keys slow me down: they stop orphaned rows. Store tags as a comma list: use a junction table. Query of Book checks the rows: it only tells the compiler what to expect. Index every column: each index slows every write.*

## SLIDE 29 · Checkpoint

*You made it. Session seven is done.*

*Push your schema and store. Post in the homework channel as S7.*

*Next session: authentication. Please run the install check first: npm install argon2 jsonwebtoken. Thank you.*

---

---

# Questions students often ask

**IF A STUDENT ASKS** *"What is the difference between SQL and PostgreSQL?"*

*SQL is the language. PostgreSQL is one database program that understands SQL. Others are MySQL, SQLite, and SQL Server. The basics are the same everywhere, and PostgreSQL adds extras like returning.*

**IF A STUDENT ASKS** *"What is an ORM?"*

*Object-relational mapper: a library that lets you work with the database through objects and methods instead of writing SQL. Prisma and Drizzle are examples. They save typing, but they run SQL underneath. If your schema is bad, they faithfully run your bad schema. That is why we learn SQL first.*

**IF A STUDENT ASKS** *"What is the difference between a database and a table?"*

*A database is the whole container, like a folder. It holds many tables, like many spreadsheets. Our database is called books, and it holds the tables authors and books.*

**IF A STUDENT ASKS** *"Why integer with identity and not UUID?"*

*An identity integer is simple, small, and fast, and good enough for this series. A UUID is a long random identifier, useful when ids must be created in many places or must not be guessable. Both are valid.*

**IF A STUDENT ASKS** *"What happens if the database goes down?"*

*The queries fail with a connection error, and our API answers with an error. Real systems add retries, monitoring, and replicas. That is beyond this series.*

**IF A STUDENT ASKS** *"Why does a failed insert skip an id?"*

*The database took a number from its counter before checking the constraints. When the insert failed, the number was already used. Ids are unique, not necessarily consecutive.*

**IF A STUDENT ASKS** *"Is NoSQL better?"*

*Different, not better. Document databases like MongoDB store flexible documents. For data with clear relationships, a relational database is usually a safer default.*

---

