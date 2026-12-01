# Session 7 presentation script: PostgreSQL and Real Persistence

**Tuesday 8 December, 20:00 · up to 90 minutes · the deck: `presentations/sessions/07-postgresql-and-real-persistence`**
**Pinned sentence:** *The ORM will faithfully execute your bad schema.*
> **The payoff of the whole structure.** In session 5 you passed the repository into `createApp`. Today you swap the repository, and no route changes. Let the "twenty requests" moment land. It is the point of the session.

**This is Part 1: the presentation.** You only explain. You show the slides, and where a slide has code, you explain what the code does. You type nothing. The live coding demonstrations come later, in Part 2: [session-07-coding.md](session-07-coding.md).

---

## How to read this script

| You see | It means |
|---|---|
| *Text in italics* | **Say this out loud**, word for word. Everything else is an instruction to you. |
| **SLIDE 5** | Go to that slide. The number is in the bottom right of the deck. |
| **ON THE SLIDE** | What is on the screen right now, copied exactly: the text, the tables, and the code. It is there so you can see what the students see. Do not read it out. |
| **CLICK** | Press the right arrow once. The lines under it are what appears. |
| **ASK** | Ask the room, then count to five in your head. |
| **IF A STUDENT ASKS** | A ready answer to a common question. Read it only if somebody asks. |

**Every code block in this script is a copy of a code block on a slide.** Nothing is shown here that is not on the screen, and nothing on the screen is missing here.

**Rules for nerves.** Speak slowly. Every italic paragraph is short on purpose: one paragraph is one breath. You may read. If you lose your place, say *"let me look at my notes for a second"* and look.

**Order of the day.** 1. Present slides 1 to 26. 2. Do the coding session (Part 2). 3. Finish with slides 27 to 30 (homework, checkpoint).

**Time.** The presentation has no fixed length. With the deep dives it takes roughly 45 to 60 minutes. Drop every **IF TIME** block when you are behind.

## Before the presentation

- [ ] Deck open: `cd presentations`, then `node scripts/run.mjs dev 7`, open the address it prints, press **F** for full screen.
- [ ] Discord: voice channel joined, screen share working, text channel open on a second screen.

## The slides in this part

| Slide | Topic |
|---|---|
| 1 | Cover |
| 2 | What we'll do |
| 3 | Is a JSON file a database? |
| 4 | The file repository, under load |
| 5 | Four limits of a file |
| 6 | Tables, rows, columns |
| 7 | Types worth knowing |
| 8 | Keys: primary and foreign |
| 9 | Constraints: the database refuses |
| 10 | Relationships: one-to-many |
| 11 | Many-to-many: a junction table |
| 12 | The first migration |
| 13 | Git for the schema |
| 14 | Reading: SELECT |
| 15 | Writing: INSERT, UPDATE, DELETE |
| 16 | JOIN: two tables, one answer |
| 17 | The key refuses |
| 18 | An index is a sorted shortcut |
| 19 | All or nothing |
| 20 | A pool, not a connection per request |
| 21 | The environment, again |
| 22 | The client writes your SQL |
| 23 | list and get: real queries |
| 24 | create: a transaction, released |
| 25 | Only the repository changes |
| 26 | Same test, different repository |
| 27 | The usual mistakes |
| 28 | Real tables |
| 29 | Six myths, busted |
| 30 | You made it! Session 7 ✓ |

---

## SLIDE 1 · Cover

**ON THE SLIDE**

- Node.js · JavaScript on the server
- Session 7
- PostgreSQL and Real Persistence
- Tue 8 Dec · 20:00
- CS534 · optional workshop

*Welcome to session seven. Today we replace the JSON file with a real database, PostgreSQL, and learn how to design the data that goes into it.*

**CLICK**

Appears:

- The ORM will faithfully execute your bad schema.

*The sentence for today: the O R M will faithfully execute your bad schema. A tool cannot rescue a bad design. So most of today is about designing the data well.*

## SLIDE 2 · What we'll do

**ON THE SLIDE**

Jessie's speech bubble: “Welcome back!”

*Welcome back! The plan for today.*

**CLICK**

Appears:

- 1
- Why a database
- the JSON file's limits, shown, not told

Jessie's speech bubble: “First: why a database.”

*First we break our file repository, to see with our own eyes why we need a database.*

**CLICK**

Appears:

- 2
- Model the data
- tables, types, keys, constraints, relationships

Jessie's speech bubble: “Then: tables, keys, constraints.”

*Then modelling: tables, keys, rules, and relationships.*

**CLICK**

Appears:

- 3
- SQL
- SELECT , INSERT ... RETURNING , JOIN

Jessie's speech bubble: “Then: SQL and a JOIN.”

*Then SQL itself, the language for asking questions of data, including joining tables.*

**CLICK**

Appears:

- 4
- Connect from Node
- pg , a pool, DATABASE_URL

Jessie's speech bubble: “Then: connect from Node.”

*Then connecting from Node, with a pool of connections.*

**CLICK**

Appears:

- 5
- Parameterized queries
- SQL injection, then the fix

Jessie's speech bubble: “Then: injection, and transactions.”

*Then the most important safety rule: never put user input into SQL text. We will see the attack first.*

**CLICK**

Appears:

- 6
- Indexes and transactions
- one paragraph each, one demo

Jessie's speech bubble: “And your schema!”

*And indexes and transactions, briefly. Your homework is to design your own schema.*

## SLIDE 3 · Is a JSON file a database?

**ON THE SLIDE**

Jessie's speech bubble: “Is a JSON file a database?”

*A question. Is a JSON file a database?*

**ASK** *Type yes or no in the chat.* Wait.

**CLICK**

Appears:

- Nope.

Jessie's speech bubble: “Nope!”

*No.*

**CLICK**

Appears:

- Let's break it first, then explain why.

Jessie's speech bubble: “It breaks when requests overlap.”

*It looks like one, and for one user at a time it behaves like one. But let us break it first, and then I will explain why it breaks.*

## SLIDE 4 · The file repository, under load

**ON THE SLIDE**

```js
// Twenty POST /books requests, sent at the same moment (Promise.all)
const statuses = await Promise.all(
  Array.from({ length: 20 }, (_, i) => post({ title: `Book ${i + 1}` })),
);
```

*Here is the experiment. We send twenty creation requests at the same moment, which is exactly what happens when twenty users click at the same second. The code uses the all pattern from session two to start them together, and creates one book per request.*

**CLICK**

Appears:

```text
statuses: 201            every request said "created"
stored:   1 of 20        the file holds ONE book
```

*Look at the result. Every one of the twenty requests got a success answer, a created. But when we look at the file, only one book is in it.*

**CLICK**

Appears:

- All twenty handlers read the same old file , each added one book, and the last write wiped out the rest . This is session 2's event loop, interleaving real work.

*Here is what happened. All twenty handlers read the same old file, each added its own book to its own copy, and each wrote the file back, so each write replaced the previous one. The last one won and the nineteen others vanished, silently. This is the event loop of session two interleaving real work, and it shows that a file store cannot handle simultaneous writes.*

## SLIDE 5 · Four limits of a file

**ON THE SLIDE**

- Every save rewrites the whole file. One book changed, ten thousand written.
- Overlapping requests lose writes (the demo you just saw).
- A crash mid-write leaves a broken file. Half a JSON document does not parse.
- No way to ask a question. To find one book you load all of them.

*A file has four limitations. Each time you save, you rewrite the entire file, even for a change of one value. Overlapping writes can lose data, as we just saw. A crash in the middle of writing leaves a corrupted half file, which cannot be parsed. And you cannot ask a question: to find one thing, you have to load everything.*

**CLICK**

Appears:

- A database gives you: safe concurrent writes, querying without loading everything, rules that refuse bad data, and surviving a crash.

*A database solves all four: it handles simultaneous writes safely, answers questions without loading everything, refuses invalid data, and survives crashes.*

## SLIDE 6 · Tables, rows, columns

**ON THE SLIDE**

| id | title | slug | author_id |
|---|---|---|---|
| 1 | Dune | dune | 1 |
| 2 | Dune Messiah | dune-messiah | 1 |
| 3 | Solaris | solaris | 2 |

- A table is one kind of thing ( books ). A row is one book. A column is one fact about every book, with one type .
- Every column has a type. The database refuses a value of the wrong type.

*Now the vocabulary. A table is a collection of one kind of thing, here books. A row is one specific book. A column is one fact that every book has, such as the title, and every column has a type. The example table has an id for each book, a title, a short name for use in addresses, and the id of the author. The database refuses a value of the wrong type.*

**CLICK**

Appears:

- One table per noun. If you are tempted to put two things in one table, you want two tables.

*One table for each kind of thing. If you feel tempted to put two different things into one table, it is a sign that you need two tables.*

## SLIDE 7 · Types worth knowing

**ON THE SLIDE**

| Type | For | Note |
|---|---|---|
| text | names, titles, slugs | no length limit to guess |
| integer | counts, ids | whole numbers |
| boolean | yes/no flags | true / false |
| numeric(10,2) | money | exact decimals. Never float for money |
| timestamptz | any point in time | always with time zone |
| uuid | ids that must not be guessable | random, 36 characters |

*The types you will use most are in this table. I will highlight the choices that people get wrong. Text has no length limit to guess, so use it for names and titles. Never store money as a floating point number, because small rounding errors appear. Use an exact decimal type. And always store a moment in time with its time zone, never as plain text.*

**CLICK**

Appears:

- Never store a time as text or without a time zone. timestamptz , every time.

*A good rule: time is always stored with the time zone, everywhere, every time.*

## SLIDE 8 · Keys: primary and foreign

**ON THE SLIDE**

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

Highlighted now: lines 1-4

*Now keys. Look at the first table. Each author has an id that the database generates automatically, and this id is the primary key: the unique identity of that row. The name must exist and must be unique, so no two authors are the same.*

**CLICK**

Highlighted now: lines 6-10

*The second table, the books, has its own id and a title that must exist. The last column is the interesting one: it stores the id of an author, and it is declared to refer to the authors table. That is a foreign key: a promise that this number is the id of a real author.*

**CLICK**

Highlighted now: all the lines

*Together, the two tables express a relationship, and the database enforces it. It will not allow a book to point to an author that does not exist.*

**CLICK**

Appears:

- Primary key: identifies a row, unique and never null. GENERATED ... AS IDENTITY makes the database number them.
- Foreign key (REFERENCES): a column that must match a row in another table. This is referential integrity: no book can point at an author that does not exist.

*Two terms to remember. A primary key identifies one row: it is unique, never empty, and here the database numbers the rows for us. A foreign key must match a row in another table, and that guarantee has a name: referential integrity.*

## SLIDE 9 · Constraints: the database refuses

**ON THE SLIDE**

```text
title      text NOT NULL,                       -- a value is required
slug       text NOT NULL UNIQUE,                -- no two rows share it
CHECK (length(title) > 0),                      -- a rule about the value
slug       text CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),   -- a regex rule
created_at timestamptz NOT NULL DEFAULT now()   -- filled in if you omit it
```

Highlighted now: lines 1

*Constraints are rules that the database itself enforces, so even a buggy program cannot break them. The first example says that a value is required. Each rule guards against a different mistake.*

**CLICK**

Highlighted now: lines 2

*The second says that no two rows may have the same value in this column, which is what we want for a short name that appears in addresses.*

**CLICK**

Highlighted now: lines 3-5

*The third checks a condition about the value, here that the title is not empty. And the others on the slide are more of the same: a pattern rule using a regular expression, and a column that fills itself with the current time if you leave it out. Constraints are your last line of defence, behind validation.*

**CLICK**

Appears:

- Even when your code forgets to validate, the database still refuses bad data. Session 8 relies on UNIQUE for email addresses.

*And why this matters: even on a day when our code forgets to validate, the database still refuses bad data. In session eight we rely on exactly this, a unique rule on email addresses, to stop two accounts with the same email.*

## SLIDE 10 · Relationships: one-to-many

**ON THE SLIDE**

- one author, many books
- authors (1) ← books (many)
- The foreign key lives on the "many" side : books.author_id .
- This is the most common relationship there is.
- what it cannot be
- An author’s books cannot be a column in authors holding a list. A cell holds one value.

*The most common relationship is one-to-many: one author has many books. And the rule for where to put the link is the important part. The reference is stored on the many side: each book holds the id of its author. Why not the other way around? Because a single cell holds a single value, so you cannot store a list of books in one author's row.*

**CLICK**

Appears:

- Rule of thumb: ask "how many of X does one Y have?" The foreign key goes on the table with many .

*A useful rule of thumb: ask how many of one thing does the other thing have? The reference goes in the table whose rows are the many.*

## SLIDE 11 · Many-to-many: a junction table

**ON THE SLIDE**

```sql
-- a book can have many tags, a tag can be on many books
CREATE TABLE book_tags (
  book_id integer NOT NULL REFERENCES books (id),
  tag_id  integer NOT NULL REFERENCES tags (id),
  PRIMARY KEY (book_id, tag_id)
);
```

- Never
- tags = "scifi,classic" in one column. It looks convenient and breaks fast: no integrity, no search, no counting.
- Always
- A junction table with two foreign keys. There is no other way to model it.

*What about many-to-many, like books and tags? A book can have many tags, and a tag can be on many books. The solution is a third table, called a junction table, whose rows are pairs: one book, one tag. Each side is a reference, and the two together make the key.*

*The right side warns against the shortcut: putting a comma separated list into a single column. It looks convenient, and breaks quickly. There is no integrity, you cannot search properly, and you cannot count. A junction table is the only correct way.*

## SLIDE 12 · The first migration

**ON THE SLIDE**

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

*This is the complete schema for the demo, and it brings together everything we have discussed. Look at the second table: every column has a type, and most have a rule. The title must exist and be between one and a hundred characters. The slug must be unique and match the same pattern as our Zod schema. The author must exist. And the creation time fills itself in. The last line adds an index for the question "all books by this author".*

*Notice the comment on the first line: this is not a file called schema. It is the first migration, file number one in a folder. That difference is the next slide.*

**CLICK**

Appears:

- No DROP lines. A migration never throws data away to start again: it only moves the schema forward.

*A common shortcut is to start the file by dropping every table and building it again. That works exactly until the first real user saves something. A migration never does that. It describes one step forward from wherever the database is now.*

## SLIDE 13 · Git for the schema

**ON THE SLIDE**

```text
migrations/  (files, in Git)           schema_migrations  (a table)
  001_create_authors_and_books.sql      001_create_authors_and_books.sql
  002_create_users.sql                  002_create_users.sql
  003_books_belong_to_users.sql         (not run yet)
```

Jessie's speech bubble: “How does a database change shape?”

*Your code changes every week, and Git keeps its history. Your database's shape changes too: a new table, a new column. Migrations are Git for that shape. On the left, the folder: each change is one numbered file. On the right, a table inside the database itself, called schema migrations: a ledger of which files have already run there. Compare the two lists, and you know exactly what is missing. Here, file three has not run yet: the next npm run db migrate will run it.*

**CLICK**

Appears:

- Each change to the schema is one numbered file, committed with the code that needs it.
- npm run db:migrate runs every file that is not in the ledger yet, in order, each one all or nothing (a transaction), and writes its name in the ledger.
- Your laptop, a classmate's laptop and the server reach the same schema by running the same files.

Jessie's speech bubble: “Numbered files, and a ledger.”

*The command is the same everywhere: run whatever is missing, in order. Each file runs inside a transaction together with its ledger row, so a file that fails halfway leaves nothing behind. And because everyone runs the same files in the same order, your laptop, a classmate's laptop and the server all end up with the same tables. In the coding session we write this runner ourselves: it is about forty lines.*

**CLICK**

Appears:

- Never edit a migration that has already run: the ledger says it is done, so nobody's database changes. Write the next number.

Jessie's speech bubble: “Never edit one that has run.”

*The one rule. Once a file has run anywhere, it is history. If you edit it, every database that already ran it will never see your change, because the ledger says it is done. So a fix is always a new file with the next number. You will see that in session eight, when users arrive as migration two and three.*

**IF A STUDENT ASKS** *"Is there a library for this?"* *Yes, many, and most ORMs include one. They all keep a ledger table like ours. Writing it once yourself is how you understand what they do.*

## SLIDE 14 · Reading: SELECT

**ON THE SLIDE**

```sql
SELECT id, title, slug        -- which columns
FROM books                    -- which table
WHERE author_id = 1           -- which rows
ORDER BY title                -- in what order
LIMIT 20;                     -- how many
```

Highlighted now: lines 1

*Now to the language for asking questions. A select statement reads like a request in English. First you say which columns you want.*

**CLICK**

Highlighted now: lines 2

*Then from which table.*

**CLICK**

Highlighted now: lines 3-5

*Then which rows, with a condition. And the rest of the query, sorting and a limit, are optional extras. The order is always the same, so once you know the pattern, you can read any query.*

**CLICK**

Appears:

- The clauses always come in this order. SELECT * means every column: fine to explore, wasteful in code.
- WHERE takes =, <>, <, >, LIKE, IN (...), AND, OR.
- ORDER BY title DESC reverses it. LIMIT plus OFFSET is your ?limit= and ?offset= from session 6.

*A few details for reading. Select star means every column: handy while exploring, wasteful in code. The condition can compare, match patterns, and combine with and and or. And limit with offset is exactly the paging we built in session six.*

## SLIDE 15 · Writing: INSERT, UPDATE, DELETE

**ON THE SLIDE**

```sql
INSERT INTO books (title, slug, author_id)
VALUES ('Dune', 'dune', 1)
RETURNING id, title;                  -- gives the new row back

UPDATE books
SET title = 'Dune (revised)'
WHERE id = 1;                         -- without WHERE: every row

DELETE FROM books WHERE id = 1;       -- without WHERE: every row
```

Highlighted now: lines 1-3

*Writing is the second half. An insert adds a row. The interesting part is the last line: it asks the database to give back the new row, which is how you learn the id that the database generated.*

**CLICK**

Highlighted now: lines 5-7

*An update changes existing rows. Pay attention to the comment: without a condition, it changes every row in the table. It is one of the most expensive mistakes in databases.*

**CLICK**

Highlighted now: lines 9

*And delete removes rows, with the same warning. Always write the condition first, then the rest.*

**CLICK**

Appears:

- An UPDATE or DELETE with no WHERE changes every row. RETURNING saves a second query to find out the new id.

*Remember this one: an update or a delete without a condition touches every row in the table. And returning hands back the new row, id included, so we do not need a second query to find out what was created.*

## SLIDE 16 · JOIN: two tables, one answer

**ON THE SLIDE**

```sql
SELECT b.title, a.name
FROM books b
JOIN authors a ON a.id = b.author_id
ORDER BY b.title;
```

Jessie's speech bubble: “A JOIN answers a real question.”

*Now the feature that makes relational databases powerful: a join. The question we want to answer is: which author wrote each book? The books table has only an author number, and the name is in the authors table. The query matches each book to its author using the foreign key.*

**CLICK**

Appears:

| title | name |
|---|---|
| Dune | Frank Herbert |
| Dune Messiah | Frank Herbert |
| Solaris | Stanislaw Lem |

Jessie's speech bubble: “Match each book to its author.”

*And here is the result: each book next to the name of its author. Two tables turned into one useful answer.*

**CLICK**

Appears:

- Every book next to its author. b and a are short names (aliases). ON says which columns match.

Jessie's speech bubble: “Rows from two tables, side by side.”

*The short names in the query are called aliases, which save typing. And the condition after the join keyword says which columns must match.*

**CLICK**

Appears:

Jessie's speech bubble: “The foreign key does the matching.”

*The foreign key does the matching. This is why we designed the tables carefully.*

## SLIDE 17 · The key refuses

**ON THE SLIDE**

```text
DELETE FROM authors WHERE id = 1;     -- Frank Herbert still has books
```

Jessie's speech bubble: “Delete a parent that has children.”

*Let us see the database protect us. We try to delete an author who still has books.*

**CLICK**

Appears:

- Neon · SQL Editor

```text
ERROR: update or delete on table "authors" violates foreign
key constraint "books_author_id_fkey" on table "books"
```

Jessie's speech bubble: “The foreign key refuses.”

*The database refuses, and the error even names the constraint that was violated.*

**CLICK**

Appears:

- No book is left pointing at an author who is gone. The same family of errors for the other constraints: books_title_check , books_slug_check , books_slug_key .

Jessie's speech bubble: “That refusal is a feature.”

*Nothing is left pointing at an author who is gone. This refusal is a feature, not a problem. The same family of errors appears for every other constraint we declared, and the error message names the exact rule.*

## SLIDE 18 · An index is a sorted shortcut

**ON THE SLIDE**

- Without an index, WHERE slug = 'dune' reads every row. With one, it jumps to the row.
- A primary key and a UNIQUE constraint create one for you.
- Add one on columns you often filter or join on : CREATE INDEX ON books (author_id);

*Indexes in one idea. Without an index, finding a row means checking every row. With an index, the database can jump straight to the right place, like the index of a book. Primary keys and unique rules create one for you. You add one yourself for columns that you often filter or join on.*

**CLICK**

Appears:

- Do not index everything. Every index makes every write slower, because it must be updated too.

*But do not index everything. Every index must be updated on every write, so too many indexes make writes slower.*

## SLIDE 19 · All or nothing

**ON THE SLIDE**

```sql
BEGIN;
INSERT INTO authors (name) VALUES ('Brand New Author');
INSERT INTO books (title, slug, author_id) VALUES ('X', 'dune', 2);  -- fails
ROLLBACK;                         -- the new author is gone too
-- COMMIT;                        -- would make both permanent
```

Highlighted now: lines 1

*Transactions: all or nothing. The example has four steps. First we say: start a transaction.*

**CLICK**

Highlighted now: lines 2-3

*Then two changes: create an author, and then a book. The book fails because its short name already exists.*

**CLICK**

Highlighted now: lines 4

*Because of the failure, we undo everything. The new author, which was created successfully, disappears as well. A transaction makes several steps behave like one: either all of them happen or none.*

**CLICK**

Appears:

- Two writes that must succeed together go inside BEGIN … COMMIT. If anything fails, ROLLBACK leaves nothing behind.
- In pg: take one client from the pool, run the statements on it, release it.

*Use a transaction whenever two writes must succeed together. In our code there is one detail: take one client from the pool, run every statement on that same client, then release it. Statements on different connections are not in the same transaction.*

## SLIDE 20 · A pool, not a connection per request

**ON THE SLIDE**

```js
import pg from "pg";

// One pool for the whole program
export const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
```

- Opening a connection is slow and the server allows only so many. A pool keeps a few open and lends them out.
- pool.query(...) borrows one, runs the query, returns it. pool.connect() borrows one for a transaction .
- The connection string lives in .env as DATABASE_URL , never in the code.

*Now Node. The first rule: one pool of connections for the entire program. Opening a connection is slow, and a database accepts only a limited number of them. A pool keeps some open and lends them out. Using the pool to run a query borrows a connection and returns it. For a transaction, you borrow one and hold it until the end.*

*The address of the database comes from the environment, never from the code.*

**CLICK**

Appears:

- A new client per request exhausts the connections fast. Everything hangs.

*A new connection for every request is a classic bug. The connections run out quickly, and everything hangs.*

## SLIDE 21 · The environment, again

**ON THE SLIDE**

```text
# .env          (never committed: the real string from Neon)
DATABASE_URL=postgresql://nino:a8F...@ep-...-pooler.neon.tech/neondb?sslmode=verify-full

# .env.example  (committed: the shape, no real values)
DATABASE_URL=postgresql://USER:PASSWORD@HOST-pooler.neon.tech/neondb?sslmode=verify-full
```

```text
"db:migrate": "tsx --env-file=.env src/db/migrate-cli.ts"
```

- Neon runs PostgreSQL in the cloud, free: nothing to install. Copy the string from Connect, with connection pooling on.
- sslmode=verify-full: encrypted, and the server's identity is checked. The data travels over the internet.

*The address of your database contains a password, so it follows the rules from session one. The real value goes in the settings file that is never committed. The example file, which is committed, shows only the shape. We use Neon: PostgreSQL running in the cloud, with a free plan, so nobody installs a database server. Neon gives you this string, and you paste it.*

*Look at the end of it: s s l mode verify full. The connection is encrypted, and our program also checks that it really talks to Neon and not to someone in the middle. Our data now travels over the internet, so we ask for the strict version. And the script line: db migrate runs the migrations from the previous slides.*

## SLIDE 22 · The client writes your SQL

**ON THE SLIDE**

- Concatenation

```js
const slug = "nope' OR '1'='1";
pool.query(
  `SELECT title FROM books
   WHERE slug = '${slug}'`
);
```

- Parameterized

```sql
pool.query(
  "SELECT title FROM books WHERE slug = $1",
  [slug],
);
```

Jessie's speech bubble: “Parameterized queries.”

*This is the most important security lesson of the day. On the left, a query that builds its text by inserting a value from outside. The value in the example is not a normal name: it is crafted to close the quote and add a condition that is always true.*

*On the right, the same query with a placeholder. The query text contains only a marker, and the value is sent separately.*

**CLICK**

Appears:

- Rows returned
- string concatenation
- every book (3)
- parameterized
- none (0)

Jessie's speech bubble: “Glue strings, and the client writes your SQL.”

*The result. The first returns every book, because the crafted value changed the meaning of the query. The second returns none, because the database treated the value as a value, nothing more.*

**CLICK**

Appears:

- The value is data, never part of the SQL text. Every value goes in through $1 , $2 . Never build SQL with + or a template string.

Jessie's speech bubble: “One quote breaks out.”

*The rule: a value is data, and never part of the SQL text. Pass every value through a placeholder. Never build SQL with plus or with a template string. One single quote can break out of the string.*

**CLICK**

Appears:

Jessie's speech bubble: “Pass values separately.”

*Pass values separately, always.*

## SLIDE 23 · list and get: real queries

**ON THE SLIDE**

```ts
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

Highlighted now: lines 1-4

*Now the repository, rewritten for PostgreSQL. First, there is one base query that finds books together with their author names, and it is reused so that every read is consistent.*

**CLICK**

Highlighted now: lines 6-20

*Listing adds an ordering and the page from session six: limit and offset, both passed as parameters. Getting one adds a condition on the id, also a parameter, and returns the first row or nothing. Notice that nothing here builds SQL from input.*

**CLICK**

Highlighted now: all the lines

*Both methods together.*

**CLICK**

Appears:

- The API still takes and returns an author string. Underneath it is now a row in authors , found or created by name.

*The API outside still uses a plain author name as a text. Underneath, it is now a row in a separate table, found or created by name.*

## SLIDE 24 · create: a transaction, released

**ON THE SLIDE**

```js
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

Highlighted now: lines 1-3

*Creating a book is more complicated, because it touches two tables, so it needs a transaction. We borrow a connection, because a transaction must stay on one connection. Then we start.*

**CLICK**

Highlighted now: lines 4-10

*Inside, we first make sure the author exists: we insert it, and if the name is already there, we just take the existing row. Either way, we get the author's id.*

**CLICK**

Highlighted now: lines 11-18

*Then we insert the book, using that id, and we commit, making both changes permanent. We return the new book.*

**CLICK**

Highlighted now: lines 19-28

*If anything fails, we undo everything. A duplicate slug arrives as PostgreSQL's code two three five oh five, so we translate it into the application's language: a four oh nine. Any other error is passed on. And whatever happens, in the end, we give the connection back.*

**CLICK**

Highlighted now: all the lines

*The whole function reads like a story: begin, two inserts, commit. If anything goes wrong, roll back. And always release.*

**CLICK**

Appears:

- finally { client.release() } : forget it and the pool runs dry. Everything hangs.

*The final release is the part that people forget. Without it, the pool runs dry, and the whole program hangs.*

## SLIDE 25 · Only the repository changes

**ON THE SLIDE**

```js
// index.ts: one line
// was: createApp({ books: createFileBookRepository(file) })
const app = createApp({ books: createPgBookRepository(pool) });
```

Jessie's speech bubble: “The routes do not change.”

*This is the payoff of session five's structure. To switch from the file to the database, we change one line: the repository that we pass into the app. We do not touch any route.*

**CLICK**

Appears:

- Leave one method out of createPgBookRepository and npm run typecheck refuses at once: Property 'create' is missing in type … but required in type 'BookRepository'.
- pool.query<Book>(...) tells the compiler what to expect. It is not a check : the database knows nothing about Book . A column renamed in a migration still compiles.

Jessie's speech bubble: “Only the repository passed to createApp does.”

*And the compiler is on our side: if our new repository forgets any method, the type check immediately refuses. One caution: telling the compiler what shape to expect for the rows is not a check. The database knows nothing about our book type, so if you rename a column, the code still compiles but may break at runtime. The schema is the truth.*

**CLICK**

Appears:

- Retire the file repository and its check script together: one source of truth.

Jessie's speech bubble: “That is what session 5's structure was for.”

*Remove the old file repository and its checking script together, so there is only one source of truth. That is what the structure was designed for.*

**CLICK**

Appears:

Jessie's speech bubble: “One interface makes the swap safe.”

*The BookRepository interface made the swap safe.*

## SLIDE 26 · Same test, different repository

**ON THE SLIDE**

- JSON file repository
- PostgreSQL repository

Jessie's speech bubble: “The same twenty requests, again.”

*Remember the experiment that failed at the beginning? We run the same twenty requests again, first on the file repository, and then on PostgreSQL. Same routes, same test. Only the repository changes.*

**CLICK**

Appears:

- 1 of 20 stored
- All twenty requests answered 201 . Same routes, same twenty.ts . Only the repository changed.

Jessie's speech bubble: “The file kept one.”

*The file repository kept one of twenty books, even though all twenty answers were successful.*

**CLICK**

Appears:

- 20 of 20 stored

Jessie's speech bubble: “PostgreSQL keeps all twenty!”

*And PostgreSQL kept all twenty. That is why we use a database.*

---

# SHOW THE REST AFTER THE CODING SESSION

*Stop here. Go to Part 2, the coding session. When the demonstrations are done, come back and show the slides below.*

---

## SLIDE 27 · The usual mistakes

**ON THE SLIDE**

| Mistake | Why it hurts | Fix |
|---|---|---|
| a new connection per request | exhausts the pool | one shared Pool |
| string-concatenated SQL | injection | $1 , $2 everywhere |
| timestamps as text or without time zone | wrong across zones | timestamptz |
| no foreign keys "for flexibility" | orphaned rows | always REFERENCES |
| many-to-many in a comma-separated column | no integrity | junction table |
| no client.release() after a transaction | the pool runs dry | finally |
| a password or connection string in code | leaked secret | process.env.DATABASE_URL |
| treating query<Book> as proof | compiles, still wrong | the schema is the truth |

*These are the mistakes to avoid. I will give you one that includes the others: you must treat the database as the owner of the truth. Let it enforce keys and rules, do not rebuild those rules in the application. And always use placeholders, one shared pool, and release your connections. Everything on the table is a variation of those two ideas.*

## SLIDE 28 · Real tables

**ON THE SLIDE**

- Design your schema: two tables, keys, one constraint
- Commit it as migrations: they build an empty database
- Replace the file repository: parameterized everywhere
- DATABASE_URL from .env; entry in .env.example
- Retire the file repository and its check script. Push it
- What does "done" look like? →

Jessie's speech bubble: “Your homework!”

*Your homework is to design your own schema, and the order is important. First, think about the data: two tables, with keys, and at least one constraint. Write it as migrations, and make sure they build an empty database from nothing. Then replace the file repository with real queries, using placeholders everywhere. The address comes from the environment, with an example entry. Finally, retire the old repository and its check.*

**CLICK**

Appears:

- ✓

Jessie's speech bubble: “Design your schema: two tables, keys, one constraint.”

*Design the schema first: two tables, keys, one constraint.*

**CLICK**

Appears:

Jessie's speech bubble: “Commit it as migrations.”

*Commit it as numbered migration files.*

**CLICK**

Appears:

Jessie's speech bubble: “Replace the file repository with real queries.”

*Replace the file repository with real queries.*

**CLICK**

Appears:

Jessie's speech bubble: “The database URL comes from .env.”

*The address from the environment.*

**CLICK**

Appears:

Jessie's speech bubble: “That is what done looks like.”

*And this is what done looks like: the schema runs from scratch, the app works against the database, and the old repository is gone.*

## SLIDE 29 · Six myths, busted

**ON THE SLIDE**

- myth
- “A JSON file is fine for a small app.”
- truth
- Until two requests overlap. Then writes vanish.
- myth
- “I will sanitize the input myself.”
- truth
- Use parameters. Escaping by hand always misses a case.
- myth
- “Foreign keys slow me down.”
- truth
- They stop orphaned rows. Skipping them is how data rots.
- myth
- “Store tags as a comma list.”
- truth
- It looks fine, then breaks. Use a junction table.
- myth
- “query<Book> checks the rows.”
- truth
- It only tells the compiler what to expect.
- myth
- “Index every column.”
- truth
- Each index slows every write. Index what you filter or join on.
- Click to flip the myths →

Jessie's speech bubble: “Think you know?”

*Six myths. Think of the truth before I show it.*

**CLICK**

Appears:

Jessie's speech bubble: “Myth one…”

*A JSON file is fine until two requests overlap. Then writes vanish.*

**CLICK**

Appears:

Jessie's speech bubble: “Myth two…”

*Do not sanitize by hand. Use placeholders.*

**CLICK**

Appears:

Jessie's speech bubble: “Myth three…”

*Foreign keys do not slow you down. They stop orphaned rows.*

**CLICK**

Appears:

Jessie's speech bubble: “Myth four…”

*A comma separated list of tags breaks. Use a junction table.*

**CLICK**

Appears:

Jessie's speech bubble: “Myth five…”

*The row type you give the query is not a check. It only tells the compiler what to expect.*

**CLICK**

Appears:

Jessie's speech bubble: “Six myths, busted!”

*Do not index every column. Each index slows every write.*

## SLIDE 30 · You made it! Session 7 ✓

**ON THE SLIDE**

- Push your schema and repository; post in #homework as S7
- Stuck? Tag me: @Jessie
- Next: authentication (run the install check first)

*You made it! Push your schema and repository, and post in the homework channel with S seven. Next time: authentication. Please run the install check first. Thank you!*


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

