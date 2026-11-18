# Session 9 script: Testing with Vitest

**Tuesday 15 December, 20:00 · up to 90 minutes · the deck: `presentations/sessions/09-testing-with-vitest`**

**Pinned sentence:** *Tests are what let you change code without being afraid of it.*

> **Why testing comes here.** By now there is something worth protecting: a login that must keep working, rules about who may see what, and a database behind it. Say so at the start: you have checked by hand in Thunder Client eight times, which is exactly why the next ninety minutes will not feel like a chore. **Do not cut steps 6 to 8** (the first integration test, the fake store, the auth flow). They are the point of the session.

---

## How to read this script

| You see | It means |
|---|---|
| *Text in italics* | **Say this out loud**, word for word. Everything else is an instruction to you. |
| **SLIDE 5** | Go to that slide (number in the bottom right). |
| **CLICK** | Press the right arrow once. |
| **VS CODE** | Switch to VS Code and do the thing described. |
| **TYPE** | Type this code. Do not paste it. |
| **RUN** | Run this command in the terminal. |
| **YOU SEE** | What should appear. |
| **ASK** | Ask the room, then count to five in your head. |

**Rules for nerves.** Short sentences, one breath each. You may read everything.

---

## Before the session (15 minutes before)

- [ ] Deck: `cd presentations`, `node scripts/run.mjs dev 9`, press **F**.
- [ ] Your session 8 project open and working (`npm run typecheck` clean). PostgreSQL running if you want the real-database test.
- [ ] A finished copy: `docs/demo/s09` (schema, auth, HTTP and PostgreSQL suites).
- [ ] Add `coverage` to `.gitignore` (you will do it live, but check it is not there already).
- [ ] If you want the real-database test: a **separate** database for tests, and its URL ready as `DATABASE_URL_TEST`. **Never the development database**, because tests wipe tables.
- [ ] Remind yourself of the demonstration (session 10) checklist: you post it **after** this session.

## The map of the 90 minutes

| Minutes | What | Slides | VS Code |
|---|---|---|---|
| 0 to 10 | Review of session 8 | 1, 2 | student repos |
| 10 to 30 | Concept | 3 to 14 | none |
| 30 to 34 | Install and run | 15, 16 | V1 |
| 34 to 39 | A unit test with `test.each` | 17 | V2 |
| 39 to 42 | The scripted failure: a red test | 18 | V3 |
| 42 to 44 | The hash test | 19 | V4 |
| 44 to 46 | **Pause** | stay put | none |
| 46 to 50 | An expired token, no waiting | 20, 21 | V5 |
| 50 to 52 | The first integration test | 22 | V6 |
| 52 to 56 | A fake store | 23 to 25 | V7 |
| 56 to 61 | The auth flow end to end | 26 to 28 | V8 |
| 61 to 62 | A bad body | 29 | V9 |
| 62 to 65 | One test on the real database, and coverage | 30 to 32 | V10, V11 |
| 65 to 85 | **Classwork** (you stay quiet) | 35 | none |
| 85 to 90 | Wrap-up, and the demonstration brief | 33, 34, 35 to 38 | `git tag` |

If you fall behind: say V10 and V11 instead of showing them. **Never cut** V6, V7, V8.

---

# 0 to 10 minutes · Review

## SLIDE 1 · Cover

*Welcome back. This is session nine: testing with Vitest.*

*The pinned sentence: tests are what let you change code without being afraid of it.*

## SLIDE 2 · What we'll do

**CLICK** six times.

**CLICK** *One: why test. A test is a small program that checks your code.*

**CLICK** *Two: the Vitest vocabulary. Test, expect, test dot each, and to throw.*

**CLICK** *Three: unit tests and integration tests. One function, or the whole app over HTTP.*

**CLICK** *Four: isolation. Fake stores, fake timers, a test database.*

**CLICK** *Five: build it live. A schema, a hash, a token, the auth flow end to end.*

**CLICK** *Six: the real database, and coverage. What a fake cannot prove.*

*A quick review of session eight. I look for the usual mistakes: ownership missing, or a token with no expiry. I fix one on screen.*

**VS CODE** Open a student repo and fix one mistake aloud.

*And now I tell you something. Nothing in this room has ever been tested automatically. Today fixes that.*

---

# 10 to 30 minutes · Concept

## SLIDE 3 · "Has any of your code been tested automatically?"

*A question. Has any of your code been tested automatically?*

**ASK** Wait.

**CLICK** *Nope.*

**CLICK** *Eight sessions of Thunder Client and typecheck. Now there is something worth protecting.*

## SLIDE 4 · A test is a small program

*A test is a small program. It runs your code, and checks the answer.*

*It is the cheapest way to find out that a change broke something, and the only quick way.*

*Checking by hand costs the same every time. A test costs once, then runs in a second.*

**CLICK** *By now there is a login that must keep working, rules about who may see what, and a database behind it. That is what tests protect.*

**CLICK** *And it forces one design question: how do I call this without side effects? Sessions three and five already answered it. Create app with a store, and listen kept out of app dot ts.*

## SLIDE 5 · The whole vocabulary

*Here is the whole vocabulary. Eight things.*

*Test, with a name and a function: one test case. Describe: group related tests. Expect, to be: for primitives, compared with Object dot is. Expect, to equal: for objects and arrays, compared by value. Expect a function, to throw: a synchronous error. Await expect a promise, rejects, to throw: an async error. Before each and after each: setup and cleanup. And test dot each: one test per row of a table.*

**CLICK** *Everything is imported explicitly: import describe, expect, test from vitest. That also keeps tsc happy with no extra type package.*

## SLIDE 6 · Your first test

*Your first test. One plus one is two.*

*I import test and expect. I write one test. And run it.*

**CLICK** *Npm test. One test file, one test, passed.*

## SLIDE 7 · toBe or toEqual?

*To be, or to equal.*

*Two plus two to be four. A number: to be. An object: to equal. And an object to be an object, with the same content, fails: two different objects.*

**CLICK** *To be means the very same value. Two objects that look alike are not the same object. For objects and arrays, use to equal, which compares by content.*

## SLIDE 8 · Testing errors

*Testing errors.*

*A synchronous error: wrap the call in a function. Expect that function to throw.*

*An asynchronous error: await expect of the promise, rejects, to throw.*

**CLICK** *Forget the await, and the assertion floats free. A bare expect of a promise, resolves, failed with: promise was not awaited. Await every async matcher.*

## SLIDE 9 · test.each: a table of cases

*Test dot each. A table of cases.*

*A list of rows: a label, a slug, and whether it is valid. One test per row.*

**CLICK** *The shortest way to cover a validation schema. Session six's printed table, now a test that runs every time. Each row is its own named test in the output.*

## SLIDE 10 · Unit and integration

*Two kinds of test.*

*Unit: one function. No server, no database. A Zod schema, a password hash, a token check. Fast and precise: when it fails, you know where.*

*Integration: the whole app, called the way a client would call it, through HTTP. Routes, middleware, validation, errors working together. Slower and broader.*

**CLICK** *You need both. Units pin down the logic. Integration tests catch the wiring mistakes that units cannot see.*

## SLIDE 11 · Supertest: no port opened

*Supertest. No port opened.*

*Request of create app, dot get health. Expect the status to be two hundred.*

**CLICK** *Supertest binds the app to a temporary port, makes the request, and closes it. You never start the dev server.*

*That only works because create app never calls listen. Session five's decision pays off here. And always await the chain, or the request may never be sent.*

## SLIDE 12 · The one rule

*Isolation. The one rule.*

*Tests need a store for the routes: they get a fake store, backed by an array. They need files: a temporary folder. They need the clock: fake timers. And they need SQL proof: a separate test database.*

**CLICK** *A test that reads or writes your real data is a bug waiting to happen. Tests wipe tables. Never point them at the development database.*

## SLIDE 13 · TypeScript and devDependencies

*The TypeScript side.*

*Vite runs the TypeScript and the module imports. Tests import from vitest explicitly.*

*Types are checked by npm run typecheck, not by the test run. Run both.*

*Vitest, supertest, and their types are dev dependencies. The running server never needs them. That answers the question session one raised.*

**CLICK** *Add coverage to dot gitignore now. Test output does not belong in Git.*

## SLIDE 14 · Vitest here, others elsewhere

*A word on choosing a runner.*

*Vitest fits our TypeScript and module setup, with a short npm script. Jest is common on existing teams. Node also ships its own test runner.*

**CLICK** *Assertions, isolation, and HTTP tests transfer across runners. In an existing project, follow its runner. There is a comparison document in the repository.*

---

# 30 to 34 minutes · Install and run

## SLIDE 15 · Eleven steps, typed live

*Eleven steps. Let us start.*

*Short on time: I say ten and eleven. Never six to eight: they are the point of the session.*

## SLIDE 16 · Install and run

**RUN**

```
npm install -D vitest@5.1.0 @vitest/coverage-v8@5.1.0 supertest @types/supertest
```

**VS CODE** Add the scripts to `package.json`.

**TYPE**

```json
"scripts": {
  "test": "vitest run",
  "test:coverage": "vitest run --coverage"
}
```

(Keep the scripts you already have.)

**VS CODE** Create `src/hello.test.ts`.

**TYPE**

```ts
import { expect, test } from "vitest";

test("one plus one", () => {
  expect(1 + 1).toBe(2);
});
```

**RUN**

```
npm test
```

**YOU SEE** one test passed.

**CLICK** *The runner finds files named dot test dot ts in src. Vitest run runs once and exits. Plain vitest keeps watching.*

**DO:** Delete `src/hello.test.ts`. Add `coverage` to `.gitignore` now.

---

# 34 to 39 minutes · A unit test with test.each

## SLIDE 17 · The schema, as a test

**VS CODE** Create `src/schema.test.ts`.

**TYPE**

```ts
import { describe, expect, test } from "vitest";
import { NewBook } from "./schema";

describe("NewBook", () => {
  const good = { title: "Dune", author: "Frank Herbert", slug: "dune" };

  test.each([
    ["a plain slug", "dune", true],
    ["with a hyphen", "dune-messiah", true],
    ["with a digit", "dune2", true],
    ["capitals and a space", "Bad Slug", false],
    ["a trailing hyphen", "trailing-", false],
    ["empty", "", false],
  ])("slug: %s", (_label, slug, valid) => {
    expect(NewBook.safeParse({ ...good, slug }).success).toBe(valid);
  });

  test("a missing title is reported on the title field", () => {
    const result = NewBook.safeParse({ ...good, title: "" });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe("title is required");
    }
  });
});
```

*This is session six's printed table, now a test.*

**RUN**

```
npm test
```

**YOU SEE** seven tests pass.

**CLICK** *Six slugs plus the title test: seven tests pass. Test your schema, not that Zod rejects a string.*

---

# 39 to 42 minutes · The scripted failure: a red test

## SLIDE 18 · A red test, read aloud

**VS CODE** In the table, change the expected value for `"Bad Slug"` from `false` to `true`.

**RUN**

```
npm test
```

**YOU SEE**

```
FAIL  src/schema.test.ts > NewBook > slug: capitals and a space
AssertionError: expected false to be true // Object.is equality
- Expected
+ Received
```

*Read it with me. Assertion error: expected false to be true. Object dot is equality. And the diff: expected, received.*

**ASK** *Which is wrong: the schema, or the expectation?* Let the class answer.

**CLICK** *Check before you touch anything. Here the expectation was wrong. Restore it. Never edit a test just to make it green.*

**VS CODE** Restore `false`.

---

# 42 to 44 minutes · The hash test

## SLIDE 19 · The hash test

**VS CODE** Create `src/auth.test.ts`.

**TYPE**

```ts
import { afterEach, describe, expect, vi, test } from "vitest";
import argon2 from "argon2";
import jwt from "jsonwebtoken";
import { signToken } from "./auth";

describe("password hashing", () => {
  test("the right password verifies and the wrong one does not", async () => {
    const hash = await argon2.hash("correct horse battery");
    expect(hash.startsWith("$argon2id$")).toBe(true);
    expect(await argon2.verify(hash, "correct horse battery")).toBe(true);
    expect(await argon2.verify(hash, "wrong password")).toBe(false);
  });
});
```

**RUN**

```
npm test
```

**YOU SEE** eight tests pass.

**CLICK** *It takes a fraction of a second, because hashing is slow by design. Keep hash tests on real time, so a clock change stays local to the expiry test.*

---

# 44 to 46 minutes · Pause

*Two minutes. Questions in the text channel.*

**IF NO QUESTIONS:** *Here is one. Why does the test use a separate fake, and not my real data?* (Answer: tests wipe or change data. A test must never touch your development database.)

---

# 46 to 50 minutes · An expired token, no waiting

## SLIDE 20 · An expired token, no waiting

**VS CODE** Add to `src/auth.test.ts`.

**TYPE**

```ts
describe("tokens", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  test("a token stops working after it expires", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-15T10:00:00Z"));
    const token = signToken(7, "test-secret");
    expect(jwt.verify(token, "test-secret", { algorithms: ["HS256"] })).toMatchObject({ sub: "7" });

    vi.setSystemTime(new Date("2026-12-15T11:00:01Z")); // one second past the hour
    expect(() => jwt.verify(token, "test-secret", { algorithms: ["HS256"] })).toThrow("jwt expired");
  });
});
```

**RUN**

```
npm test
```

**YOU SEE** the test passes, and it ran instantly.

**CLICK** *The clock moves. Nobody waits an hour.*

## SLIDE 21 · Fake timers: three rules

*Three rules for fake timers.*

*One: set the clock before signing the token, then move it past the expiry before verifying.*

*Two: restore the real clock in after each. A leaked fake clock disturbs every test after it.*

*Three: keep slow real-time work, like the argon2 hash, outside fake-timer tests.*

**CLICK** *A test that passes only because the clock was left fake by another test is worse than no test. Each test restores what it changed.*

---

# 50 to 52 minutes · The first integration test

## SLIDE 22 · The first integration test

**VS CODE** Create `src/app.test.ts`.

**TYPE**

```ts
import { expect, test } from "vitest";
import request from "supertest";
import { createApp } from "./app";

test("GET /health answers ok", async () => {
  const res = await request(createApp({ store: {} as never, users: {} as never, secret: "test-secret" })).get("/health");
  expect(res.status).toBe(200);
  expect(res.body).toEqual({ status: "ok" });
});
```

**RUN**

```
npm test
```

**YOU SEE** the test passes.

**CLICK** *The whole app, called like a client, with no port opened. The placeholders with as never are for stores that slash health never touches. The next step builds real fakes.*

*This is the smallest integration test there is. Say it: session five's decision pays off here.*

---

# 52 to 56 minutes · A fake store

## SLIDE 23 · A fake store

**VS CODE** In `src/app.test.ts`, replace the start of the file. Add the imports and the fake store.

**TYPE**

```ts
import { describe, expect, test } from "vitest";
import request from "supertest";
import { createApp } from "./app";
import type { Book, Store } from "./store";
import type { User, UserStore } from "./users";

function createFakeStore(): Store {
  const rows: { userId: number; book: Book }[] = [];
  return {
    async list(userId) {
      return rows.filter((r) => r.userId === userId).map((r) => r.book);
    },
    async get(userId, id) {
      return rows.find((r) => r.userId === userId && r.book.id === id)?.book;
    },
    async create(userId, input) {
      const book = { id: rows.length + 1, ...input };
      rows.push({ userId, book });
      return book;
    },
  };
}
```

**CLICK** *Same interface as the real store, backed by an array. Even the ownership rule, user id equals user id, is in the fake.*

## SLIDE 24 · Fake users, and makeApp

**TYPE**

```ts
function createFakeUsers(): UserStore {
  const users: User[] = [];
  return {
    async findByEmail(email) {
      return users.find((u) => u.email === email);
    },
    async create(email, passwordHash) {
      if (users.some((u) => u.email === email)) return undefined;
      const user = { id: users.length + 1, email, passwordHash };
      users.push(user);
      return { id: user.id, email };
    },
  };
}

function makeApp() {
  return createApp({ store: createFakeStore(), users: createFakeUsers(), secret: "test-secret" });
}
```

*Make app builds the app with the two fakes and a test secret.*

## SLIDE 25 · A fake that cannot drift

*Why type the fake as Store?*

**CLICK** *Leave out the get method.*

**RUN**

```
npm run typecheck
```

**YOU SEE** `error TS2741: Property 'get' is missing in type ... but required in type 'Store'.`

**CLICK** *The routes never import the real store. They receive it. The fakes are typed Store and UserStore, so the compiler checks them against the real contract. Tests run in milliseconds, need no database, and cannot damage anything.*

*This is the only place data lives in memory, and only inside tests. A test double. Not a storage design.*

**DO:** Put the `get` method back.

---

# 56 to 61 minutes · The auth flow end to end

## SLIDE 26 · The auth flow, end to end

**VS CODE** Add a helper and the first test.

**TYPE**

```ts
async function registerAndLogin(app: ReturnType<typeof makeApp>, email: string) {
  const credentials = { email, password: "a long enough password" };
  await request(app).post("/auth/register").send(credentials).expect(201);
  const login = await request(app).post("/auth/login").send(credentials).expect(200);
  return login.body.token as string;
}

const dune = { title: "Dune", author: "Frank Herbert", slug: "dune" };

describe("the API", () => {
  test("GET /health answers ok", async () => {
    const res = await request(makeApp()).get("/health");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: "ok" });
  });

  test("register, log in, and call a protected route", async () => {
    const app = makeApp();
    const token = await registerAndLogin(app, "nino@example.com");

    const created = await request(app).post("/books").set("Authorization", `Bearer ${token}`).send(dune);
    expect(created.status).toBe(201);

    const list = await request(app).get("/books").set("Authorization", `Bearer ${token}`);
    expect(list.status).toBe(200);
    expect(list.body).toEqual([{ id: 1, ...dune }]);
  });
});
```

*Register. Log in. Take the token. Create a book. List it.*

**RUN**

```
npm test
```

**YOU SEE** the tests pass.

## SLIDE 27 · Session 8, automated

*Now the other tests. No token. A tampered token. A second user.*

**TYPE** (inside the same `describe`)

```ts
  test("no token gives 401", async () => {
    const res = await request(makeApp()).get("/books");
    expect(res.status).toBe(401);
  });

  test("a second user cannot read the first user's book", async () => {
    const app = makeApp();
    const tokenA = await registerAndLogin(app, "nino@example.com");
    const tokenB = await registerAndLogin(app, "luka@example.com");
    const created = await request(app).post("/books").set("Authorization", `Bearer ${tokenA}`).send(dune);

    const res = await request(app).get(`/books/${created.body.id}`).set("Authorization", `Bearer ${tokenB}`);
    expect(res.status).toBe(404);
  });
```

**CLICK** *Every by-hand check from session eight is now a test that runs in a second. A fresh make app in each test: no test depends on another's order.*

## SLIDE 28 · The tampered token test

**TYPE** (also inside the `describe`)

```ts
  test("a tampered token gives 401", async () => {
    const app = makeApp();
    const token = await registerAndLogin(app, "nino@example.com");
    const [header, payload, signature] = token.split(".");
    const forged = Buffer.from(JSON.stringify({ ...JSON.parse(Buffer.from(payload!, "base64url").toString()), sub: "2" })).toString("base64url");

    const res = await request(app).get("/books").set("Authorization", `Bearer ${header}.${forged}.${signature}`);
    expect(res.status).toBe(401);
  });
```

**RUN**

```
npm test
```

**YOU SEE** all tests pass.

*Register, log in, create and list. No token. A tampered token. A second user. A second of automatic work, instead of five minutes in Thunder Client.*

---

# 61 to 62 minutes · A bad body

## SLIDE 29 · A bad body gives 400

**TYPE** (inside the `describe`)

```ts
  test("a bad body gives 400 and the field message", async () => {
    const app = makeApp();
    const token = await registerAndLogin(app, "nino@example.com");

    const res = await request(app).post("/books").set("Authorization", `Bearer ${token}`).send({ ...dune, slug: "Bad Slug" });
    expect(res.status).toBe(400);
    expect(res.body.details.slug).toEqual(["use lowercase letters, digits and hyphens"]);
  });
```

**RUN**

```
npm test
```

**CLICK** *Session six's field-level messages, now guarded. If someone changes the schema message, this test says so.*

---

# 62 to 65 minutes · The real database, and coverage

## SLIDE 30 · One test on the real database

**VS CODE** Create `src/pg-store.test.ts`.

**TYPE**

```ts
import { afterAll, beforeAll, describe, expect, test } from "vitest";
import { readFile } from "node:fs/promises";
import path from "node:path";
import pg from "pg";
import { createPgStore } from "./pg-store";
import { createPgUserStore } from "./users";

// Runs only when a separate TEST database is configured. Tests wipe tables: never point this at your real data.
const url = process.env.DATABASE_URL_TEST;
const maybe = url ? describe : describe.skip;

maybe("the PostgreSQL store (test database)", () => {
  const pool = new pg.Pool({ connectionString: url });

  beforeAll(async () => {
    await pool.query(await readFile(path.join(import.meta.dirname, "..", "schema.sql"), "utf-8"));
  });

  afterAll(async () => {
    await pool.end();
  });

  test("a created book comes back from list, with its author", async () => {
    const user = await createPgUserStore(pool).create("nino@example.com", "hash");
    const store = createPgStore(pool);

    await store.create(user!.id, { title: "Dune", author: "Frank Herbert", slug: "dune" });

    const books = await store.list(user!.id);
    expect(books).toHaveLength(1);
    expect(books[0]).toMatchObject({ title: "Dune", author: "Frank Herbert", slug: "dune" });
  });
});
```

*If the variable is not set, the whole suite is skipped. So everyone's npm test still passes.*

## SLIDE 31 · What a fake cannot prove

*A fake store proves the routes are right. Only the real database proves the SQL is right.*

*Database URL test is a dedicated database. Schema dot sql drops and recreates the tables, so it must never be the development one.*

*PowerShell: set dollar env colon DATABASE_URL_TEST in the terminal before npm test.*

**RUN** (only if you set up a test database)

```
DATABASE_URL_TEST=postgres://user:password@localhost:5432/books_test npm test
```

(On PowerShell: `$env:DATABASE_URL_TEST = "..."; npm test`.)

**CLICK** *Pointed at real data, this suite wipes it. Run it twice: the second run is the check that your tests are isolated.*

## SLIDE 32 · Coverage, honestly

**RUN**

```
npm run test:coverage
```

**YOU SEE** a table of statements, branches, functions, and lines.

**CLICK** *With PostgreSQL skipped, the demo run reported about sixty-seven percent of lines overall, and ninety-seven point five in app dot ts.*

**CLICK** *It shows what is not tested. It does not show that what is tested is correct. Open coverage slash index dot html for the report by file. Aim at the paths that matter, not at the number. One hundred percent means every line ran, not that anything was checked.*

*If you are short on time, say ten and eleven instead of showing them.*

---

# 65 to 85 minutes · Classwork

## SLIDE 35 · Add tests (the checklist on screen)

*Twenty minutes. Two exercises.*

*One: a schema table in your own project. Write a test dot each for your own validation schema with at least two valid and three invalid inputs, including the regex field. Done when npm test prints the table passing.*

*Two: one integration test in your own project. A request that should return four oh one, no token, or four hundred, a bad body, using a fake store typed as Store. Done when it passes, and it does not touch your database.*

*If you finish early: write the ownership test, where the second user gets four oh four. Then help a neighbour in the collaboration room.*

**DO:** Go quiet. Watch the text channel.

---

# 85 to 90 minutes · Wrap-up

## SLIDE 33 · Failures you can show

*A few failures to remember.*

*A wrong expectation: expected false to be true. A bare request with expect four oh four, with no await: it passed without sending a request. Always await. A typo in an import path: cannot find module. And a type imported with a plain import: erased, the test passes, and tsc raises an error. Use import type, and run both checks.*

## SLIDE 34 · The usual mistakes

*Mistakes for later. Three to say aloud: a floating request that is not awaited. Tests that touch the development database. And leaking fake timers.*

## SLIDE 35 · Add tests

*Your homework. About an hour.*

**CLICK** *A test dot each for your schema. Valid, invalid, and the regex field.*

**CLICK** *A hash test, and an expired-token test with fake timers.*

**CLICK** *A fake store: login, two hundred on a protected route, four oh one, tampered four oh one, and ownership four oh four.*

**CLICK** *One bad-body test returning four hundred.*

**CLICK** *Optional: one round trip on database URL test.*

**CLICK** *This is what done looks like. Npm test passes. Typecheck is clean. And no test touches the development database.*

*Remember: your university courses come first. The homework is extra. If you have an exam this week, send me a message and we will make it smaller.*

## SLIDE 36 · Make it demo-ready

*Also this week: make your project demo-ready. The demonstration is on Thursday.*

*Run it from a fresh clone, in a clean folder. Install. Copy dot env dot example. Set JWT secret. Create the database from schema dot sql. Run typecheck. Start it. If it does not start there, it will not start anywhere.*

*The README says how to run it and has the endpoint table. Dot env dot example contains no real secrets.*

*There is seed data, or a seed script, so the demo is not an empty list.*

*The frontend sends the authorization header and handles four hundred, four oh one, and four oh four, not only success. CORS origin names where the frontend runs.*

*Typecheck and npm test pass. And be ready to explain one design decision.*

**CLICK** *I will post this checklist in the text channel. It is also the CS534 submission checklist. Optional: put it online. Do not start that on the sixteenth.*

## SLIDE 37 · Six myths, busted (skip if short)

**CLICK** six times.

*Tests slow me down: checking by hand slows you down, every time. Hundred percent coverage means it works: every line ran, nothing says anything was checked. A fake store is a cheat: it proves the routes, a real-database test proves the SQL. A green test is a good test: break the code on purpose and see it go red. I should test Zod itself: test that your schema rejects a bad slug. Tests can use my dev database: they wipe tables.*

## SLIDE 38 · Checkpoint

*You made it. Session nine is done.*

*Push your tests. Post in the homework channel as S9.*

*Next session: demonstrations. You show your API, and explain one decision. Thank you.*

---

# After the session

**RUN**

```
git tag session-09
git push --tags
```

- [ ] **Post the demonstration checklist in the text channel** (slide 36).
- [ ] Post the recording and the homework spec.

## If it goes wrong

| Problem | What to do |
|---|---|
| `Cannot find module './auth'` | The path is wrong or the file is in another folder. Check the import. |
| The hash test is slow | It is on real time and about a second at most. That is normal. |
| A fake-timer test breaks another test | You forgot `afterEach(() => vi.useRealTimers())`. |
| A test passes without sending a request | You forgot `await` on the Supertest chain. |
| You blank | *"Let me read the next point from my notes."* |
