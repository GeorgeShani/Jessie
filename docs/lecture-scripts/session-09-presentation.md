# Session 9 presentation script: Testing with Vitest

**Tuesday 15 December, 20:00 · up to 90 minutes · the deck: `presentations/sessions/09-testing-with-vitest`**
**Pinned sentence:** *Tests are what let you change code without being afraid of it.*
> **Why testing comes here.** By now there is something worth protecting: a login that must keep working, rules about who may see what, and a database behind it. Say so at the start: you have checked by hand in Thunder Client eight times, which is exactly why the next ninety minutes will not feel like a chore. **Do not cut steps 6 to 8** (the first integration test, the fake repository, the auth flow). They are the point of the session.

**This is Part 1: the presentation.** You only explain. You show the slides, and where a slide has code, you explain what the code does. You type nothing. The live coding demonstrations come later, in Part 2: [session-09-coding.md](session-09-coding.md).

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

**Order of the day.** 1. Present slides 1 to 32. 2. Do the coding session (Part 2). 3. Finish with slides 33 to 38 (homework, checkpoint).

**Time.** The presentation has no fixed length. With the deep dives it takes roughly 45 to 60 minutes. Drop every **IF TIME** block when you are behind.

## Before the presentation

- [ ] Deck open: `cd presentations`, then `node scripts/run.mjs dev 9`, open the address it prints, press **F** for full screen.
- [ ] Discord: voice channel joined, screen share working, text channel open on a second screen.

## The slides in this part

| Slide | Topic |
|---|---|
| 1 | Cover |
| 2 | What we'll do |
| 3 | Has any of your code been tested automatically? |
| 4 | A test is a small program |
| 5 | The whole vocabulary |
| 6 | Your first test |
| 7 | toBe or toEqual? |
| 8 | Testing errors |
| 9 | test.each: a table of cases |
| 10 | Unit and integration |
| 11 | Supertest: no port opened |
| 12 | The one rule |
| 13 | TypeScript and devDependencies |
| 14 | Vitest here, others elsewhere |
| 15 | Eleven steps, typed live |
| 16 | Already installed |
| 17 | The schema, as a test |
| 18 | A red test, read aloud |
| 19 | The hash test |
| 20 | An expired token, no waiting |
| 21 | Fake timers: three rules |
| 22 | The first integration test |
| 23 | A fake repository |
| 24 | Fake users, and makeApp |
| 25 | A fake that cannot drift |
| 26 | The auth flow, end to end |
| 27 | Session 8, automated |
| 28 | The tampered token test |
| 29 | A bad body gives 400 |
| 30 | One test on the real database |
| 31 | What a fake cannot prove |
| 32 | Coverage, honestly |
| 33 | Failures you can show |
| 34 | The usual mistakes |
| 35 | Add tests |
| 36 | Make it demo-ready |
| 37 | Six myths, busted |
| 38 | You made it! Session 9 ✓ |

---

## SLIDE 1 · Cover

**ON THE SLIDE**

- Node.js · JavaScript on the server
- Session 9
- Testing with Vitest
- Tue 15 Dec · 20:00
- CS534 · optional workshop

*Welcome to session nine. Today we replace our manual checking with automatic tests.*

**CLICK**

Appears:

- Tests are what let you change code without being afraid of it.

*The sentence for today: tests are what let you change code without being afraid of it. Think of the last eight sessions of checking by hand, and you will understand why.*

## SLIDE 2 · What we'll do

**ON THE SLIDE**

Jessie's speech bubble: “Welcome back!”

*Welcome back! The plan for today.*

**CLICK**

Appears:

- 1
- Why test
- a test is a small program that checks your code

Jessie's speech bubble: “First: why test, and the vocabulary.”

*First, why we test: what a test actually is.*

**CLICK**

Appears:

- 2
- Vitest vocabulary
- test , expect , test.each , toThrow

Jessie's speech bubble: “Then: unit tests against integration tests.”

*Then the small vocabulary of Vitest, which is all you need.*

**CLICK**

Appears:

- 3
- Unit and integration tests
- one function, or the whole app over HTTP

Jessie's speech bubble: “Then: isolation, the one rule.”

*Then two kinds of test: one function in isolation, and the whole app through HTTP.*

**CLICK**

Appears:

- 4
- Isolation
- fake repositories, fake timers, a test database

Jessie's speech bubble: “Then: build the tests live.”

*Then isolation, the one rule that keeps tests trustworthy.*

**CLICK**

Appears:

- 5
- Build it live
- schema, hash, token, the auth flow end to end

Jessie's speech bubble: “Then: the real database, and coverage.”

*Then we build the tests live, step by step, up to a full login flow.*

**CLICK**

Appears:

- 6
- Real database and coverage
- what a fake cannot prove

Jessie's speech bubble: “And your tests!”

*And finally the real database, and coverage. Your tests are the homework.*

## SLIDE 3 · Has any of your code been tested automatically?

**ON THE SLIDE**

Jessie's speech bubble: “Has anything here been tested automatically?”

*A question. Has any of your code been tested automatically so far?*

**ASK** *Type yes or no in the chat.* Wait.

**CLICK**

Appears:

- Nope.

Jessie's speech bubble: “Nope. Eight sessions by hand.”

*No. Eight sessions of checking by hand.*

**CLICK**

Appears:

- Eight sessions of Thunder Client and typecheck . Now there is something worth protecting.

Jessie's speech bubble: “You have felt that cost. Today we fix it.”

*You have felt the cost: Thunder Client again and again, and the type check. Until now it was fine, but now you have something worth protecting: a login, rules about who may see what, and a database. Today we fix that.*

## SLIDE 4 · A test is a small program

**ON THE SLIDE**

- It runs your code and checks the answer .
- It is the cheapest way to find out that a change broke something, and the only quick way.
- Checking by hand costs the same every time. A test costs once, then runs in a second.

*A test is simply a small program that runs your code and checks the answer. Why is that valuable? Because it is the cheapest way to learn that a change broke something, and the only quick one. Checking by hand costs the same effort every time. A test costs effort once, and then runs in a second, forever.*

**CLICK**

Appears:

- By now there is a login that must keep working, rules about who may see what, and a database behind it. That is what tests protect.

*Think about what you have now: a login that must keep working, rules about who sees what, and a database behind it. Those are exactly the things a small change can break without you noticing.*

**CLICK**

Appears:

- It also forces one useful design question: how do I call this without side effects? Sessions 3 and 5 already answered it: createApp({ books, users, secret }) , and listen kept out of app.ts .

*Testing also forces a design question: how can I call this part without side effects? You already answered it in sessions three and five: the app is built from a repository, and starting the server is kept out of the app file. Good tests need that design.*

## SLIDE 5 · The whole vocabulary

**ON THE SLIDE**

| You write | It means |
|---|---|
| test("name", fn) (or it ) | one test case |
| describe("group", fn) | group related tests |
| expect(v).toBe(x) | primitives, compared with Object.is |
| expect(v).toEqual(x) | objects and arrays, compared by value |
| expect(fn).toThrow("msg") | a sync error |
| await expect(p).rejects.toThrow() | an async error |
| beforeEach , afterEach | setup and cleanup around each test |
| test.each(table) | one test per row of a table |

*This table is the whole vocabulary, so let me group it rather than read it. To describe tests: a test, and a group. To check values: one comparison for simple values, and another for objects and lists that compares their content. To check errors: one for sync code and one for async code. To prepare and clean up: before and after each test. And one that runs a test for every row of a table. That is nearly everything you need.*

**CLICK**

Appears:

- Everything is imported explicitly : import { describe, expect, test } from "vitest" . That also keeps tsc happy with no extra type package.

*Everything is imported explicitly from the test library. That also keeps the compiler happy without extra setup.*

## SLIDE 6 · Your first test

**ON THE SLIDE**

```js
// tests/hello.test.ts
import { expect, test } from "vitest";

test("one plus one", () => {
  expect(1 + 1).toBe(2);
});
```

*The smallest possible test. It states a sentence, one plus one, and then claims something about the result: it should be two. That claim is the heart of a test: call the code, and say what the result must be.*

**CLICK**

Appears:

```text
$ npm test
 ✓ tests/hello.test.ts (1 test)
 Test Files  1 passed (1)
      Tests  1 passed (1)
```

*Running it prints the file, how many tests passed, and the totals. When everything passes, it is quiet. Failures are loud, and that is the useful part.*

## SLIDE 7 · toBe or toEqual?

**ON THE SLIDE**

```text
expect(2 + 2).toBe(4);                       // a number: toBe
expect({ id: 1 }).toEqual({ id: 1 });        // an object: toEqual
expect({ id: 1 }).toBe({ id: 1 });           // FAILS: two different objects
```

*Here is a trap that everyone meets. For simple values like numbers, the plain comparison works. For objects, it does not: two objects that look the same are different objects in memory, so the plain comparison fails on the third line. For objects and arrays, use the comparison that looks at the content.*

**CLICK**

Appears:

- toBe means "the very same value" ( Object.is ). Two objects that look alike are not the same object. For objects and arrays use toEqual , which compares by content.

*The plain one asks: is this the very same thing? The content one asks: do these look the same? For objects, you almost always want the second.*

## SLIDE 8 · Testing errors

**ON THE SLIDE**

```js
// synchronous: wrap the call in a function
expect(() => verifyToken(bad)).toThrow("jwt expired");

// asynchronous: await the matcher
await expect(loadBook(999)).rejects.toThrow("not found");
```

*Testing that something fails is just as important as testing that it works. The method differs between synchronous and asynchronous code. For synchronous code, you pass a function that does the risky call, so the library can catch the error. For asynchronous code, you await the check.*

**CLICK**

Appears:

- Forget the await and the assertion floats free. A bare expect(Promise.resolve(1)).resolves.toBe(1) failed with Promise returned by ... was not awaited . Await every async matcher.

*The danger is forgetting the await. The check then floats free and the test may pass without checking anything. The library even warns about it. Await every asynchronous check.*

## SLIDE 9 · test.each: a table of cases

**ON THE SLIDE**

```text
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

*When you have many similar cases, do not write many similar tests. A table gives each case a label, an input and the expected result, and the library creates one named test for each row. Here we test our slug rule: which slugs are valid and which are not. The test body is written once, and it applies to every row.*

**CLICK**

Appears:

- The shortest way to cover a validation schema. Session 6's printed table, now a test that runs every time. Each row is its own named test in the output.

*This is the shortest way to cover a validation rule, and it is the printed table from session six, now running automatically. Each row appears as its own named test, so a failure tells you exactly which case broke.*

## SLIDE 10 · Unit and integration

**ON THE SLIDE**

- Unit
- One function. No server, no database.
- A Zod schema, a password hash, a token check.
- Fast, precise: when it fails you know where.
- Integration
- The whole app , called the way a client would call it: through HTTP .
- Routes, middleware, validation, errors working together.
- Slower, broader: proves the pieces fit.

*Two kinds of test, and we need both. A unit test checks one function in isolation, with no server and no database: a schema, a hash, a token check. It is fast, and when it fails, you know exactly where. An integration test calls the whole application the way a client would, over HTTP, so routes, middleware, validation and errors are all tested together. It is slower, but it proves the pieces fit.*

**CLICK**

Appears:

- You need both. Units pin down the logic. Integration tests catch the wiring mistakes that units cannot see.

*Units pin down logic, and integration tests catch the wiring mistakes that units cannot see.*

## SLIDE 11 · Supertest: no port opened

**ON THE SLIDE**

```js
import request from "supertest";
import { createApp } from "../src/app.js";

const res = await request(createApp({ books, users, secret })).get("/api/health");
expect(res.status).toBe(200);
```

*To test over HTTP, we use a small library that talks directly to the app. It starts the app on a temporary port, makes the request, and closes it. You never start the dev server for a test.*

**CLICK**

Appears:

- supertest binds the app to a temporary ephemeral port , makes the request, and closes it. You never start the dev server.
- That only works because createApp never calls listen . Supertest manages the server’s lifetime. Session 5’s decision pays off here.
- Always await the chain, or the request may never be sent.

*This only works because the app function never starts listening. That design decision from session five pays off right here. And one reminder: always await the request, or it might never be sent.*

## SLIDE 12 · The one rule

**ON THE SLIDE**

| Tests need | They get |
|---|---|
| a repository for the routes | a fake repository backed by an array |
| files | a temporary folder |
| the clock | fake timers |
| SQL proof | a separate test database ( DATABASE_URL_TEST ) |

Jessie's speech bubble: “What happens when a test touches real data?”

*Now the most important rule of the day: isolation. The table says what a test needs and what it should get instead of the real thing. Routes need a repository, so give them a fake backed by a list. Files, so a temporary folder. The clock, so fake timers. And to prove that the SQL is right, a separate database for tests. What happens when a test touches real data?*

**CLICK**

Appears:

- A test that reads or writes your real data is a bug waiting to happen. Tests wipe tables . Never point them at the development database.

Jessie's speech bubble: “It can destroy it. Isolation is the rule.”

*It can destroy it. Tests create, change and wipe things freely, so they must never be pointed at your development data. Isolation is not a nicety, it is the rule.*

## SLIDE 13 · TypeScript and devDependencies

**ON THE SLIDE**

- Vite runs the TypeScript and the ES module imports. Tests import from "vitest" explicitly.
- Types are checked by npm run typecheck , not by the test run. Run both.
- Vitest, supertest and their types are devDependencies : the running server never needs them. This answers the question session 1 raised.

*A few practical points about the setup. The test runner handles TypeScript on its own, but it does not check types, so you run the type check separately as well. The test libraries are development dependencies: the running server never needs them. That answers a question that came up in session one about dependency kinds.*

**CLICK**

Appears:

- Add coverage to .gitignore now. Test output does not belong in Git.

*And add the coverage output folder to the ignore file now. Test output does not belong in Git.*

## SLIDE 14 · Vitest here, others elsewhere

**ON THE SLIDE**

| Runner | Why you meet it |
|---|---|
| Vitest | our TypeScript and ES module setup, short npm script |
| Jest | common on existing teams, has a React Native preset |
| node:test | ships inside Node |

*Vitest is not the only test runner. Jest is common in existing teams, and Node has a built-in one. What you learn today, assertions, isolation and HTTP tests, transfers to all of them.*

**CLICK**

Appears:

- Assertions, isolation and HTTP tests transfer across runners . In an existing project, follow its runner.

*In an existing project, follow the runner it already uses.*

## SLIDE 15 · Eleven steps, typed live

**ON THE SLIDE**

- Step
- 1
- run the template's tests
- 2
- test.each on the schema
- 3
- a red test, read aloud
- 4
- the hash test
- 5
- an expired token, no waiting
- 6
- the first integration test
- 7
- fake repositories
- 8
- the auth flow end to end
- 9
- a bad body
- 10
- one test on the real database
- 11
- coverage

Jessie's speech bubble: “Now we build the tests.”

*We build the tests live, and the eleven steps are a map. The order matters: from the simplest test, to a full login flow, to a real database. If you are short on time, do ten and eleven in the explanation form, but do not cut six to eight.*

**CLICK**

Appears:

- Short on time: say 10 and 11. Do not cut 6 to 8 : they are the point of the session.

Jessie's speech bubble: “Step one: run what the template gave us.”

*Step one is short, because the template already did it.*

## SLIDE 16 · Already installed

**ON THE SLIDE**

```text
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

*Our project started from the template in session five, and the template came ready for tests. Three scripts: test runs every test once and exits, which is what you want before a push. Test watch stays open and runs again on every save, which is nice while you write tests. And test coverage also measures which lines ran. Run npm test now, and the template's own three tests pass.*

**CLICK**

Appears:

- The template ships Vitest, supertest and coverage as dev dependencies. The runner discovers tests/**/*.test.ts . vitest run runs once and exits; vitest keeps watching.

*Vitest, supertest and the coverage tool are already in package dot json, as dev dependencies: the running server never needs them. And the runner looks for files ending in dot test dot t s inside the tests folder. Name a file that way, and it becomes part of the suite.*

## SLIDE 17 · The schema, as a test

**ON THE SLIDE**

```js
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

*Our first real test is the validation schema. It uses the table idea to try a few slugs, valid and invalid. And then a separate test that checks the message: a missing title is reported on the title field, with the text we chose.*

**CLICK**

Appears:

- The full table has six slugs plus the title test: seven tests pass. Test your schema, not that Zod rejects a string.

*The full table has six slugs, plus the title test, so seven tests pass. The principle: test your schema, not whether the library rejects text.*

## SLIDE 18 · A red test, read aloud

**ON THE SLIDE**

```text
 FAIL  tests/schema.test.ts > NewBook > slug: a trailing hyphen
AssertionError: expected false to be true // Object.is equality

- Expected
+ Received

- true
+ false
```

Jessie's speech bubble: “Change one expected value.”

*Now watch a test fail on purpose, because you will see failures far more often than successes. We changed one expectation to be wrong. Read the report like a story. The first line names the test that failed. Then it says what was expected and what was received. And the small diff shows them side by side.*

**CLICK**

Appears:

- Which is wrong: the schema or the expectation ? Check before you touch anything. Here the expectation was wrong; restore it. Never edit a test just to make it green.

Jessie's speech bubble: “Read the failure aloud. That is the skill.”

*The skill is to ask: which one is wrong, the code or the expectation? Here the expectation was wrong, so we restore it. Never change a test just to make it pass. Reading the failure aloud is the habit to build.*

## SLIDE 19 · The hash test

**ON THE SLIDE**

```js
describe("password hashing", () => {
  test("the right password verifies, the wrong one does not", async () => {
    const hash = await argon2.hash("correct horse battery");
    expect(hash.startsWith("$argon2id$")).toBe(true);
    expect(await argon2.verify(hash, "correct horse battery")).toBe(true);
    expect(await argon2.verify(hash, "wrong password")).toBe(false);
  });
});
```

*The hash test shows one pair of facts: a hash of the right password verifies, and the hash of a wrong password does not. And we check that the hash has the expected shape, the argon marker.*

**CLICK**

Appears:

- Takes a fraction of a second: hashing is slow by design. Keep hash tests on real time , so a clock change stays local to the expiry test.

*It takes a fraction of a second because hashing is slow by design. We keep it on real time on purpose, so the fake clock of the next test stays local to that test.*

## SLIDE 20 · An expired token, no waiting

**ON THE SLIDE**

```js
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

*Now a test that would be painful without a fake clock: a token that expires after an hour. We do not want to wait an hour. So we take control of time. First we set the clock to a known moment and create a token. We check that it is valid. Then we move the clock to one second after the expiry, and we check that the same token is now refused.*

*Notice the first line: after each test, we put the real clock back.*

**CLICK**

Appears:

- The clock moves; nobody waits an hour.

*The clock moved, and nobody waited an hour. That is the power of controlling time in a test.*

## SLIDE 21 · Fake timers: three rules

**ON THE SLIDE**

- Set the clock before signing the token, then move it past the expiry before verifying.
- Restore the real clock in afterEach(() => vi.useRealTimers()) . A leaked fake clock disturbs every test after it.
- Keep slow real-time work (the argon2 hash) outside fake-timer tests.

*Three rules keep fake timers safe. Set the clock before creating the token, then move it past the expiry before checking. Always restore the real clock after each test, because a leaked fake clock disturbs every test that follows. And keep slow real-time work, like hashing, outside fake-timer tests.*

**CLICK**

Appears:

- A test that passes only because the clock was left fake by another test is worse than no test. Each test restores what it changed.

*A test that passes only because another test left the clock fake is worse than no test at all. Each test must restore what it changed.*

## SLIDE 22 · The first integration test

**ON THE SLIDE**

```js
test("GET /api/health answers ok", async () => {
  const app = createApp({
    books: {} as never, users: {} as never, secret: "test-secret",
  });
  const res = await request(app).get("/api/health");
  expect(res.status).toBe(200);
  expect(res.body).toEqual({ status: "ok", message: "API is running" });
});
```

Jessie's speech bubble: “The smallest integration test there is.”

*The first integration test is tiny. It builds the app with empty placeholders for the repositories, because the health route never uses them. It sends a request to the health route, and checks the status and the body.*

**CLICK**

Appears:

- The whole app, called like a client, with no port opened . {} as never is a placeholder for repositories that /api/health never touches. The next step builds real fakes.

Jessie's speech bubble: “Five lines. No port opened.”

*Five lines, no port opened, the whole app called like a client. The empty placeholders are fine for a route that does not touch the repositories. For everything else, we need real fakes, which come next.*

## SLIDE 23 · A fake repository

**ON THE SLIDE**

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

*A fake repository is a repository that keeps its data in a list instead of a database. It offers the same three abilities as the real one. Notice a clever detail: the fake even enforces the ownership rule, comparing the user, so that our tests can check that rule.*

**CLICK**

Appears:

- Same interface as the real repository, backed by an array. Even the ownership rule ( r.userId === userId ) is in the fake.

*Because the fake has the same interface as the real repository, the application cannot tell the difference. And it lives only inside tests.*

## SLIDE 24 · Fake users, and makeApp

**ON THE SLIDE**

```js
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

*A fake for the users works the same way, including the rule that an email cannot be registered twice. And then a helper that builds a fresh app every time, with a fresh fake repository, fake users and a test secret. Every test starts from an empty state, which is what keeps tests independent.*

## SLIDE 25 · A fake that cannot drift

**ON THE SLIDE**

- The routes never import the real repository: they receive it.
- The fakes are typed BookRepository and UserRepository , so the compiler checks them against the real contract.

Jessie's speech bubble: “Why give the fake the real interface?”

*Why type the fakes with the real interfaces? Because the routes never import the real repository: they receive it. And the compiler checks our fakes against the real contract.*

**CLICK**

Appears:

```text
$ npm run typecheck
error TS2741: Property 'get' is missing in type '{ list; create }'
but required in type 'BookRepository'.
```

Jessie's speech bubble: “Leave out a method.”

*If we leave out a method, the type check reports it immediately. The fake cannot drift away from the real thing without the compiler telling us.*

**CLICK**

Appears:

- Tests run in milliseconds, need no database, and cannot damage anything. This is the only place data lives in memory, and only inside tests: a test double, not a storage design .

Jessie's speech bubble: “The compiler stops you. The fake cannot drift.”

*These tests run in milliseconds, need no database, and cannot harm anything. Data in memory is used only in tests, as a stand-in, not as a storage design.*

## SLIDE 26 · The auth flow, end to end

**ON THE SLIDE**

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

*Now an end-to-end test of the whole login flow, and the first thing to notice is the helper. It registers a user, logs in, and returns the token. Because every test needs a logged-in user, the helper keeps the tests short.*

*The test then tells a story. Register and log in. Create a book using the token. Then list the books, and expect to see the one we created. It touches registration, login, protection, creating and listing, through HTTP, in a single test.*

## SLIDE 27 · Session 8, automated

**ON THE SLIDE**

| Test | Expect |
|---|---|
| no token | 401 |
| tampered token (payload sub changed to "2" , old signature kept) | 401 |
| user B asks for user A’s book | 404 |

*These are the manual checks of session eight, now automated. No token gives four oh one. A tampered token gives four oh one. And one user asking for another user's book gets four oh four.*

**CLICK**

Appears:

- Every by-hand check from session 8 is now a test that runs in a second. A fresh makeApp() in each test : no test depends on another's order.

*Every one of those checks used to take a minute in Thunder Client, and now takes milliseconds. And notice that each test builds a fresh app, so no test depends on the order of the others.*

## SLIDE 28 · The tampered token test

**ON THE SLIDE**

```js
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

*Here is the tampered token test. It logs in and takes the token. It decodes the payload, changes the user to someone else, and puts the token back together, keeping the old signature. Then it asks for the protected route with the forged token, and expects four oh one. This is the attack from session eight, running as a test.*

## SLIDE 29 · A bad body gives 400

**ON THE SLIDE**

```js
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

*A bad body test. We log in, then send a book with an invalid slug. We expect a four hundred, and we check the message for that exact field.*

**CLICK**

Appears:

- Session 6's field-level messages, now guarded: if someone changes the schema message, this test says so.

*This protects the messages of session six. If someone changes the validation text, this test tells them.*

## SLIDE 30 · One test on the real database

**ON THE SLIDE**

```js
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

*The last test uses the real database. This test only runs when a separate test database is configured, so everyone's test run still passes without one. When it runs, it wipes the test database and builds it again with our migrations, from zero, then creates a user and a book through the real repositories, and checks that the book comes back with its author.*

*The reason to include it: a fake can prove the routes, but only the real database can prove that the SQL is right.*

## SLIDE 31 · What a fake cannot prove

**ON THE SLIDE**

- A fake repository proves the routes are right. Only the real database proves the SQL is right.
- DATABASE_URL_TEST is a dedicated database: on Neon, a separate branch . The test drops everything and runs the migrations from zero, so it must never be the development one.
- Variable unset: the suite is skipped , so everyone’s npm test still passes.
- Put it in .env : vitest.config.ts loads that file. Close the pool in afterAll .

Jessie's speech bubble: “A fake proves the routes.”

*Let me spell out what a fake can and cannot prove. A fake proves the routes. Only the real database proves the SQL. The test database must be a dedicated one, because the test drops everything and builds it again with our migrations: on Neon, a branch costs nothing. If the variable is not set, the test is skipped, so nobody's run turns red. The address goes in dot env, which the test configuration reads, and the pool is closed at the end so the run can finish.*

**CLICK**

Appears:

- Pointed at real data, this suite wipes it. Run it twice: the second run is the check that your tests are isolated.

Jessie's speech bubble: “Only the real database proves the SQL.”

*If you point this at your real data, it wipes it. And a good check is to run the suite twice: the second run proves that your tests are isolated. Only the real database proves the SQL.*

## SLIDE 32 · Coverage, honestly

**ON THE SLIDE**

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

*Finally, coverage: how much of your code ran during the tests. Each row is a folder or a file, and the numbers say how much of its code ran. The services are almost fully covered. The rows near zero, the database folder and the repositories, mean the tests never touched them, because the real database test was skipped. Files the tests covered completely are left out of the table.*

**CLICK**

Appears:

- It shows what is not tested. It does not show that what is tested is correct.
- With the database test skipped, the run reported 55.97% of lines: the repositories and src/db only run against a real database.
- Open coverage/index.html for the report by file.

*Coverage shows what is not tested. It cannot show that what is tested is correct. With the database skipped, the overall figure is about fifty-six percent of lines, and almost all of the gap is code that only runs against a real database. Open the report to see exactly which lines were missed.*

**CLICK**

Appears:

- Aim at the paths that matter, not at the number. One hundred percent means every line ran , not that anything was checked .

*Aim at the paths that matter, not at a number. A hundred percent means every line ran. It does not mean anything was checked.*

---

# SHOW THE REST AFTER THE CODING SESSION

*Stop here. Go to Part 2, the coding session. When the demonstrations are done, come back and show the slides below.*

---

## SLIDE 33 · Failures you can show

**ON THE SLIDE**

| What you do | What happens |
|---|---|
| wrong expectation | expected false to be true // Object.is equality , with the diff and line number |
| a bare request(app).get("/api/health").expect(404) | passed without sending a request . Always await |
| a typo in an import path | Cannot find module './does-not-exist' ( ERR_MODULE_NOT_FOUND ) |
| import { Book } used only as a type | erased, the test passes, tsc raises TS1484. Use import type , run both checks |

*Let us look at some failures on purpose, so you recognise them. A wrong expectation shows a diff. A request that is not awaited can pass without ever being sent. A typo in an import gives a module not found error. And importing a type as a normal import is erased silently, so the test passes while the type check complains. That is why you run both.*

## SLIDE 34 · The usual mistakes

**ON THE SLIDE**

| Mistake | Why it hurts | Fix |
|---|---|---|
| a floating request or matcher | the check never runs | await or return it |
| tests touching the development database | wipes data, passes for the wrong reason | DATABASE_URL_TEST or a fake |
| tests that depend on each other’s order | one failure cascades | build state per test |
| a fake that drifts from the real repository | green tests, broken app | type it as BookRepository |
| testing what the library does | proves nothing of yours | test your schema |
| a plain import of a type | erased silently | import type |
| leaking fake timers | later tests break | afterEach(vi.useRealTimers) |
| chasing the coverage number | false confidence | cover the paths that matter |

*These are the mistakes to avoid. One idea sits behind most of them: a test must be trustworthy. If a test can pass without checking anything, because a request was not awaited, or fail because of another test's leftovers, or damage your real data, then it does not do its job. Keep tests independent, isolated, awaited, and meaningful, and the rest follows.*

## SLIDE 35 · Add tests

**ON THE SLIDE**

- test.each for your schema: valid, invalid, the regex field
- A hash test and an expired-token test (fake timers)
- Fake repositories: login, 200 on a protected route, 401, tampered 401, ownership 404
- One bad-body test returning 400
- Optional: one round trip on DATABASE_URL_TEST
- What does "done" look like? →

Jessie's speech bubble: “Your homework!”

*Your homework. Write the tests, in this order. A table for your schema, including your pattern rule. A hash test and an expiry test. Integration tests with a fake repository: login, a protected route, no token, a tampered token, and ownership. One test for a bad body. And optionally, one round trip on a real test database.*

**CLICK**

Appears:

- ✓

Jessie's speech bubble: “A test.each for your schema.”

*First, the schema table.*

**CLICK**

Appears:

Jessie's speech bubble: “A hash test and an expiry test.”

*Then the hash and expiry tests.*

**CLICK**

Appears:

Jessie's speech bubble: “Integration tests with a fake repository.”

*Then the integration tests with a fake repository.*

**CLICK**

Appears:

Jessie's speech bubble: “One bad-body test.”

*Then the bad body test.*

**CLICK**

Appears:

Jessie's speech bubble: “Optional: one real-database round trip.”

*And optionally one real database round trip.*

**CLICK**

Appears:

- acceptance

```text
$ npm test
 ✓ schema table
 ✓ hash or expiry
 ✓ 401 and ownership
$ npm run typecheck   (clean)
no test touches the development database
```

Jessie's speech bubble: “That is what done looks like.”

*This is what done looks like: the tests pass, the type check is clean, and no test touches your development database.*

## SLIDE 36 · Make it demo-ready

**ON THE SLIDE**

- Fresh clone, clean folder: install, copy .env.example , set JWT_SECRET , npm run db:migrate , npm run typecheck , start. If it does not start there, it will not start anywhere.
- The README says how to run it and has the endpoint table. .env.example has no real secrets.
- Seed data or a seed script, so the demo is not an empty list.
- The frontend sends the Authorization header and handles 400, 401, 404 , not only success. CORS_ORIGIN names where the frontend runs.
- npm run typecheck and npm test pass.
- Be ready to explain one design decision .

*One more thing this week: make your project demo-ready. The checklist is about being able to start it from scratch. A fresh clone must work: install, copy the settings example, set the secret, create the database, run the checks, start. If it does not start in a clean folder, it will not start anywhere. The README explains how to run it. Seed data, so the demo is not empty. A frontend that sends the token and handles errors. And be ready to explain one design decision.*

**CLICK**

Appears:

- The checklist is posted in the text channel. It doubles as the CS534 submission checklist. Optional: put it online. Do not start that on the 16th.

*The checklist is posted in the text channel, and it doubles as the submission checklist for CS five thirty-four. Putting it online is optional. Do not start that on the sixteenth.*

## SLIDE 37 · Six myths, busted

**ON THE SLIDE**

- myth
- “Tests slow me down.”
- truth
- Checking by hand slows you down, every single time.
- myth
- “100% coverage means it works.”
- truth
- Every line ran. Nothing says anything was checked.
- myth
- “A fake repository is a cheat.”
- truth
- It proves the routes. A real-DB test proves the SQL.
- myth
- “A green test is a good test.”
- truth
- Break the code on purpose and see it go red.
- myth
- “I should test Zod itself.”
- truth
- Test that your schema rejects a bad slug.
- myth
- “Tests can use my dev database.”
- truth
- They wipe tables. Use a separate one.
- Click to flip the myths →

Jessie's speech bubble: “Think you know?”

*Six myths. Say the truth before I flip each card.*

**CLICK**

Appears:

Jessie's speech bubble: “Myth one…”

*Tests do not slow you down. Checking by hand does, every time.*

**CLICK**

Appears:

Jessie's speech bubble: “Myth two…”

*A hundred percent coverage means every line ran, not that anything was checked.*

**CLICK**

Appears:

Jessie's speech bubble: “Myth three…”

*A fake repository is not a cheat. It proves the routes. The real database proves the SQL.*

**CLICK**

Appears:

Jessie's speech bubble: “Myth four…”

*A green test is only good if it can fail. Break the code on purpose and see it go red.*

**CLICK**

Appears:

Jessie's speech bubble: “Myth five…”

*Do not test the library. Test that your schema rejects a bad slug.*

**CLICK**

Appears:

Jessie's speech bubble: “Six myths, busted!”

*Tests must never use your development database. They wipe tables.*

## SLIDE 38 · You made it! Session 9 ✓

**ON THE SLIDE**

- Push your tests; post in #homework as S9
- Stuck? Tag me: @Jessie
- Next: demonstrations. Show your API, explain one decision

*You made it! Push your tests and post in the homework channel with S nine. Next time: demonstrations. Show your API, and explain one decision. Thank you!*


---

# Questions students often ask

**IF A STUDENT ASKS** *"How many tests should I write?"*

*Enough to be confident about the important behaviour: the happy path, and the failures that matter. Not every line. Think: if this broke, would I want to know right away? Then test it.*

**IF A STUDENT ASKS** *"What is TDD?"*

*Test-driven development: you write the test first, watch it fail, then write the code that makes it pass. It is a discipline that some teams love. We wrote tests after, which is fine to start.*

**IF A STUDENT ASKS** *"What is a mock?"*

*A test double that also records how it was called, so you can check, for example, that a function was called once with these arguments. Our fake repository is a simpler kind of double. Vitest has a tool called vi dot fn for mocks.*

**IF A STUDENT ASKS** *"Why do tests run in parallel, and is that a problem?"*

*Vitest runs different test files at the same time, for speed. Each file is isolated, so it is usually fine. But two files that use the same real database would collide. That is one more reason to use fakes, and one test database with care.*

**IF A STUDENT ASKS** *"What does as never mean?"*

*Never is the type of something that cannot happen. A value of type never can be assigned to anything, so as never is a way to tell the compiler: accept this placeholder. We use it only in a test, for a store that a route never touches.*

**IF A STUDENT ASKS** *"My test passes, but the app is broken. How?"*

*The test does not cover that case, or it uses a fake that differs from the real thing, or it is missing an await so nothing was checked. Break the code on purpose, and see whether the test goes red. If it stays green, the test proves nothing.*

**IF A STUDENT ASKS** *"Why do the tests need a test secret instead of the real one?"*

*A test must never use real secrets. A fixed fake string is enough, and it makes the tests repeatable.*

**IF A STUDENT ASKS** *"Can I test the frontend too?"*

*Yes, with other tools, and it is its own topic. Today we tested the API, which is our part.*

---

