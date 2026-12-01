---
theme: ../../theme
title: "Session 9 · Testing with Vitest"
layout: jessie
mascot: none
clicks: 1
---

<Cover :n="9" title="Testing with Vitest" when="Tue 15 Dec · 20:00" pinned="Tests are what let you change code without being afraid of it." />

---
layout: jessie
mascot: "waving|thinking|coding|thinking|coding|startled|happy"
say: "Welcome back!|First: why test, and the vocabulary.|Then: unit tests against integration tests.|Then: isolation, the one rule.|Then: build the tests live.|Then: the real database, and coverage.|And your tests!"
clicks: 6
transition: jump
---

<div class="s-head"><div class="j-kicker">Today · up to 90 minutes</div><h1 class="j-title">What we'll do</h1></div>
<div class="s-agenda">
  <div v-click class="row"><div class="num">1</div><div class="txt">Why test<small>a test is a small program that checks your code</small></div></div>
  <div v-click class="row"><div class="num">2</div><div class="txt">Vitest vocabulary<small><code>test</code>, <code>expect</code>, <code>test.each</code>, <code>toThrow</code></small></div></div>
  <div v-click class="row"><div class="num">3</div><div class="txt">Unit and integration tests<small>one function, or the whole app over HTTP</small></div></div>
  <div v-click class="row"><div class="num">4</div><div class="txt">Isolation<small>fake repositories, fake timers, a test database</small></div></div>
  <div v-click class="row"><div class="num">5</div><div class="txt">Build it live<small>schema, hash, token, the auth flow end to end</small></div></div>
  <div v-click class="row"><div class="num">6</div><div class="txt">Real database and coverage<small>what a fake cannot prove</small></div></div>
</div>

---
layout: jessie
mascot: "thinking|startled|laughing"
say: "Has anything here been tested automatically?|Nope. Eight sessions by hand.|You have felt that cost. Today we fix it."
clicks: 2
---

<div class="s-question">
  <h1 class="j-title">Has any of your code been <span class="j-hl">tested automatically</span>?</h1>
  <div v-click class="answer j-glitch" style="color: var(--red)">Nope.</div>
  <div v-click class="why">Eight sessions of Thunder Client and <code>typecheck</code>. Now there is something worth protecting.</div>
</div>

---
layout: jessie
mascot: none
clicks: 2
---

<div class="s-head"><div class="j-kicker">01 · Why test</div><h1 class="j-title">A test is a <span class="j-hl">small program</span></h1></div>

<div class="pts">

- It **runs your code** and **checks the answer**.
- It is the cheapest way to find out that a change broke something, and the only **quick** way.
- Checking by hand costs the same every time. A test costs once, then runs in a second.

</div>

<div v-click class="rule">By now there is a login that must keep working, rules about who may see what, and a database behind it. That is what tests protect.</div>

<div v-click class="note">It also forces one useful design question: <b>how do I call this without side effects?</b> Sessions 3 and 5 already answered it: <code>createApp({ books, users, secret })</code>, and <code>listen</code> kept out of <code>app.ts</code>.</div>

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">02 · Vitest</div><h1 class="j-title">The whole <span class="j-hl">vocabulary</span></h1></div>

<div class="tbl">

| You write | It means |
|---|---|
| `test("name", fn)` (or `it`) | one test case |
| `describe("group", fn)` | group related tests |
| `expect(v).toBe(x)` | primitives, compared with `Object.is` |
| `expect(v).toEqual(x)` | objects and arrays, compared by value |
| `expect(fn).toThrow("msg")` | a sync error |
| `await expect(p).rejects.toThrow()` | an async error |
| `beforeEach`, `afterEach` | setup and cleanup around each test |
| `test.each(table)` | one test per row of a table |

</div>

<div v-click class="note">Everything is <b>imported explicitly</b>: <code>import { describe, expect, test } from "vitest"</code>. That also keeps <code>tsc</code> happy with no extra type package.</div>

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">02 · Vitest</div><h1 class="j-title">Your first <span class="j-hl">test</span></h1></div>

```ts
// tests/hello.test.ts
import { expect, test } from "vitest";

test("one plus one", () => {
  expect(1 + 1).toBe(2);
});
```

<div v-click class="j-term">

```text
$ npm test
 ✓ tests/hello.test.ts (1 test)
 Test Files  1 passed (1)
      Tests  1 passed (1)
```

</div>

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">02 · Vitest</div><h1 class="j-title"><span class="j-hl">toBe</span> or <span class="j-hl">toEqual</span>?</h1></div>

```ts
expect(2 + 2).toBe(4);                       // a number: toBe
expect({ id: 1 }).toEqual({ id: 1 });        // an object: toEqual
expect({ id: 1 }).toBe({ id: 1 });           // FAILS: two different objects
```

<div v-click class="rule"><code>toBe</code> means "the very same value" (<code>Object.is</code>). Two objects that look alike are <b>not</b> the same object. For objects and arrays use <code>toEqual</code>, which compares by content.</div>

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">02 · Vitest</div><h1 class="j-title">Testing <span class="j-hl">errors</span></h1></div>

```ts
// synchronous: wrap the call in a function
expect(() => verifyToken(bad)).toThrow("jwt expired");

// asynchronous: await the matcher
await expect(loadBook(999)).rejects.toThrow("not found");
```

<div v-click class="rule bad">Forget the <code>await</code> and the assertion floats free. A bare <code>expect(Promise.resolve(1)).resolves.toBe(1)</code> failed with <code>Promise returned by ... was not awaited</code>. <b>Await every async matcher.</b></div>

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">02 · Vitest</div><h1 class="j-title"><span class="j-hl">test.each</span>: a table of cases</h1></div>

```ts
test.each([
  ["a plain slug",           "dune",      true],
  ["with a hyphen",          "dune-messiah", true],
  ["capitals and a space",   "Bad Slug",  false],
  ["a trailing hyphen",      "trailing-", false],
  ["empty",                  "",          false],
])("slug: %s", (_label, slug, valid) => {
  expect(NewBook.safeParse({ ...good, slug }).success).toBe(valid);
});
```

<div v-click class="rule">The shortest way to cover a validation schema. Session 6's printed table, now a test that runs every time. Each row is its own named test in the output.</div>

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">03 · Two kinds of test</div><h1 class="j-title">Unit and <span class="j-hl">integration</span></h1></div>

<div class="cols">
<div class="pn">

#### Unit

One function. **No server, no database.**

A Zod schema, a password hash, a token check.

Fast, precise: when it fails you know where.

</div>
<div class="pn">

#### Integration

The **whole app**, called the way a client would call it: through **HTTP**.

Routes, middleware, validation, errors working together.

Slower, broader: proves the pieces fit.

</div>
</div>

<div v-click class="rule">You need both. Units pin down the logic. Integration tests catch the wiring mistakes that units cannot see.</div>

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">03 · Integration</div><h1 class="j-title">Supertest: <span class="j-hl">no port opened</span></h1></div>

```ts
import request from "supertest";
import { createApp } from "../src/app.js";

const res = await request(createApp({ books, users, secret })).get("/api/health");
expect(res.status).toBe(200);
```

<div v-click class="pts sm">

- `supertest` binds the app to a **temporary ephemeral port**, makes the request, and closes it. You never start the dev server.
- That only works because `createApp` **never calls `listen`**. Supertest manages the server's lifetime. Session 5's decision pays off here.
- Always `await` the chain, or the request may never be sent.

</div>

---
layout: jessie
mascot: "thinking|startled"
say: "What happens when a test touches real data?|It can destroy it. Isolation is the rule."
clicks: 1
---

<div class="s-head"><div class="j-kicker">04 · Isolation</div><h1 class="j-title">The one <span class="j-hl">rule</span></h1></div>

<div class="tbl sm">

| Tests need | They get |
|---|---|
| a repository for the routes | a **fake repository** backed by an array |
| files | a **temporary folder** |
| the clock | **fake timers** |
| SQL proof | a **separate test database** (`DATABASE_URL_TEST`) |

</div>

<div v-click class="rule bad">A test that reads or writes your real data is a bug waiting to happen. Tests <b>wipe tables</b>. Never point them at the development database.</div>

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">04 · Setup</div><h1 class="j-title">TypeScript and <span class="j-hl">devDependencies</span></h1></div>

<div class="pts">

- Vite runs the TypeScript and the ES module imports. Tests import from `"vitest"` explicitly.
- **Types are checked by `npm run typecheck`**, not by the test run. Run both.
- Vitest, `supertest` and their types are **devDependencies**: the running server never needs them. This answers the question session 1 raised.

</div>

<div v-click class="rule">Add <code>coverage</code> to <code>.gitignore</code> now. Test output does not belong in Git.</div>

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">04 · Choosing a runner</div><h1 class="j-title">Vitest here, <span class="j-hl">others elsewhere</span></h1></div>

<div class="tbl">

| Runner | Why you meet it |
|---|---|
| **Vitest** | our TypeScript and ES module setup, short npm script |
| Jest | common on existing teams, has a React Native preset |
| `node:test` | ships inside Node |

</div>

<div v-click class="rule">Assertions, isolation and HTTP tests <b>transfer across runners</b>. In an existing project, follow its runner.</div>

---
layout: jessie
mascot: "waving|coding"
say: "Now we build the tests.|Step one: run what the template gave us."
clicks: 1
transition: jump
---

<div class="s-head"><div class="j-kicker">Live build</div><h1 class="j-title">Eleven steps, <span class="j-hl">typed live</span></h1></div>

<div class="tbl sm">

| | Step |
|---|---|
| 1 | run the template's tests |
| 2 | `test.each` on the schema |
| 3 | a red test, read aloud |
| 4 | the hash test |
| 5 | an expired token, no waiting |
| 6 | the first integration test |
| 7 | fake repositories |
| 8 | the auth flow end to end |
| 9 | a bad body |
| 10 | one test on the real database |
| 11 | coverage |

</div>

<div v-click class="note">Short on time: say 10 and 11. <b>Do not cut 6 to 8</b>: they are the point of the session.</div>

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">05 · Build · 1</div><h1 class="j-title">Already <span class="j-hl">installed</span></h1></div>

```json
"scripts": {
  "test": "vitest run",
  "test:watch": "vitest",
  "test:coverage": "vitest run --coverage"
}
```

```text
$ npm test
 Tests  3 passed (3)
```

<div v-click class="note">The template ships Vitest, supertest and coverage as dev dependencies. The runner discovers <code>tests/**/*.test.ts</code>. <code>vitest run</code> runs once and exits; <code>vitest</code> keeps watching.</div>

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">05 · Build · 2</div><h1 class="j-title">The schema, <span class="j-hl">as a test</span></h1></div>

<div class="tighter">

```ts
// tests/schema.test.ts
import { describe, expect, test } from "vitest";
import { NewBook } from "../src/schemas/book.schema.js";

describe("NewBook", () => {
  const good = { title: "Dune", author: "Frank Herbert", slug: "dune" };

  test.each([
    ["a plain slug", "dune", true],
    ["capitals and a space", "Bad Slug", false],
    ["a trailing hyphen", "trailing-", false],
  ])("slug: %s", (_label, slug, valid) => {
    expect(NewBook.safeParse({ ...good, slug }).success).toBe(valid);
  });

  test("a missing title is reported on the title field", () => {
    const result = NewBook.safeParse({ ...good, title: "" });
    expect(result.success).toBe(false);
    if (!result.success)
      expect(result.error.issues[0]?.message).toBe("title is required");
  });
});
```

</div>

<div v-click class="note">The full table has six slugs plus the title test: seven tests pass. Test <b>your</b> schema, not that Zod rejects a string.</div>

---
layout: jessie
mascot: "thinking|startled"
say: "Change one expected value.|Read the failure aloud. That is the skill."
clicks: 1
---

<div class="s-head"><div class="j-kicker">05 · Build · 3</div><h1 class="j-title">A red test, <span class="j-hl">read aloud</span></h1></div>

<div class="j-term">

```text
 FAIL  tests/schema.test.ts > NewBook > slug: a trailing hyphen
AssertionError: expected false to be true // Object.is equality

- Expected
+ Received

- true
+ false
```

</div>

<div v-click class="rule">Which is wrong: the <b>schema</b> or the <b>expectation</b>? Check before you touch anything. Here the expectation was wrong; restore it. Never edit a test just to make it green.</div>

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">05 · Build · 4</div><h1 class="j-title">The <span class="j-hl">hash</span> test</h1></div>

```ts
describe("password hashing", () => {
  test("the right password verifies, the wrong one does not", async () => {
    const hash = await argon2.hash("correct horse battery");
    expect(hash.startsWith("$argon2id$")).toBe(true);
    expect(await argon2.verify(hash, "correct horse battery")).toBe(true);
    expect(await argon2.verify(hash, "wrong password")).toBe(false);
  });
});
```

<div v-click class="note">Takes a fraction of a second: hashing is slow by design. Keep hash tests on <b>real time</b>, so a clock change stays local to the expiry test.</div>

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">05 · Build · 5</div><h1 class="j-title">An expired token, <span class="j-hl">no waiting</span></h1></div>

<div class="tight">

```ts
// tests/auth.test.ts
afterEach(() => {
  vi.useRealTimers(); // never leave the clock frozen for the next test
});

test("a token stops working after one hour", () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-12-15T10:00:00Z"));
  const token = signToken(7, "test-secret");
  expect(verifyToken(token, "test-secret")).toBe(7);

  vi.setSystemTime(new Date("2026-12-15T11:00:01Z")); // one second past
  expect(() => verifyToken(token, "test-secret")).toThrow("jwt expired");
});
```

</div>

<div v-click class="note">The clock moves; nobody waits an hour.</div>

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">05 · Build · 5</div><h1 class="j-title">Fake timers: <span class="j-hl">three rules</span></h1></div>

<div class="pts">

1. **Set the clock before signing** the token, then move it **past the expiry** before verifying.
2. **Restore the real clock** in `afterEach(() => vi.useRealTimers())`. A leaked fake clock disturbs every test after it.
3. Keep **slow real-time work** (the argon2 hash) outside fake-timer tests.

</div>

<div v-click class="rule bad">A test that passes only because the clock was left fake by another test is worse than no test. Each test restores what it changed.</div>

---
layout: jessie
mascot: "thinking|happy"
say: "The smallest integration test there is.|Five lines. No port opened."
clicks: 1
---

<div class="s-head"><div class="j-kicker">05 · Build · 6</div><h1 class="j-title">The first <span class="j-hl">integration</span> test</h1></div>

```ts
test("GET /api/health answers ok", async () => {
  const app = createApp({
    books: {} as never, users: {} as never, secret: "test-secret",
  });
  const res = await request(app).get("/api/health");
  expect(res.status).toBe(200);
  expect(res.body).toEqual({ status: "ok", message: "API is running" });
});
```

<div v-click class="note">The whole app, called like a client, with <b>no port opened</b>. <code>{} as never</code> is a placeholder for repositories that <code>/api/health</code> never touches. The next step builds real fakes.</div>

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">05 · Build · 7</div><h1 class="j-title">A fake <span class="j-hl">repository</span></h1></div>

<div class="tighter">

```ts
// tests/fakes.ts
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

</div>

<div v-click class="note">Same interface as the real repository, backed by an array. Even the <b>ownership rule</b> (<code>row.userId === userId</code>) and the page are in the fake.</div>

---
layout: jessie
mascot: none
clicks: 0
---

<div class="s-head"><div class="j-kicker">05 · Build · 7</div><h1 class="j-title">Fake users, and <span class="j-hl">makeApp</span></h1></div>

<div class="tighter">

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

// A fresh app with empty fakes: every test starts from nothing
export function makeApp() {
  return createApp({
    books: createFakeBookRepository(),
    users: createFakeUserRepository(),
    secret: "test-secret",
  });
}
```

</div>

---
layout: jessie
mascot: "thinking|startled|happy"
say: "Why give the fake the real interface?|Leave out a method.|The compiler stops you. The fake cannot drift."
clicks: 2
---

<div class="s-head"><div class="j-kicker">05 · Build · 7</div><h1 class="j-title">A fake that <span class="j-hl">cannot drift</span></h1></div>

<div class="pts">

- The routes never import the real repository: they **receive** it.
- The fakes are typed `BookRepository` and `UserRepository`, so the compiler checks them against the real contract.

</div>

<div v-click class="j-term">

```text
$ npm run typecheck
error TS2741: Property 'get' is missing in type '{ list; create }'
but required in type 'BookRepository'.
```

</div>

<div v-click class="rule">Tests run in milliseconds, need no database, and cannot damage anything. This is the <b>only</b> place data lives in memory, and only inside tests: a test double, <b>not a storage design</b>.</div>

---
layout: jessie
mascot: none
clicks: 0
---

<div class="s-head"><div class="j-kicker">05 · Build · 8</div><h1 class="j-title">The auth flow, <span class="j-hl">end to end</span></h1></div>

<div class="tightest">

```ts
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

</div>

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">05 · Build · 8</div><h1 class="j-title">Session 8, <span class="j-hl">automated</span></h1></div>

<div class="tbl">

| Test | Expect |
|---|---|
| no token | `401` |
| tampered token (payload `sub` changed to `"2"`, old signature kept) | `401` |
| user B asks for user A's book | `404` |

</div>

<div v-click class="rule">Every by-hand check from session 8 is now a test that runs in a second. <b>A fresh <code>makeApp()</code> in each test</b>: no test depends on another's order.</div>

---
layout: jessie
mascot: none
clicks: 0
---

<div class="s-head"><div class="j-kicker">05 · Build · 8</div><h1 class="j-title">The <span class="j-hl">tampered token</span> test</h1></div>

<div class="tight">

```ts
test("a tampered token gives 401", async () => {
  const app = makeApp();
  const token = await registerAndLogin(app, "nino@example.com");
  const [header, payload, signature] = token.split(".");
  const claims = JSON.parse(Buffer.from(payload!, "base64url").toString());
  const forged = Buffer.from(JSON.stringify({ ...claims, sub: "2" }))
    .toString("base64url");

  const res = await request(app)
    .get("/api/books")
    .set("Authorization", `Bearer ${header}.${forged}.${signature}`);
  expect(res.status).toBe(401);
});
```

</div>

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">05 · Build · 9</div><h1 class="j-title">A bad body gives <span class="j-hl">400</span></h1></div>

```ts
test("a bad body gives 400 and the field message", async () => {
  const app = makeApp();
  const token = await registerAndLogin(app, "nino@example.com");

  const res = await request(app)
    .post("/api/books")
    .set("Authorization", `Bearer ${token}`)
    .send({ ...dune, slug: "Bad Slug" });
  expect(res.status).toBe(400);
  expect(res.body.details.slug)
    .toEqual(["use lowercase letters, digits and hyphens"]);
});
```

<div v-click class="note">Session 6's field-level messages, now guarded: if someone changes the schema message, this test says so.</div>

---
layout: jessie
mascot: none
clicks: 0
---

<div class="s-head"><div class="j-kicker">05 · Build · 10</div><h1 class="j-title">One test on the <span class="j-hl">real database</span></h1></div>

<div class="tight">

```ts
// Runs only when a separate TEST database is configured (a Neon branch).
const url = process.env.DATABASE_URL_TEST;
const maybe = url ? describe : describe.skip;

maybe("the PostgreSQL repositories (test database)", () => {
  const pool = new pg.Pool({ connectionString: url });
  beforeAll(async () => {
    await pool.query("DROP SCHEMA public CASCADE; CREATE SCHEMA public;");
    await migrate(pool);   // the same migrations as production, from zero
  });
  afterAll(async () => { await pool.end(); });

  test("a created book comes back from list, with its author", async () => {
    const user = await createPgUserRepository(pool).create("nino@example.com", "hash");
    const books = createPgBookRepository(pool);
    await books.create(user!.id, { title: "Dune", author: "Frank Herbert", slug: "dune" });
    const found = await books.list(user!.id, { limit: 20, offset: 0 });
    expect(found).toHaveLength(1);
    expect(found[0]).toMatchObject({ title: "Dune", slug: "dune" });
  });
});
```

</div>

---
layout: jessie
mascot: "thinking|startled"
say: "A fake proves the routes.|Only the real database proves the SQL."
clicks: 1
---

<div class="s-head"><div class="j-kicker">05 · Build · 10</div><h1 class="j-title">What a fake <span class="j-hl">cannot</span> prove</h1></div>

<div class="pts">

- A fake repository proves the **routes** are right. Only the real database proves the **SQL** is right.
- `DATABASE_URL_TEST` is a **dedicated** database: on Neon, a separate **branch**. The test drops everything and runs the migrations from zero, so it must never be the development one.
- Variable unset: the suite is **skipped**, so everyone's `npm test` still passes.
- Put it in `.env`: `vitest.config.ts` loads that file. Close the pool in `afterAll`.

</div>

<div v-click class="rule bad">Pointed at real data, this suite wipes it. Run it twice: the second run is the check that your tests are isolated.</div>

---
layout: jessie
mascot: none
clicks: 2
---

<div class="s-head"><div class="j-kicker">05 · Build · 11</div><h1 class="j-title">Coverage, <span class="j-hl">honestly</span></h1></div>

<div class="tight">

```text
$ npm run test:coverage
File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s
All files          |   54.76 |    52.63 |    67.5 |   55.97 |
 src/controllers   |    82.6 |       60 |     100 |   86.36 |
 src/db            |    2.94 |        0 |       0 |    3.12 |
 src/middleware    |   63.33 |    55.55 |   85.71 |   64.28 |
  error-handler.ts |   58.33 |       50 |     100 |   58.33 | 24-29
  logger.ts        |   28.57 |       50 |      50 |   16.66 | 6-13
 src/repositories  |     3.7 |        0 |       0 |    3.84 |
 src/services      |    91.3 |    85.71 |     100 |      95 |
```

</div>

<div v-click class="pts sm">

- It shows what is **not** tested. It does not show that what **is** tested is correct.
- With the database test skipped, the run reported 55.97% of lines: the repositories and `src/db` only run against a real database.
- Open `coverage/index.html` for the report by file.

</div>

<div v-click class="rule">Aim at the paths that matter, not at the number. One hundred percent means every line <i>ran</i>, not that anything was <i>checked</i>.</div>

---
layout: jessie
mascot: none
clicks: 0
---

<div class="s-head"><div class="j-kicker">Watch out</div><h1 class="j-title">Failures you <span class="j-hl">can show</span></h1></div>

<div class="tbl sm">

| What you do | What happens |
|---|---|
| wrong expectation | `expected false to be true // Object.is equality`, with the diff and line number |
| a bare `request(app).get("/api/health").expect(404)` | **passed without sending a request**. Always `await` |
| a typo in an import path | `Cannot find module './does-not-exist'` (`ERR_MODULE_NOT_FOUND`) |
| `import { Book }` used only as a type | erased, the test passes, `tsc` raises TS1484. Use `import type`, run both checks |

</div>

---
layout: jessie
mascot: none
clicks: 0
---

<div class="s-head"><div class="j-kicker">Watch out</div><h1 class="j-title">The usual <span class="j-hl">mistakes</span></h1></div>

<div class="tbl sm">

| Mistake | Why it hurts | Fix |
|---|---|---|
| a floating request or matcher | the check never runs | `await` or return it |
| tests touching the development database | wipes data, passes for the wrong reason | `DATABASE_URL_TEST` or a fake |
| tests that depend on each other's order | one failure cascades | build state per test |
| a fake that drifts from the real repository | green tests, broken app | type it as `BookRepository` |
| testing what the library does | proves nothing of yours | test your schema |
| a plain import of a type | erased silently | `import type` |
| leaking fake timers | later tests break | `afterEach(vi.useRealTimers)` |
| chasing the coverage number | false confidence | cover the paths that matter |

</div>

---
layout: jessie
mascot: "coding|coding|coding|coding|coding|coding|happy"
say: "Your homework!|A test.each for your schema.|A hash test and an expiry test.|Integration tests with a fake repository.|One bad-body test.|Optional: one real-database round trip.|That is what done looks like."
clicks: 6
---

<div class="s-head"><div class="j-kicker">Homework</div><h1 class="j-title">Add <span class="j-hl">tests</span></h1></div>

<Checklist
  :items="[
    'test.each for your schema: valid, invalid, the regex field',
    'A hash test and an expired-token test (fake timers)',
    'Fake repositories: login, 200 on a protected route, 401, tampered 401, ownership 404',
    'One bad-body test returning 400',
    'Optional: one round trip on DATABASE_URL_TEST',
  ]"
  title="acceptance"
  terminal="$ npm test
 ✓ schema table
 ✓ hash or expiry
 ✓ 401 and ownership
$ npm run typecheck   (clean)
no test touches the development database"
/>

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">Also this week</div><h1 class="j-title">Make it <span class="j-hl">demo-ready</span></h1></div>

<div class="pts sm">

- **Fresh clone, clean folder:** install, copy `.env.example`, set `JWT_SECRET`, `npm run db:migrate`, `npm run typecheck`, start. If it does not start there, it will not start anywhere.
- The **README** says how to run it and has the endpoint table. `.env.example` has no real secrets.
- **Seed data** or a seed script, so the demo is not an empty list.
- The frontend sends the `Authorization` header and handles **400, 401, 404**, not only success. `CORS_ORIGIN` names where the frontend runs.
- `npm run typecheck` and `npm test` pass.
- Be ready to explain **one design decision**.

</div>

<div v-click class="note">The checklist is posted in the text channel. It doubles as the CS534 submission checklist. Optional: put it online. Do not start that on the 16th.</div>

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
    { myth: '“Tests slow me down.”', truth: 'Checking by hand slows you down, every single time.' },
    { myth: '“100% coverage means it works.”', truth: 'Every line ran. Nothing says anything was checked.' },
    { myth: '“A fake repository is a cheat.”', truth: 'It proves the routes. A real-DB test proves the SQL.' },
    { myth: '“A green test is a good test.”', truth: 'Break the code on purpose and see it go red.' },
    { myth: '“I should test Zod itself.”', truth: 'Test that your schema rejects a bad slug.' },
    { myth: '“Tests can use my dev database.”', truth: 'They wipe tables. Use a separate one.' },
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
      <h1 class="j-title">You made it! <span class="j-hl">Session 9</span> ✓</h1>
      <ul>
        <li>Push your tests; post in <b>#homework</b> as <code>S9</code></li>
        <li>Stuck? Tag me: <code>@Jessie</code></li>
        <li class="j-green">Next: demonstrations. Show your API, explain one decision</li>
      </ul>
    </div>
    <Mascot pose="celebrating" :size="440" />
  </div>
</Finale>
