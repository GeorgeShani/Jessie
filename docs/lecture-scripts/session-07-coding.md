# Session 7 coding session: PostgreSQL and Real Persistence

**Part 2 of session 7. You do this after the presentation ([session-07-presentation.md](session-07-presentation.md)).**

**Pinned sentence:** *The database refuses what the code forgot to check.*

---

## What this part is

The presentation already explained the code on the slides (`schema.sql`, inserts, `JOIN`, the key that refuses, the file store under load, the Postgres store, parameters, transactions). **You do not retype that.** This part is different: **live demonstrations** that let students *watch the database work*: tables being built, rows being joined, constraints saying no, a query being hijacked, and a transaction rolling back.

**The rule of this part: never type in silence.** SQL and code are typed in small **chunks**. Before each chunk, say what you are about to write and why. While you type, name every piece out loud. The italic text under each chunk is what to say **while your fingers are typing**.

| You see | It means |
|---|---|
| **GOAL** | The one thing this demo proves. Say it before you type. |
| **TYPE chunk N** | SQL or code to type, one small piece at a time. |
| **SAY WHILE TYPING** | Italic words for that chunk. Say them as it appears. |
| **RUN** | The command to run. |
| **YOU SEE** | What should appear. |
| **EXPLAIN THE RESULT** | What to say after the output appears. |
| **ASK THE ROOM** | A question that makes students predict before you run. |
| **IF A STUDENT ASKS** | A ready answer. |

**Time.** Each demo takes 6 to 10 minutes. Do demos 1, 2, 3, and 4. Demo 5 is optional.

**How this script was checked.** All the SQL below, and the three behaviours in demos 3 and 4, were run against a real Postgres engine (PGlite, which is Postgres compiled to run inside Node), and the outputs shown are what it printed. The `pg` connection code, which talks to your own Postgres server, was not run against a server here. Run it once yourself before the session.

## Before the coding session

- [ ] PostgreSQL running locally (as in the presentation), and a database called `workshop` that is empty. Test: `psql -d workshop -c "select 1"`.
- [ ] VS Code open on a new folder `session-07-demos`: `npm init -y`, `npm pkg set type=module`, `npm install pg`, `npm install -D typescript tsx @types/pg @types/node`. Copy `tsconfig.json` from session 5.
- [ ] A `.env` with `DATABASE_URL=postgres://postgres:YOURPASSWORD@localhost:5432/workshop` (your own values). It must not be committed.
- [ ] Two terminals: one running `psql`, one for Node.
- [ ] The finished copies are in `docs/lecture-scripts/labs/session-07` if you get lost.

## The demos

| # | Demo | Proves | Core |
|---|---|---|---|
| 1 | Build the tables | A schema is a contract the database enforces | yes |
| 2 | Talk to it in SQL | Insert, join, group, and five kinds of refusal | yes |
| 3 | Hijack a query | String-built SQL can be hijacked. Parameters cannot | yes |
| 4 | All or nothing | A transaction undoes half-finished work | yes |
| 5 | Connect from Node | A pool, a parameter, and `RETURNING` from code | optional |

---

## Demo 1 · Build the tables

**GOAL:** *Show that a schema is a contract: rules written once, enforced by the database for every program that ever connects.*

**VS CODE** Create `schema.sql`.

**THE FINISHED FILE `schema.sql`.** This is where we are going. Keep it open in your notes. Do not read it aloud: the chunks below build it in order.

```sql
CREATE TABLE authors (
  id   SERIAL PRIMARY KEY,
  name TEXT NOT NULL UNIQUE
);

CREATE TABLE books (
  id        SERIAL PRIMARY KEY,
  title     TEXT NOT NULL,
  pages     INTEGER CHECK (pages > 0),
  author_id INTEGER NOT NULL REFERENCES authors(id)
);
```

**TYPE chunk 1**

```sql
CREATE TABLE authors (
  id   SERIAL PRIMARY KEY,
  name TEXT NOT NULL UNIQUE
);
```

**SAY WHILE TYPING**

*A table is a list of rows, with the same columns. I create a table for authors. Two columns. Id is a SERIAL: a number that the database counts up by itself, one, two, three. And it is the PRIMARY KEY: the unique identity of each row. Name is TEXT. NOT NULL means it must have a value, it cannot be empty. UNIQUE means no two authors can have the same name. I am not writing code to enforce these. I am declaring them, and the database will enforce them.*

**TYPE chunk 2**

```sql
CREATE TABLE books (
  id        SERIAL PRIMARY KEY,
  title     TEXT NOT NULL,
  pages     INTEGER CHECK (pages > 0),
  author_id INTEGER NOT NULL REFERENCES authors(id)
);
```

**SAY WHILE TYPING**

*Now books. Id, the same way. Title: text, and it must not be empty. Pages: an integer, and a CHECK: the value must be greater than zero. Pages may be missing, because I did not say NOT NULL. And the last column, author id: an integer, required, and it REFERENCES authors id. That is a foreign key: this number must be the id of a real row in the authors table. The database will not let a book point to an author who does not exist. This is how tables are connected.*

**RUN** in terminal two

```
psql -d workshop -f schema.sql
```

**YOU SEE**

```
CREATE TABLE
CREATE TABLE
```

**EXPLAIN THE RESULT**

*Dash d workshop chooses the database, and dash f runs a file of commands. Two confirmations. The tables exist now, and they hold the rules. Next, we try to break the rules.*

---

## Demo 2 · Talk to it in SQL

**GOAL:** *Insert, read, join, and group data, and let students see five different refusals.*

**SAY BEFORE YOU TYPE**

*Now I open psql, the command line of Postgres, and I type SQL by hand. Each command ends with a semicolon.*

**RUN**

```
psql -d workshop
```

**TYPE chunk 1**

```sql
INSERT INTO authors (name) VALUES ('Frank Herbert'), ('Ursula Le Guin') RETURNING *;
```

**SAY WHILE TYPING**

*Insert into authors, and in brackets the columns I will fill: just name, because the id is automatic. Then VALUES, and two rows in brackets, separated by a comma: Frank Herbert and Ursula Le Guin. Text values use single quotes. And the last word: RETURNING star. It asks the database to send me back the rows it just created, with all their columns. That is how I learn the new ids.*

**YOU SEE**

```
 id |      name
----+----------------
  1 | Frank Herbert
  2 | Ursula Le Guin
```

**EXPLAIN THE RESULT**

*The ids one and two were created by the database. I will use them now.*

**TYPE chunk 2**

```sql
INSERT INTO books (title, pages, author_id) VALUES ('Dune', 412, 1), ('Dune Messiah', 256, 1), ('The Dispossessed', 387, 2);
```

**SAY WHILE TYPING**

*Three books. For each, a title, the pages, and the author id: one for Herbert, twice, and two for Le Guin. The author id is the connection. I do not copy the author's name into the book. I only keep a number that points to the author.*

**TYPE chunk 3**

```sql
SELECT b.id, b.title, a.name AS author
FROM books b
JOIN authors a ON a.id = b.author_id
ORDER BY b.id;
```

**SAY WHILE TYPING**

*Now the famous one: a JOIN. SELECT says which columns I want. Books is called b, a short name, and authors is called a. FROM books b, JOIN authors a, ON a dot id equals b dot author id: connect each book to the author whose id matches its author id column. A dot name AS author gives the column a nicer name. ORDER BY b dot id sorts the result.*

**YOU SEE**

```
 id |       title        |     author
----+--------------------+----------------
  1 | Dune               | Frank Herbert
  2 | Dune Messiah       | Frank Herbert
  3 | The Dispossessed   | Ursula Le Guin
```

**EXPLAIN THE RESULT**

*The result looks like one table, with books and author names side by side, but the data lives in two tables. The join builds this view at the moment I ask. If Frank Herbert changes the spelling of his name, I change one row, and every book shows the new spelling. That is the reason for tables.*

**TYPE chunk 4**

```sql
SELECT a.name, count(*) AS books
FROM books b
JOIN authors a ON a.id = b.author_id
GROUP BY a.name;
```

**SAY WHILE TYPING**

*One more tool. Group by a dot name: put the rows into groups, one for each author. Count star, counts the rows in each group. Same join as before.*

**YOU SEE**

```
      name      | books
----------------+-------
 Ursula Le Guin |     1
 Frank Herbert  |     2
```

**EXPLAIN THE RESULT**

*Two groups. Herbert has two books. Le Guin has one. The database counted for me.*

**SAY**

*Now the part I like best. The database says no. I will try five things that should not happen.*

**TYPE chunk 5**

```sql
INSERT INTO books (title, pages, author_id) VALUES ('Ghost', 10, 99);
```

**SAY WHILE TYPING**

*First: a book by author ninety-nine. That author does not exist.*

**YOU SEE**

```
ERROR:  insert or update on table "books" violates foreign key constraint "books_author_id_fkey"
```

**TYPE chunk 6**

```sql
INSERT INTO books (title, pages, author_id) VALUES ('Bad', -5, 1);
```

**SAY WHILE TYPING**

*Second: a book with minus five pages.*

**YOU SEE**

```
ERROR:  new row for relation "books" violates check constraint "books_pages_check"
```

**TYPE chunk 7**

```sql
INSERT INTO authors (name) VALUES ('Frank Herbert');
```

**SAY WHILE TYPING**

*Third: the same author again.*

**YOU SEE**

```
ERROR:  duplicate key value violates unique constraint "authors_name_key"
```

**TYPE chunk 8**

```sql
INSERT INTO books (pages, author_id) VALUES (10, 1);
```

**SAY WHILE TYPING**

*Fourth: a book with no title.*

**YOU SEE**

```
ERROR:  null value in column "title" of relation "books" violates not-null constraint
```

**TYPE chunk 9**

```sql
DELETE FROM authors WHERE id = 1;
```

**SAY WHILE TYPING**

*Fifth: delete Frank Herbert, while two books still point to him.*

**YOU SEE**

```
ERROR:  update or delete on table "authors" violates foreign key constraint "books_author_id_fkey" on table "books"
```

**EXPLAIN THE RESULT**

*Five attempts, five refusals, and each message names the rule that was broken: the foreign key, the check, the unique, the not null, and the foreign key again from the other side, because books still need that author. Look at the names: books author id fkey, books pages check. These names come from the schema.*

*Now compare with our file store from session three. It would have saved a book with minus five pages, and no title, and an author that does not exist. The database refused what the code forgot to check. That is why we use one.*

**SAY** *Leave psql with backslash q.*

---

## Demo 3 · Hijack a query

**GOAL:** *Show SQL injection live, and show that a parameter cannot be hijacked.*

**SAY BEFORE YOU TYPE**

*This demo uses a small table of users with secrets. I will show a query that is built by gluing strings. Then the same query with a parameter.*

**VS CODE** Create `injection.ts`.

**THE FINISHED FILE `injection.ts`.** This is where we are going. Keep it open in your notes. Do not read it aloud: the chunks below build it in order.

```ts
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
```

**TYPE chunk 1**

```ts
import pg from "pg";

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

await pool.query(`
  DROP TABLE IF EXISTS users;
  CREATE TABLE users (id SERIAL PRIMARY KEY, name TEXT, secret TEXT);
  INSERT INTO users (name, secret) VALUES ('alice', 'alice-secret'), ('bob', 'bob-secret');
`);
```

**SAY WHILE TYPING**

*I import pg, the Postgres client for Node. A pool is a group of ready connections to the database, shared by the program. It reads the address from the environment variable DATABASE_URL. Then I prepare a table: drop it if it exists, create a table of users with a name and a secret, and insert two users, alice and bob. All in one query call, with a template string.*

**TYPE chunk 2**

```ts
const evil = "x' OR '1'='1";
```

**SAY WHILE TYPING**

*The input from an attacker. Look at it carefully: x, then a single quote, then OR, then one equals one in quotes. A single quote is what ends a string in SQL. This text is built to escape from a string.*

**TYPE chunk 3**

```ts
const unsafeSql = `SELECT name FROM users WHERE name = '${evil}'`;
console.log("UNSAFE query text :", unsafeSql);
console.log("UNSAFE result     :", (await pool.query(unsafeSql)).rows);
```

**SAY WHILE TYPING**

*The unsafe way: I glue the input into the SQL text, with a template string. The SQL I intended is: select name where name equals, in quotes, the user's input. Now I print the final query text, and the result. Read the text carefully before I run it: what does the database see?*

**ASK THE ROOM** *Look at the query text after the input is glued in. What does the database think the conditions are?* Wait.

**TYPE chunk 4**

```ts
console.log();
console.log("SAFE query text   : SELECT name FROM users WHERE name = $1");
console.log("SAFE parameter    :", JSON.stringify(evil));
console.log("SAFE result       :", (await pool.query("SELECT name FROM users WHERE name = $1", [evil])).rows);

await pool.end();
```

**SAY WHILE TYPING**

*The safe way. The query text has a placeholder, dollar one, and it never contains the user's input. The input travels separately, in a list, as the second argument. Pg sends the query and the values to Postgres separately, so Postgres treats the value only as a value, never as SQL. I print both, and the result. At the end, pool end closes all connections, so the program can finish.*

**RUN**

```
npx tsx --env-file=.env injection.ts
```

**YOU SEE**

```
UNSAFE query text : SELECT name FROM users WHERE name = 'x' OR '1'='1'
UNSAFE result     : [ { name: 'alice' }, { name: 'bob' } ]

SAFE query text   : SELECT name FROM users WHERE name = $1
SAFE parameter    : "x' OR '1'='1"
SAFE result       : []
```

**EXPLAIN THE RESULT**

*The unsafe query text: select name where name equals x, OR, one equals one. The attacker's quote closed my string, and the rest became SQL: OR one equals one, which is always true. So the database returned every user. With a different payload, the attacker could read secrets, or delete tables.*

*The safe query: the same input is a harmless value. The database looked for a user whose name is literally the text x quote OR quote one equals one. Nobody has that name. Empty result.*

*The rule, for the whole course: never build SQL with a template string and user input. Always dollar one, dollar two, and a values list.*

---

## Demo 4 · All or nothing

**GOAL:** *Show a transaction undoing half-finished work.*

**VS CODE** Create `transaction.ts`.

**THE FINISHED FILE `transaction.ts`.** This is where we are going. Keep it open in your notes. Do not read it aloud: the chunks below build it in order.

```ts
import pg from "pg";

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

await pool.query(`
  DROP TABLE IF EXISTS accounts;
  CREATE TABLE accounts (id SERIAL PRIMARY KEY, owner TEXT, balance INTEGER CHECK (balance >= 0));
  INSERT INTO accounts (owner, balance) VALUES ('alice', 100), ('bob', 0);
`);

const balances = async () => (await pool.query("SELECT owner, balance FROM accounts ORDER BY id")).rows;

async function transfer(from: string, to: string, amount: number) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query("UPDATE accounts SET balance = balance - $1 WHERE owner = $2", [amount, from]);
    console.log("  after the first UPDATE, inside the transaction:", (await client.query("SELECT owner, balance FROM accounts ORDER BY id")).rows);
    await client.query("UPDATE accounts SET balance = balance + $1 WHERE owner = $2", [amount, to]);
    await client.query("COMMIT");
    console.log("  committed");
  } catch (err) {
    await client.query("ROLLBACK");
    console.log("  rolled back:", (err as Error).message);
  } finally {
    client.release();
  }
}

console.log("start      ", await balances());
console.log("transfer 30"); await transfer("alice", "bob", 30);
console.log("now        ", await balances());
console.log("transfer 500 (alice only has 70)"); await transfer("alice", "bob", 500);
console.log("now        ", await balances());

await pool.end();
```

**TYPE chunk 1**

```ts
import pg from "pg";

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

await pool.query(`
  DROP TABLE IF EXISTS accounts;
  CREATE TABLE accounts (id SERIAL PRIMARY KEY, owner TEXT, balance INTEGER CHECK (balance >= 0));
  INSERT INTO accounts (owner, balance) VALUES ('alice', 100), ('bob', 0);
`);
```

**SAY WHILE TYPING**

*The classic example: bank accounts. A table with an owner and a balance. Look at the rule: CHECK balance is at least zero, so no account can go negative. Alice has a hundred, bob has zero.*

**TYPE chunk 2**

```ts
const balances = async () => (await pool.query("SELECT owner, balance FROM accounts ORDER BY id")).rows;
```

**SAY WHILE TYPING**

*A small helper that reads the current balances, so I can look at the state any time.*

**TYPE chunk 3**

```ts
async function transfer(from: string, to: string, amount: number) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query("UPDATE accounts SET balance = balance - $1 WHERE owner = $2", [amount, from]);
    console.log("  after the first UPDATE, inside the transaction:", (await client.query("SELECT owner, balance FROM accounts ORDER BY id")).rows);
    await client.query("UPDATE accounts SET balance = balance + $1 WHERE owner = $2", [amount, to]);
    await client.query("COMMIT");
    console.log("  committed");
  } catch (err) {
    await client.query("ROLLBACK");
    console.log("  rolled back:", (err as Error).message);
  } finally {
    client.release();
  }
}
```

**SAY WHILE TYPING**

*A transfer between two accounts is two steps: take money from one, give it to the other. If something fails between the steps, money disappears. So I use a transaction.*

*First, pool dot connect gives me one dedicated connection, because a transaction must happen on one connection. BEGIN starts the transaction. Then the first update: subtract the amount from the sender. With parameters, of course. I print the balances inside the transaction, so we see the half-finished state. Then the second update: add the amount to the receiver. COMMIT makes both changes permanent, together.*

*If anything throws, the catch runs ROLLBACK, which undoes everything since BEGIN. And the finally block, which always runs, releases the connection back to the pool. If I forget to release, the pool slowly runs out of connections. The three words to memorize: BEGIN, COMMIT, ROLLBACK.*

**TYPE chunk 4**

```ts
console.log("start      ", await balances());
console.log("transfer 30"); await transfer("alice", "bob", 30);
console.log("now        ", await balances());
console.log("transfer 500 (alice only has 70)"); await transfer("alice", "bob", 500);
console.log("now        ", await balances());

await pool.end();
```

**SAY WHILE TYPING**

*Two transfers. First, thirty dollars: a normal one. Second, five hundred, when alice has only seventy: this one must fail. After each, I print the balances. Then I close the pool.*

**ASK THE ROOM** *Imagine the first update succeeds, and the second one fails. Without a transaction, where is the money?* Wait. (Gone: taken from one account, never added to the other.)

**RUN**

```
npx tsx --env-file=.env transaction.ts
```

**YOU SEE**

```
start       [ { owner: 'alice', balance: 100 }, { owner: 'bob', balance: 0 } ]
transfer 30
  after the first UPDATE, inside the transaction: [ { owner: 'alice', balance: 70 }, { owner: 'bob', balance: 0 } ]
  committed
now         [ { owner: 'alice', balance: 70 }, { owner: 'bob', balance: 30 } ]
transfer 500 (alice only has 70)
  rolled back: new row for relation "accounts" violates check constraint "accounts_balance_check"
now         [ { owner: 'alice', balance: 70 }, { owner: 'bob', balance: 30 } ]
```

**EXPLAIN THE RESULT**

*The first transfer: look at the line inside the transaction. For a moment, alice has seventy and bob has zero. Thirty dollars exist nowhere. That is the half-finished state, and nobody outside the transaction can see it. Then bob gets his thirty, and commit makes both changes real together.*

*The second transfer: the database refused, because alice would go negative, and the check said no. The catch ran rollback. The balances after are exactly the same as before. All or nothing. And notice: even in a case where the first update had worked and the second had failed, the rollback would put the money back.*

*In a real shop, the same pattern protects orders and payments, and in our API: creating an order and its items together.*

---

## Demo 5 · Connect from Node (optional)

**GOAL:** *Show the smallest possible Node program that uses the database, including `RETURNING`.*

**VS CODE** Create `connect.ts`.

**TYPE**

```ts
import pg from "pg";

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

const { rows: now } = await pool.query("SELECT now() AS time");
console.log("the database says it is:", now[0].time);

const { rows } = await pool.query(
  "INSERT INTO authors (name) VALUES ($1) RETURNING id, name",
  ["Octavia Butler"],
);
console.log("created:", rows[0]);

await pool.end();
```

**SAY WHILE TYPING**

*A pool again, from the environment. First, the smallest query: select now. The result object has a property called rows, a list of objects, one for each row. I rename it with a colon, to now, and print the time column of the first row. That proves the connection works.*

*Then an insert with a parameter, and RETURNING id, name. Pg gives the new row back in rows, as an object. So one trip to the database both creates the author and returns the id we need. Then I close the pool.*

**RUN** (use a new author name each time, since names are unique)

```
npx tsx --env-file=.env connect.ts
```

**YOU SEE** a timestamp and `created: { id: 3, name: 'Octavia Butler' }` (the id will differ).

**EXPLAIN THE RESULT**

*The shape is always the same: query with text and a list of values, and results in rows. This is all the Postgres store in the presentation does: a function for each operation, with one query inside. Run it twice: the second time the database refuses with the unique rule, from the first demo. The database protects us even from our own scripts.*

---

## After the demos

- [ ] In psql, clean up: `DROP TABLE users, accounts;`. Leave `authors` and `books` if you want them for the explanation of the homework.
- [ ] Remind students: the `.env` file and passwords are never committed.
- [ ] Go back to the deck and show the homework and checkpoint slides. The words are at the end of the presentation script.

## If it goes wrong

| Problem | What to do |
|---|---|
| `psql` is not recognized | Postgres tools are not on the PATH. Use the full path to `psql.exe`, or open "SQL Shell (psql)" from the Start menu. |
| `password authentication failed` | The password in `DATABASE_URL` does not match the one set when Postgres was installed. |
| `database "workshop" does not exist` | `createdb workshop` first. |
| `relation "authors" does not exist` | Demo 1 was skipped. Run `psql -d workshop -f schema.sql`. |
| `connect ECONNREFUSED 127.0.0.1:5432` | The Postgres service is not running. Start it from Services (Windows) or your package manager. |
| `SERIAL` ids do not start at 1 | A previous run used them. That is fine. Say *"The database never reuses ids."* |
| You blank | *"Let me read the next point from my notes."* |
