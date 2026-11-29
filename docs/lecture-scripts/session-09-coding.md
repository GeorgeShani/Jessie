# Session 9 coding session: Testing with Vitest

**Part 2 of session 9. You do this after the presentation ([session-09-presentation.md](session-09-presentation.md)).**

**Pinned sentence:** *Tests are what let you change code without being afraid of it.*

---

## What this part is

You finish the **Books API**. It already does everything; today you make it **safe to change**. The template came with Vitest and supertest installed and a `test` script, so there is nothing to set up. You write tests at three heights, and the layers decide which is which:

- **unit tests** of pure pieces: the schemas, the hash, the token;
- a **unit test of one layer**: the service, with a fake repository under it;
- **integration tests** of the whole app through HTTP, with fake repositories, so no database;
- and **one test against a real database**: a separate Neon branch, built by the same migrations.

**The rule of this part: never type in silence.** Before each step, say the **CONCEPT**. While typing, say the italic text under the chunk.

| You see | It means |
|---|---|
| **GOAL** | The one thing this step adds. Say it first. |
| **CONCEPT** | The testing idea behind the step. Say it before you type. |
| **TYPE chunk N** | Code to type, one small piece at a time. Type it, do not paste it. |
| **SAY WHILE TYPING** | Italic words for that chunk. Say them as the code appears. |
| **RUN** | A command to run in the VS Code terminal. |
| **YOU SEE** | What should appear. |
| **EXPLAIN THE RESULT** | What to say after the output appears. |
| **BREAK IT** | A mistake made on purpose, to show what happens. Undo it after. |
| **ASK THE ROOM** | A question that makes students predict before you run. |
| **IF A STUDENT ASKS** | A ready answer. |

**Time.** About 70 minutes. If you are behind, type `api.test.ts` up to the tampered token and skip the coverage step.

**Starting point:** `docs/lecture-scripts/labs/session-08/books-api`. **Finished copy:** `docs/lecture-scripts/labs/session-09/books-api`. Every code block below is copied from the finished copy.

## Before the coding session

- [ ] The Books API from session 8 open in VS Code, `npm run check` green.
- [ ] Neon open in the browser, on the `books-api` project.
- [ ] One terminal is enough today: no dev server. Tests do not need one.

## The build

| # | Step | Testing idea | Core |
|---|---|---|---|
| 1 | Prepare the project | tests read `.env`, and stay quiet | yes |
| 2 | A table of slugs | `test.each`: many cases, one test | yes |
| 3 | Hashes and tokens | moving the clock instead of waiting | yes |
| 4 | Fake repositories | a test double typed by the real contract | yes |
| 5 | One layer, alone | a unit test of the service | yes |
| 6 | The whole API, through HTTP | supertest, no server, no database | yes |
| 7 | One test on a real database | a Neon branch that tests may wipe | yes |
| 8 | What coverage says | which lines ran, not what was checked | no |

---

## Step 1 · Prepare the project

**GOAL:** *Two small changes so the tests can read the test database address and do not fill the screen with logs.*

**CONCEPT**

*Tests are a program that runs our program. They should be fast, quiet, and repeatable: run them a hundred times, get the same answer. Today, the most important rule: a test never touches your real data.*

**VS CODE** Replace `vitest.config.ts` with:


**TYPE chunk 1**

```ts
import { defineConfig } from "vitest/config";

// Read .env if there is one, so DATABASE_URL_TEST reaches the database test.
// Variables that are already set win.
try {
  process.loadEnvFile();
} catch {
  // no .env: the database test is skipped
}

export default defineConfig({
  test: {
    environment: "node",
    globals: false,
    include: ["tests/**/*.test.ts", "tests/**/*.spec.ts"],
    clearMocks: true,
    restoreMocks: true,
    coverage: {
      provider: "v8",
      reporter: ["text", "html"],
      include: ["src/**/*.ts"],
      exclude: ["src/index.ts"],
    },
  },
});
```

**SAY WHILE TYPING**

*Only the top is new. Process dot load env file reads our dot env, the same way the dash dash env file flag does for the dev server. Variables that are already set win, so a CI server can set its own. If there is no dot env at all, that is fine: the one database test will be skipped. Everything else is the template's configuration: tests live in the tests folder, and coverage measures src.*

**VS CODE** In `src/middleware/logger.ts`, add this as the first line inside `logger`:

```ts
  if (process.env.NODE_ENV === "test") return next(); // quiet while testing
```

*Vitest sets node env to test. Our logger steps aside, so the output shows only what matters: the tests.*

**VS CODE** Delete `tests/app.test.ts`. *Its three checks come back in step 6, with fakes instead of an empty pool.*

---

## Step 2 · A table of slugs

**GOAL:** *Test our own validation rules, case by case.*

**CONCEPT**

*Start with pure pieces: no server, no database, just input and output. And test what our code promises, not what the library does. We do not test that Zod can reject a string; Zod has its own tests. We test that our slug rule accepts "dune-messiah" and refuses "trailing-". When you have many inputs for one rule, a table is clearer than many copies of the same test.*

**VS CODE** Create `tests/schema.test.ts`.


**TYPE chunk 1**

```ts
import { describe, expect, test } from "vitest";
import { NewBook, Page } from "../src/schemas/book.schema.js";

describe("NewBook", () => {
  const good = { title: "Dune", author: "Frank Herbert", slug: "dune" };

  test("a complete book passes", () => {
    expect(NewBook.safeParse(good).success).toBe(true);
  });
```

**SAY WHILE TYPING**

*Import the test functions from Vitest, by name. Describe groups tests under a title. One good book, used as a base for every case. The first test: the good book passes.*

**TYPE chunk 2**

```ts
  test.each([
    ["a plain slug", "dune", true],
    ["with a hyphen", "dune-messiah", true],
    ["with digits", "book-2", true],
    ["capitals and a space", "Bad Slug", false],
    ["a trailing hyphen", "trailing-", false],
    ["two hyphens in a row", "dune--messiah", false],
    ["empty", "", false],
  ])("slug: %s", (_label, slug, valid) => {
    expect(NewBook.safeParse({ ...good, slug }).success).toBe(valid);
  });
```

**SAY WHILE TYPING**

*Test dot each takes a table. Each row: a label, a slug, and whether it should be valid. Three that must pass, four that must fail, including the edge cases: a trailing hyphen, two hyphens, empty. The percent s in the name puts the label into the test name. The body runs once per row: the good book with this slug, and is the answer what the row says?*

**TYPE chunk 3**

```ts
  test("a missing title is reported on the title field", () => {
    const result = NewBook.safeParse({ ...good, title: "" });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.path).toEqual(["title"]);
      expect(result.error.issues[0]?.message).toBe("title is required");
    }
  });
});
```

**SAY WHILE TYPING**

*Not only "it fails", but "it fails on the right field, with our message". A frontend depends on that message, so it is part of our contract. The if narrows the result: inside it, TypeScript knows there is an error to read.*

**TYPE chunk 4**

```ts
describe("Page", () => {
  test("no query gives the defaults", () => {
    expect(Page.parse({})).toEqual({ limit: 20, offset: 0 });
  });

  test("text from the query string becomes numbers", () => {
    expect(Page.parse({ limit: "5", offset: "10" })).toEqual({
      limit: 5,
      offset: 10,
    });
  });

  test.each([["0"], ["101"], ["abc"], ["2.5"]])(
    "limit=%s is refused",
    (limit) => {
      expect(Page.safeParse({ limit }).success).toBe(false);
    },
  );
});
```

**SAY WHILE TYPING**

*The page schema: no query gives the defaults, text becomes numbers, and four bad limits are refused: zero, over a hundred, a word, and a fraction.*

**RUN**

```bash
npx vitest run tests/schema.test.ts
```

**YOU SEE** `Tests  15 passed (15)`.

**BREAK IT** · change the trailing hyphen row to `true` and run it again.

**YOU SEE**

```
 FAIL  tests/schema.test.ts > NewBook > slug: a trailing hyphen
AssertionError: expected false to be true // Object.is equality

- Expected
+ Received

- true
+ false

 ❯ tests/schema.test.ts:20:58
```

**EXPLAIN THE RESULT**

*Read a failure slowly: which test, by its label; what was expected; what was received; and the line. Then ask the most important question: is the test wrong, or the code? Here the test is wrong: a trailing hyphen should be refused. So I fix the test, not the code. Put it back to false.*

---

## Step 3 · Hashes and tokens

**GOAL:** *Prove the two security promises of session 8, without waiting an hour.*

**CONCEPT**

*A token that expires after one hour must be tested. But a test that waits an hour is useless. Vitest can replace the clock: we set the time, make a token, move the time forward, and check. Always give the real clock back after the test, or the next test lives in a fake time.*

**VS CODE** Create `tests/auth.test.ts`.


**TYPE chunk 1**

```ts
import argon2 from "argon2";
import { afterEach, describe, expect, test, vi } from "vitest";
import { signToken, verifyToken } from "../src/services/auth.service.js";

describe("password hashing", () => {
  test("the right password verifies, the wrong one does not", async () => {
    const hash = await argon2.hash("correct horse battery");
    expect(hash.startsWith("$argon2id$")).toBe(true);
    expect(await argon2.verify(hash, "correct horse battery")).toBe(true);
    expect(await argon2.verify(hash, "wrong password")).toBe(false);
  });

  test("the same password hashes differently each time (salt)", async () => {
    const a = await argon2.hash("correct horse battery");
    const b = await argon2.hash("correct horse battery");
    expect(a).not.toBe(b);
  });
});
```

**SAY WHILE TYPING**

*Hashing. The hash starts with the algorithm's name, the right password verifies, a wrong one does not. And the second test proves the salt: the same password, hashed twice, gives two different hashes. These are the real argon two, on the real clock: hashing uses time inside, so we never fake the clock here.*

**TYPE chunk 2**

```ts
describe("tokens", () => {
  afterEach(() => {
    vi.useRealTimers(); // never leave the clock frozen for the next test
  });

  test("a token carries the user id", () => {
    const token = signToken(7, "test-secret");
    expect(verifyToken(token, "test-secret")).toBe(7);
  });
```

**SAY WHILE TYPING**

*Tokens. After each test, real timers again. First, the simple promise: a token for user seven verifies back to seven.*

**TYPE chunk 3**

```ts
  test("a token stops working after one hour", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-15T10:00:00Z"));
    const token = signToken(7, "test-secret");
    expect(verifyToken(token, "test-secret")).toBe(7);

    vi.setSystemTime(new Date("2026-12-15T11:00:01Z")); // one second past
    expect(() => verifyToken(token, "test-secret")).toThrow("jwt expired");
  });

  test("a token signed with another secret is refused", () => {
    const token = signToken(7, "someone-elses-secret");
    expect(() => verifyToken(token, "test-secret")).toThrow(
      "invalid signature",
    );
  });
});
```

**SAY WHILE TYPING**

*Fake timers, and a fixed moment: ten o'clock. Make a token, it works. Now jump to one second past eleven. The same token must throw "jwt expired". One hour, tested in a millisecond. And a token signed with someone else's secret is refused: invalid signature.*

**RUN** `npx vitest run tests/auth.test.ts`

**YOU SEE** `Tests  5 passed (5)`.

---

## Step 4 · Fake repositories

**GOAL:** *Repositories made of arrays, so the layers above can be tested without a database.*

**CONCEPT**

*This is why we built layers. Everything above the repository only knows the contract. So for tests, we write a second implementation of the contract that keeps data in an array. It is called a test double. It is fast, it starts empty for every test, and it can never touch real data. And because it is typed with the same interface as the Postgres one, the day the contract changes, the compiler forces the fake to follow.*

**VS CODE** Create `tests/fakes.ts`.


**TYPE chunk 1**

```ts
import { createApp } from "../src/app.js";
import type {
  Book,
  BookRepository,
} from "../src/repositories/book.repository.js";
import type {
  User,
  UserRepository,
} from "../src/repositories/user.repository.js";

// Test doubles: they keep data in arrays, so the tests need no database.
// They are typed as BookRepository and UserRepository, so `npm run typecheck` fails the
// day they stop matching the real ones.
```

**SAY WHILE TYPING**

*Import the contracts, as types. The comment is the reason this file exists.*

**TYPE chunk 2**

```ts
export function createFakeBookRepository(): BookRepository {
  const rows: { userId: number; book: Book }[] = [];
  return {
    async list(userId, { limit, offset }) {
      return rows
        .filter((row) => row.userId === userId)
        .map((row) => row.book)
        .slice(offset, offset + limit);
    },
    async get(userId, id) {
      return rows.find((row) => row.userId === userId && row.book.id === id)
        ?.book;
    },
    async create(userId, input) {
      const book = { id: rows.length + 1, ...input };
      rows.push({ userId, book });
      return book;
    },
  };
}
```

**SAY WHILE TYPING**

*The fake book repository. Each row remembers its owner. List keeps this user's rows and slices the page. Get finds a row with this owner and this id: the same ownership rule as the SQL. Create gives the next id and stores the owner. It is a few lines, and it behaves like the real thing in every way our routes care about.*

**TYPE chunk 3**

```ts
export function createFakeUserRepository(): UserRepository {
  const users: User[] = [];
  return {
    async findByEmail(email) {
      return users.find((user) => user.email === email);
    },
    async create(email, passwordHash) {
      if (users.some((user) => user.email === email)) return undefined;
      const user = { id: users.length + 1, email, passwordHash };
      users.push(user);
      return { id: user.id, email };
    },
  };
}
```

**SAY WHILE TYPING**

*The fake user repository, with the same promise as the real one: an email taken means undefined.*

**TYPE chunk 4**

```ts
// A fresh app with empty fakes: every test starts from nothing
export function makeApp() {
  return createApp({
    books: createFakeBookRepository(),
    users: createFakeUserRepository(),
    secret: "test-secret",
  });
}
```

**SAY WHILE TYPING**

*Make app builds a complete app on fresh, empty fakes, with a test secret. Each test calls it, so no test can see another test's data.*

---

## Step 5 · One layer, alone

**GOAL:** *Test the service's rules directly: no HTTP, no Express.*

**CONCEPT**

*A unit test checks one piece in isolation. The service holds our rules, like "someone else's book is a four oh four". Testing it alone is the fastest way to pin those rules down. If this test fails, we know the bug is in the service, not in a route or a query.*

**VS CODE** Create `tests/book.service.test.ts`.


**TYPE chunk 1**

```ts
import { describe, expect, test } from "vitest";
import { AppError } from "../src/errors.js";
import { createBookService } from "../src/services/book.service.js";
import { createFakeBookRepository } from "./fakes.js";

// A unit test of one layer: the service, with a fake repository under it.
// No HTTP, no database, no Express.
describe("book service", () => {
  const dune = { title: "Dune", author: "Frank Herbert", slug: "dune" };

  test("get returns the owner's book", async () => {
    const service = createBookService(createFakeBookRepository());
    const created = await service.create(1, dune);
    expect(await service.get(1, created.id)).toEqual(created);
  });
```

**SAY WHILE TYPING**

*Build the service on a fake repository, exactly like create app does with the real one. User one creates a book and gets it back.*

**TYPE chunk 2**

```ts
  test("get throws a 404 AppError for someone else's book", async () => {
    const service = createBookService(createFakeBookRepository());
    const created = await service.create(1, dune);

    const attempt = service.get(2, created.id);
    await expect(attempt).rejects.toThrow("book not found");
    await expect(attempt).rejects.toBeInstanceOf(AppError);
    await expect(attempt).rejects.toMatchObject({ status: 404 });
  });
```

**SAY WHILE TYPING**

*User two asks for user one's book. The promise must reject: with our message, as an app error, with status four oh four. Notice await expect: without the await, the test would finish before the promise settled, and pass without checking anything.*

**TYPE chunk 3**

```ts
  test("list pages through the user's books", async () => {
    const service = createBookService(createFakeBookRepository());
    for (const n of [1, 2, 3]) {
      await service.create(1, { ...dune, slug: `dune-${n}` });
    }
    const page = await service.list(1, { limit: 2, offset: 1 });
    expect(page.map((book) => book.slug)).toEqual(["dune-2", "dune-3"]);
  });
});
```

**SAY WHILE TYPING**

*Pagination: three books, limit two, offset one, gives the second and the third.*

---

## Step 6 · The whole API, through HTTP

**GOAL:** *Call the API the way a client does, with every layer real except the storage.*

**CONCEPT**

*An integration test checks that the pieces work together: routes, middleware, controllers, services, the error handler, the token guard. Supertest sends real HTTP requests to our app without starting a server or using a port. That works only because app dot t s never calls listen: the decision we made on the very first day.*

**VS CODE** Create `tests/api.test.ts`.


**TYPE chunk 1**

```ts
import request from "supertest";
import { describe, expect, test } from "vitest";
import { makeApp } from "./fakes.js";

type App = ReturnType<typeof makeApp>;

const dune = { title: "Dune", author: "Frank Herbert", slug: "dune" };

// Registers a user, logs in, and returns the token
async function registerAndLogin(app: App, email: string): Promise<string> {
  const credentials = { email, password: "a long enough password" };
  await request(app).post("/api/auth/register").send(credentials).expect(201);
  const login = await request(app)
    .post("/api/auth/login")
    .send(credentials)
    .expect(200);
  return login.body.token;
}
```

**SAY WHILE TYPING**

*A helper we will need in almost every test: register a user, log in, return the token. Dot expect two oh one inside the helper means: if registering fails, stop right here, with a clear message.*

**TYPE chunk 2**

```ts
describe("the basics", () => {
  test("GET /api/health answers ok", async () => {
    const res = await request(makeApp()).get("/api/health");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: "ok", message: "API is running" });
  });

  test("an unknown route gives 404 in the usual error shape", async () => {
    const res = await request(makeApp()).get("/does-not-exist");
    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: "Route not found" });
  });

  test("a broken JSON body gives 400, not 500", async () => {
    const res = await request(makeApp())
      .post("/api/auth/register")
      .set("Content-Type", "application/json")
      .send('{"email": ');
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "body is not valid JSON" });
  });
});
```

**SAY WHILE TYPING**

*The basics, including the template's old checks. Health answers. An unknown route gives four oh four in our error shape. And broken JSON gives four hundred, not five hundred: a bug that is easy to reintroduce by moving the error handler.*

**TYPE chunk 3**

```ts
describe("authentication", () => {
  test("register, log in, and call a protected route", async () => {
    const app = makeApp();
    const token = await registerAndLogin(app, "nino@example.com");
    const auth = `Bearer ${token}`;

    const created = await request(app)
      .post("/api/books")
      .set("Authorization", auth)
      .send(dune);
    expect(created.status).toBe(201);

    const list = await request(app)
      .get("/api/books")
      .set("Authorization", auth);
    expect(list.status).toBe(200);
    expect(list.body).toEqual([{ id: 1, ...dune }]);
  });
```

**SAY WHILE TYPING**

*The whole happy path: register, log in, create a book with the token, list it. If any layer breaks, this test breaks.*

**TYPE chunk 4**

```ts
  test("registering never returns the password or the hash", async () => {
    const res = await request(makeApp())
      .post("/api/auth/register")
      .send({ email: "nino@example.com", password: "a long enough password" });
    expect(res.body).toEqual({ id: 1, email: "nino@example.com" });
  });

  test("a wrong password and an unknown email get the same answer", async () => {
    const app = makeApp();
    await registerAndLogin(app, "nino@example.com");
    const wrong = await request(app)
      .post("/api/auth/login")
      .send({ email: "nino@example.com", password: "not the password" });
    const unknown = await request(app)
      .post("/api/auth/login")
      .send({ email: "nobody@example.com", password: "not the password" });
    expect(wrong.status).toBe(401);
    expect(unknown.status).toBe(401);
    expect(wrong.body).toEqual(unknown.body);
  });

  test("no token gives 401", async () => {
    const res = await request(makeApp()).get("/api/books");
    expect(res.status).toBe(401);
  });
```

**SAY WHILE TYPING**

*Three security promises. Registering never returns the hash: the body is exactly id and email, nothing more. A wrong password and an unknown email get the same answer, compared field by field. And no token, four oh one.*

**TYPE chunk 5**

```ts
  test("a tampered token gives 401", async () => {
    const app = makeApp();
    const token = await registerAndLogin(app, "nino@example.com");
    const [header, payload, signature] = token.split(".");
    const claims = JSON.parse(Buffer.from(payload!, "base64url").toString());
    const forged = Buffer.from(
      JSON.stringify({ ...claims, sub: "2" }),
    ).toString("base64url");

    const res = await request(app)
      .get("/api/books")
      .set("Authorization", `Bearer ${header}.${forged}.${signature}`);
    expect(res.status).toBe(401);
  });
});
```

**SAY WHILE TYPING**

*The tampered token, done the way an attacker would. Split the token into its three parts. Decode the payload, change the subject to user two, encode it again, and put the original signature back. The signature does not match the new payload, so: four oh one.*

**TYPE chunk 6**

```ts
describe("ownership and validation", () => {
  test("a second user cannot read the first user's book", async () => {
    const app = makeApp();
    const nino = await registerAndLogin(app, "nino@example.com");
    const luka = await registerAndLogin(app, "luka@example.com");

    const created = await request(app)
      .post("/api/books")
      .set("Authorization", `Bearer ${nino}`)
      .send(dune);

    const res = await request(app)
      .get(`/api/books/${created.body.id}`)
      .set("Authorization", `Bearer ${luka}`);
    expect(res.status).toBe(404);

    const list = await request(app)
      .get("/api/books")
      .set("Authorization", `Bearer ${luka}`);
    expect(list.body).toEqual([]);
  });
```

**SAY WHILE TYPING**

*The most important test of the series. Two users. Nino creates a book. Luka asks for it by id: four oh four. Luka lists his books: empty. This is the test that catches a query that forgot its owner.*

**TYPE chunk 7**

```ts
  test("a bad body gives 400 and the field message", async () => {
    const app = makeApp();
    const token = await registerAndLogin(app, "nino@example.com");

    const res = await request(app)
      .post("/api/books")
      .set("Authorization", `Bearer ${token}`)
      .send({ ...dune, slug: "Bad Slug" });
    expect(res.status).toBe(400);
    expect(res.body.details.slug).toEqual([
      "use lowercase letters, digits and hyphens",
    ]);
  });
});
```

**SAY WHILE TYPING**

*And a bad body gives four hundred, with the exact message on the slug field.*

**RUN**

```bash
npm test
```

**YOU SEE**

```
 Test Files  4 passed | 1 skipped (5)
      Tests  33 passed | 2 skipped (35)
```

*Thirty-three tests in about two seconds, most of it argon two. The skipped file is the database test: next step.*

**BREAK IT** · in `src/services/auth.service.ts`, change `if (!user || !ok)` to `if (!user)` and run `npm test`.

**YOU SEE**

```
 FAIL  tests/api.test.ts > authentication > a wrong password and an unknown email get the same answer
AssertionError: expected 200 to be 401 // Object.is equality

 ❯ tests/api.test.ts:78:26
```

**EXPLAIN THE RESULT**

*One deleted condition, and anyone who knows an email can log in as that person. The server still runs, the typecheck still passes, every manual request we tried in session eight with the right password still works. Only a test that tries the wrong password notices. Put the condition back.*

**ASK THE ROOM** *Which test would catch a book query that forgot `user_id`?* (The two-user test. With one user, every test would still pass.)

---

## Step 7 · One test on a real database

**GOAL:** *Prove the SQL itself, on a database that tests are allowed to destroy.*

**CONCEPT**

*Fakes prove the layers above the repository. They cannot prove our SQL: a typo in a query, a wrong column name, a missing join. For that, one test must run against real PostgreSQL. But never against your development database: this test wipes everything before it starts. Neon makes a separate database cheap: a branch, a copy of the database with its own connection string.*

**BROWSER** In Neon: **Branches** → **Create branch** → name `test`, from `main` → **Create**. Then **Connect**, choose the `test` branch, connection pooling on, and copy the string.

**VS CODE** In `.env` (projector paused), add it as `DATABASE_URL_TEST=...`, with `sslmode=verify-full`. In `.env.example`, add:

```bash
# Optional: a SEPARATE Neon branch for tests. The database test wipes it.
DATABASE_URL_TEST=
```

**VS CODE** Create `tests/pg-repository.test.ts`.


**TYPE chunk 1**

```ts
import pg from "pg";
import { afterAll, beforeAll, describe, expect, test } from "vitest";
import { migrate } from "../src/db/migrate.js";
import { createPgBookRepository } from "../src/repositories/book.pg-repository.js";
import { createPgUserRepository } from "../src/repositories/user.pg-repository.js";

// Runs only when a separate TEST database is configured (a Neon branch).
// It wipes that database, so it must never be your development one.
const url = process.env.DATABASE_URL_TEST;
const maybe = url ? describe : describe.skip;
```

**SAY WHILE TYPING**

*Read the test database address. If it is not set, describe dot skip: the tests are reported as skipped, never as passed. A classmate without a test branch still gets a green run, and an honest one.*

**TYPE chunk 2**

```ts
maybe("the PostgreSQL repositories (test database)", () => {
  const pool = new pg.Pool({ connectionString: url });

  beforeAll(async () => {
    await pool.query("DROP SCHEMA public CASCADE; CREATE SCHEMA public;");
    await migrate(pool); // the same migrations as production, from zero
  });

  afterAll(async () => {
    await pool.end();
  });
```

**SAY WHILE TYPING**

*Before all the tests: drop the whole schema, create it empty, and run our migrations from zero. This tests the migrations too: if 001 to 003 cannot build a database from nothing, we find out here, not on a new server. After all the tests, close the pool, or Vitest waits for it forever.*

**TYPE chunk 3**

```ts
  test("a created book comes back from list, with its author", async () => {
    const user = await createPgUserRepository(pool).create(
      "nino@example.com",
      "hash",
    );
    const books = createPgBookRepository(pool);
    await books.create(user!.id, {
      title: "Dune",
      author: "Frank Herbert",
      slug: "dune",
    });

    const found = await books.list(user!.id, { limit: 20, offset: 0 });
    expect(found).toHaveLength(1);
    expect(found[0]).toMatchObject({
      title: "Dune",
      author: "Frank Herbert",
      slug: "dune",
    });
  });
```

**SAY WHILE TYPING**

*The real repositories, on the real pool. Create a user, create a book, list it back. To match object checks only the fields we name, because the id depends on the database. If the join or a column name were wrong, this is where it would fail.*

**TYPE chunk 4**

```ts
  test("another user's book is invisible", async () => {
    const other = await createPgUserRepository(pool).create(
      "luka@example.com",
      "hash",
    );
    const books = createPgBookRepository(pool);
    expect(await books.list(other!.id, { limit: 20, offset: 0 })).toEqual([]);
  });
});
```

**SAY WHILE TYPING**

*And the ownership rule, in real SQL: a second user sees nothing.*

**RUN** `npm test`

**YOU SEE**

```
 Test Files  5 passed (5)
      Tests  35 passed (35)
```

**SQL EDITOR** Switch the editor to the `test` branch: `SELECT * FROM schema_migrations;` shows the three migrations, applied a moment ago by the test. Switch back to `main`: your development data is untouched.

---

## Step 8 · What coverage says

**GOAL:** *See which lines the tests ran, and learn what that number cannot tell you.*

**RUN**

```bash
npm run test:coverage
```

**YOU SEE** a table per folder, for example:

```
File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s
 src/services      |    91.3 |    85.71 |     100 |      95 |
 src/middleware    |   63.33 |    55.55 |   85.71 |   64.28 |
  error-handler.ts |   58.33 |       50 |     100 |   58.33 | 24-29
  logger.ts        |   28.57 |       50 |      50 |   16.66 | 6-13
```

**EXPLAIN THE RESULT**

*Coverage says which lines ran during the tests. The services are almost fully covered. The logger is not, because we switched it off in tests: fine. Error handler lines twenty-four to twenty-nine are the too-large body and the five hundred: we never tested them, and now we know.*

*And the trap: coverage counts lines that ran, not lines that were checked. A test with no expect at all could reach a hundred percent. Use the uncovered lines as a list of questions, never the percentage as a goal.*

**RUN**

```bash
npm run check
git add .
git commit -m "Session 09: unit, integration and database tests"
git tag session-09
git push origin main --tags
```

*Typecheck, thirty-five tests, build. This is the finished project: four layers, a real database with migrations, accounts, and tests at every height. Everything you need for your own demonstration on Thursday.*

*Commit, tag, push. The last tag of the Books API.*

---

## After the build

- Say: *your homework: a schema table, a hash or expiry test, integration tests with fakes that include one 401 and one two-user ownership check, and one bad body. Optional: the database test on your own Neon branch.*
- Finished copy: `docs/lecture-scripts/labs/session-09/books-api`.
- Go back to the deck for the homework slides and the demonstration checklist.

## If it goes wrong

| Symptom | Likely cause | Fix |
|---|---|---|
| a test passes but checks nothing | a missing `await` before `expect(...).rejects` or a supertest call | `await` every promise in a test |
| `jwt expired` in an unrelated test | fake timers left on | `afterEach(() => { vi.useRealTimers(); })` |
| tests pass alone, fail together | shared state between tests | build a fresh `makeApp()` in each test |
| the database test is skipped | `DATABASE_URL_TEST` missing from `.env` | add the test branch's URL |
| the database test hangs at the end | the pool is not closed | `afterAll(() => pool.end())` |
| `relation "books" does not exist` in the database test | a migration failed while building from zero | read the error above it; fix the migration |
| your development data vanished | `DATABASE_URL_TEST` pointed at the main branch | always a separate branch; restore from Neon's history |
