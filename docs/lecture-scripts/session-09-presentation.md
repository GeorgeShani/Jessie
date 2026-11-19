# Session 9 presentation script: Testing with Vitest

**Tuesday 15 December, 20:00 · up to 90 minutes · the deck: `presentations/sessions/09-testing-with-vitest`**
**Pinned sentence:** *Tests are what let you change code without being afraid of it.*
> **Why testing comes here.** By now there is something worth protecting: a login that must keep working, rules about who may see what, and a database behind it. Say so at the start: you have checked by hand in Thunder Client eight times, which is exactly why the next ninety minutes will not feel like a chore. **Do not cut steps 6 to 8** (the first integration test, the fake store, the auth flow). They are the point of the session.

**This is Part 1: the presentation.** You only explain. You show the slides, and where a slide has code, you explain what the code does. You type nothing. The live coding demonstrations come later, in Part 2: [session-09-coding.md](session-09-coding.md).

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
| 3 | "Has any of your code been tested automatically?" |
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
| 16 | Install and run |
| 17 | The schema, as a test |
| 18 | A red test, read aloud |
| 19 | The hash test |
| 20 | An expired token, no waiting |
| 21 | Fake timers: three rules |
| 22 | The first integration test |
| 23 | A fake store |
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
| 35 | Add tests (the checklist on screen) |
| 36 | Make it demo-ready |
| 37 | Six myths, busted |
| 38 | Checkpoint |

---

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

**DEEP DIVE · CORE** *Let us make this concrete.*

*Imagine you change the password hashing code. How do you know the login still works? Without tests: you start the server, open Thunder Client, register a user, log in, call a protected route, and check the result. That takes five minutes, and you will skip it when you are in a hurry. With tests: you type npm test, and in a second, a program does exactly those steps and tells you pass or fail.*

*A test has three parts, which we call arrange, act, assert. Arrange: set up the situation. Act: run the code. Assert: check the result. For example: arrange a fake store and an app, act by sending a request, assert that the status is two hundred.*

*The benefit is not only finding bugs. It is confidence. When you have good tests, you can change the code freely. You refactor, you upgrade a library, you add a feature. And you know within seconds if something broke. Without tests, every change is a risk, and people become afraid of their own code. That fear is what the pinned sentence is about.*

*And tests are documentation: each test shows, in code, what the program is supposed to do.*

## SLIDE 5 · The whole vocabulary

*Here is the whole vocabulary. Eight things.*

*Test, with a name and a function: one test case. Describe: group related tests. Expect, to be: for primitives, compared with Object dot is. Expect, to equal: for objects and arrays, compared by value. Expect a function, to throw: a synchronous error. Await expect a promise, rejects, to throw: an async error. Before each and after each: setup and cleanup. And test dot each: one test per row of a table.*

**CLICK** *Everything is imported explicitly: import describe, expect, test from vitest. That also keeps tsc happy with no extra type package.*

**DEEP DIVE · CORE** *Let us look at the vocabulary like a small language.*

*Test takes a name and a function. The name describes the behaviour in words: for example, a missing title is reported on the title field. The function runs the code and makes assertions. If the function finishes without an error, the test passes. If an assertion fails, it throws, and the test fails.*

*Describe groups tests together under a heading. It does not change how they run. It just organizes the output.*

*Expect takes a value, the one you got from your code. And then you chain a matcher that says what you expect. To be: the value is exactly this. To equal: the value has the same content. To throw: calling this function throws an error, optionally with this message. There are many more matchers, like to contain, to have length, and to match object, which we will meet.*

*Before each and after each run a piece of code before or after every test in the group. Before each is for setup, for example creating a fresh app. After each is for cleanup.*

*Vitest is the tool that finds all files with dot test dot ts in their name, runs them, and shows the results with colours.*

## SLIDE 6 · Your first test

**THE CODE ON THE SLIDE** (exactly what the slide shows; read it from here, then explain it):

```ts
// src/hello.test.ts
import { expect, test } from "vitest";

test("one plus one", () => {
  expect(1 + 1).toBe(2);
});
```

*Your first test. One plus one is two.*

*I import test and expect. I write one test. And run it.*

**CLICK** *Npm test. One test file, one test, passed.*

**ALSO ON THE SLIDE** (terminal or output; it appears after the clicks, so do not read it before the room has had a chance to guess):

```text
$ npm test
 ✓ src/hello.test.ts (1 test)
 Test Files  1 passed (1)
      Tests  1 passed (1)
```

## SLIDE 7 · toBe or toEqual?

**THE CODE ON THE SLIDE** (exactly what the slide shows; read it from here, then explain it):

```ts
expect(2 + 2).toBe(4);                       // a number: toBe
expect({ id: 1 }).toEqual({ id: 1 });        // an object: toEqual
expect({ id: 1 }).toBe({ id: 1 });           // FAILS: two different objects
```

*To be, or to equal.*

*Two plus two to be four. A number: to be. An object: to equal. And an object to be an object, with the same content, fails: two different objects.*

**CLICK** *To be means the very same value. Two objects that look alike are not the same object. For objects and arrays, use to equal, which compares by content.*

**DEEP DIVE · CORE** *In JavaScript, two objects are equal only if they are the very same object in memory. Writing two curly-bracket objects with the same content creates two separate objects. If you compare them with the strict equality, you get false.*

*To be uses exactly that comparison, the one called Object dot is. For numbers and strings it works as you expect: four is four. For objects and arrays, it asks: are these the same object? And the answer is almost always no.*

*To equal compares the content, property by property, deeply. Two objects with the same properties and values are equal. That is what you want when you compare a response body, or a list of books.*

*A simple rule: numbers, strings, booleans: to be. Objects and arrays: to equal.*

## SLIDE 8 · Testing errors

**THE CODE ON THE SLIDE** (exactly what the slide shows; read it from here, then explain it):

```ts
// synchronous: wrap the call in a function
expect(() => verifyToken(bad)).toThrow("jwt expired");

// asynchronous: await the matcher
await expect(loadBook(999)).rejects.toThrow("not found");
```

*Testing errors.*

*A synchronous error: wrap the call in a function. Expect that function to throw.*

*An asynchronous error: await expect of the promise, rejects, to throw.*

**CLICK** *Forget the await, and the assertion floats free. A bare expect of a promise, resolves, failed with: promise was not awaited. Await every async matcher.*

**DEEP DIVE · CORE** *Why wrap the call in a function for synchronous errors? Because if you write expect of verify token of bad, the call happens first, and throws right there, before expect has a chance to catch it, and your test crashes. By writing expect of arrow function that calls verify token, you hand expect the function, and expect calls it inside its own try and catch. It can then check that it threw.*

*For async code, the promise carries the error. Rejects says: expect this promise to be rejected. And you must await it, so the test waits for the result. If you forget the await, the test function finishes before the assertion is evaluated, and the test passes without checking anything. That is the most dangerous kind of test: one that always passes.*

## SLIDE 9 · test.each: a table of cases

**THE CODE ON THE SLIDE** (exactly what the slide shows; read it from here, then explain it):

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

*Test dot each. A table of cases.*

*A list of rows: a label, a slug, and whether it is valid. One test per row.*

**CLICK** *The shortest way to cover a validation schema. Session six's printed table, now a test that runs every time. Each row is its own named test in the output.*

**DEEP DIVE · CORE** *Test dot each takes a table: an array of arrays. Each inner array is one case, with the inputs and the expected result. Then it takes a name, with percent s as a placeholder for the first value, and a function that receives the values of one row.*

*Vitest runs the function once per row, and reports each as its own test with its own name. If one row fails, you see exactly which one. And adding a new case means adding one line to the table, not writing a new test.*

*This is the best way to test any function with many inputs: validation rules, formatting, calculations. Think of the table of slugs. Six lines, six tests.*

## SLIDE 10 · Unit and integration

*Two kinds of test.*

*Unit: one function. No server, no database. A Zod schema, a password hash, a token check. Fast and precise: when it fails, you know where.*

*Integration: the whole app, called the way a client would call it, through HTTP. Routes, middleware, validation, errors working together. Slower and broader.*

**CLICK** *You need both. Units pin down the logic. Integration tests catch the wiring mistakes that units cannot see.*

**DEEP DIVE · CORE** *A car analogy. A unit test checks that the brake pad works, on its own. An integration test drives the car and brakes. The brake pad can be perfect, but if it is connected to the wrong pedal, only the driving test finds it.*

*In our app: the Zod schema test is a unit test. It tests one piece, with no server. The test that registers, logs in, and calls a protected route is an integration test. It checks that the routes, the middleware, the hashing, the token, and the store all work together.*

*Unit tests are fast and tell you exactly where the problem is. Integration tests are slower and broader, and tell you that the pieces fit. A healthy project has many small units, and a smaller number of integration tests for the important flows.*

## SLIDE 11 · Supertest: no port opened

**THE CODE ON THE SLIDE** (exactly what the slide shows; read it from here, then explain it):

```ts
import request from "supertest";
import { createApp } from "./app";

const res = await request(createApp({ store, users, secret })).get("/health");
expect(res.status).toBe(200);
```

*Supertest. No port opened.*

*Request of create app, dot get health. Expect the status to be two hundred.*

**CLICK** *Supertest binds the app to a temporary port, makes the request, and closes it. You never start the dev server.*

*That only works because create app never calls listen. Session five's decision pays off here. And always await the chain, or the request may never be sent.*

**DEEP DIVE · CORE** *Supertest is a library that sends HTTP requests to your app in the test. You give it the Express app, not an address. It starts the app on a random free port, sends the request, collects the answer, and shuts the server down.*

*This is why we never called listen inside app dot ts. If app dot ts called listen when imported, every test file would try to start a real server on port three thousand. They would clash with each other, and with your dev server. Because create app only builds the app, and server dot ts is the only place that listens, tests can build as many apps as they want, each on its own temporary port.*

*The chain: request of app, dot get of a path, dot send for the body, dot set for headers, dot expect for a quick status check. The result has status, body, and headers, which you check with expect.*

## SLIDE 12 · The one rule

*Isolation. The one rule.*

*Tests need a store for the routes: they get a fake store, backed by an array. They need files: a temporary folder. They need the clock: fake timers. And they need SQL proof: a separate test database.*

**CLICK** *A test that reads or writes your real data is a bug waiting to happen. Tests wipe tables. Never point them at the development database.*

**DEEP DIVE · CORE** *Isolation means: every test starts from a known state, and does not depend on, or damage, anything outside itself.*

*Why? First, safety: a test that touches your real database can delete your data. Second, reliability: a test that depends on what a previous test left behind passes or fails depending on the order, and that is a nightmare to debug. Third, speed: a test that uses an array in memory runs in a millisecond. A test that uses a real database takes much longer.*

*So each kind of dependency gets a substitute. The store: a fake store, with an array. Files: a temporary folder, which we used in session three. Time: fake timers, so we do not wait. The database: a separate test database, only for the one test that proves the SQL.*

*A helpful test: run your tests twice in a row. If the second run gives a different result, they are not isolated.*

## SLIDE 13 · TypeScript and devDependencies

*The TypeScript side.*

*Vite runs the TypeScript and the module imports. Tests import from vitest explicitly.*

*Types are checked by npm run typecheck, not by the test run. Run both.*

*Vitest, supertest, and their types are dev dependencies. The running server never needs them. That answers the question session one raised.*

**CLICK** *Add coverage to dot gitignore now. Test output does not belong in Git.*

**DEEP DIVE · CORE** *Vitest is built on Vite, a fast tool that handles TypeScript and modules. Like tsx, it strips the types and does not check them. So a test can pass while the types are wrong. That is why we run both: npm test and npm run typecheck. Together they give much more confidence than either one alone.*

*And the dev dependencies point from session one: dependencies are needed to run the program. Dev dependencies are only needed while developing. The server on the real host never runs tests, so it never needs Vitest. Installing with dash capital D puts them in dev dependencies, which keeps the production install smaller.*

## SLIDE 14 · Vitest here, others elsewhere

*A word on choosing a runner.*

*Vitest fits our TypeScript and module setup, with a short npm script. Jest is common on existing teams. Node also ships its own test runner.*

**CLICK** *Assertions, isolation, and HTTP tests transfer across runners. In an existing project, follow its runner. There is a comparison document in the repository.*

---

## SLIDE 15 · Eleven steps, typed live

*Eleven steps. Let us start.*

*Short on time: I say ten and eleven. Never six to eight: they are the point of the session.*

## SLIDE 16 · Install and run

**EXPLAIN THE CODE**

**The code to explain:**

```
npm install -D vitest@5.1.0 @vitest/coverage-v8@5.1.0 supertest @types/supertest
```

*Four packages, all dev dependencies. Vitest is the test runner. At vitest slash coverage dash v8 is the plugin that measures which lines ran, we use it at the end. Supertest sends requests to the app. And types supertest gives it types. I pin Vitest and its coverage plugin to the same exact version, five point one point zero: they must match.*

**EXPLAIN THE CODE**

**The code to explain:**

```json
"scripts": {
  "test": "vitest run",
  "test:coverage": "vitest run --coverage"
}
```

*Test runs vitest run: run all the tests once and exit. If I used plain vitest, it would stay open in watch mode and rerun on every change, which is nice during development, but not for a quick check.*

*Test colon coverage adds the coverage flag, to measure it.*

**EXPLAIN THE CODE**

**NOT ON THE SLIDE.** Type it live, or just say it.

```ts
import { expect, test } from "vitest";

test("one plus one", () => {
  expect(1 + 1).toBe(2);
});
```

*I import test and expect from vitest.*

*Test takes a name, one plus one, and a function. Inside, expect of one plus one, then dot to be of two. If the value equals two, the test passes.*

**CLICK** *The runner finds files named dot test dot ts in src. Vitest run runs once and exits. Plain vitest keeps watching.*

---

## SLIDE 17 · The schema, as a test

**THE CODE ON THE SLIDE** (exactly what the slide shows; read it from here, then explain it):

```ts
// src/schema.test.ts
import { describe, expect, test } from "vitest";
import { NewBook } from "./schema";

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

**EXPLAIN THE CODE**

**FULL VERSION, for your notes only.** The slide shows just the essential part, which is the block above.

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

*I import describe, expect, and test, and the schema I want to test, the same one from session six.*

*Describe groups everything under the name NewBook.*

*Good is a constant: a valid book. I reuse it in every test, and change only what I want to test.*

*Test dot each takes the table. Six rows. Each row has three things: a label for humans, a slug, and whether it should be valid. A plain slug, dune, true. With a hyphen: true. With a digit: true. Capital letters and a space: false. A trailing hyphen: false. Empty: false.*

*The second argument of test dot each is the name pattern: slug, colon, percent s. Percent s is replaced by the first value in the row, the label. So each test is named, for example, slug: capitals and a space.*

*The third is the function. It receives the values of one row. Underscore label is ignored, but I must accept it, to reach the next ones. Slug is the slug to test, and valid is the expected result.*

*Inside the function: new book dot safe parse of the good book, with the slug replaced by the one from the row. The spread copies all the fields of good, and then the slug overrides. Dot success is true or false. And I expect it to be the valid flag of this row.*

*The last test checks the message. I replace the title with an empty text. I expect success to be false. And then, if not success, TypeScript lets me read the error. The first issue's message should be exactly title is required, the custom message from our schema. The question mark and dot protects against an empty list of issues.*

*This is session six's printed table, now a test.*

**CLICK** *Six slugs plus the title test: seven tests pass. Test your schema, not that Zod rejects a string.*

**DEEP DIVE · IF TIME** *A warning about what to test. We test our own rules: that our slug pattern accepts dune and rejects a trailing hyphen. We do not test that Zod can detect a string, because Zod's authors already tested that. A test should check what your code promises, not what a library promises.*

---

## SLIDE 18 · A red test, read aloud

**ASK** *Which is wrong: the schema, or the expectation?* Let the class answer.

**CLICK** *Check before you touch anything. Here the expectation was wrong. Restore it. Never edit a test just to make it green.*

**DEEP DIVE · CORE** *When a test fails, there are two possibilities. The code has a bug. Or the test is wrong. Your first job is to decide which, by thinking, not by changing things until it is green.*

*Here, a slug with capitals and a space must be rejected, by our own rule. So the schema is right, and my edited expectation was wrong.*

*A bad habit: a test fails, so you change the expectation to match what the code now does. Then the test passes, and it protects nothing. A test is a statement of what the code should do. If you change it, change it because the requirement changed.*

**ALSO ON THE SLIDE** (terminal or output; it appears after the clicks, so do not read it before the room has had a chance to guess):

```text
 FAIL  src/schema.test.ts > NewBook > slug: capitals and a space
AssertionError: expected false to be true // Object.is equality

- Expected
+ Received

- true
+ false
```

## SLIDE 19 · The hash test

**THE CODE ON THE SLIDE** (exactly what the slide shows; read it from here, then explain it):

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

**EXPLAIN THE CODE**

**FULL VERSION, for your notes only.** The slide shows just the essential part, which is the block above.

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

*The imports. After each, vi, and the others from vitest: I will use after each and vi in the next test. The argon2 and jsonwebtoken libraries, and my sign token function.*

*The test is async, because hashing is async. I hash a password, with await. Then three assertions.*

*One: the hash starts with dollar argon2id. That checks that we really get an argon2 hash, in the right format.*

*Two: verify of the hash and the right password is true. Await again.*

*Three: verify of the hash and a wrong password is false.*

*So the test proves the two facts that matter: the right password is accepted, and a wrong one is rejected.*

**CLICK** *It takes a fraction of a second, because hashing is slow by design. Keep hash tests on real time, so a clock change stays local to the expiry test.*

---

## SLIDE 20 · An expired token, no waiting

**EXPLAIN THE CODE**

**FULL VERSION, for your notes only.** The slide shows just the essential part, which is the block above.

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

*A new group, tokens. First, after each: after every test in this group, call vi dot use real timers. That puts the real clock back. I will explain why in a moment.*

*The test. Vi dot use fake timers tells Vitest: replace the clock with a fake one that I control. Vi dot set system time sets the fake clock to a date I choose: the fifteenth of December, ten o'clock, in universal time. The Z at the end means UTC.*

*Now I sign a token for user seven, with a test secret. The token is created at the fake time, so it expires at eleven o'clock, since our tokens last one hour.*

*First assertion: verify now succeeds. The result should match an object with sub seven. To match object checks only the listed properties. The payload also has iat and exp, which I do not care about here.*

*Then I move the fake clock forward, to eleven o'clock and one second: one second past the expiry. I do not wait. I just set the time.*

*Now verify should throw: the message contains jwt expired. I wrap the call in an arrow function, as we learned.*

*So the test proves two things: while valid, the token works, and after the expiry, it is refused. In a few milliseconds. Testing real expiry would take an hour.*

**CLICK** *The clock moves. Nobody waits an hour.*

## SLIDE 21 · Fake timers: three rules

*Three rules for fake timers.*

*One: set the clock before signing the token, then move it past the expiry before verifying.*

*Two: restore the real clock in after each. A leaked fake clock disturbs every test after it.*

*Three: keep slow real-time work, like the argon2 hash, outside fake-timer tests.*

**CLICK** *A test that passes only because the clock was left fake by another test is worse than no test. Each test restores what it changed.*

**DEEP DIVE · CORE** *Why set the clock before signing? The token records its creation time from the clock at the moment it is signed. If you sign it with the real clock, the token is created in the real present, and your fake dates in December of the future would make it look as if it were created in the future. By setting the fake time first, the token is created at the fake time, and everything is consistent.*

*Why restore in after each? The fake clock is global. If you leave it, every test that runs afterwards sees the fake time, and timers inside libraries stop working normally. Tests can fail in strange ways that depend on the order. The rule: whatever you change, put back.*

*Why keep the hash outside? Argon2 does real work in the background, and a frozen clock may confuse anything that waits on timers. In our tests the hash test uses real time, and only the expiry test uses fake time.*

---

## SLIDE 22 · The first integration test

**THE CODE ON THE SLIDE** (exactly what the slide shows; read it from here, then explain it):

```ts
test("GET /health answers ok", async () => {
  const app = createApp({
    store: {} as never, users: {} as never, secret: "test-secret",
  });
  const res = await request(app).get("/health");
  expect(res.status).toBe(200);
  expect(res.body).toEqual({ status: "ok" });
});
```

**EXPLAIN THE CODE**

**FULL VERSION, for your notes only.** The slide shows just the essential part, which is the block above.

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

*Imports: test and expect, supertest as request, and my create app.*

*The test builds an app, with three things. A store, a user store, and a secret. For this test, health never touches the stores, so I give placeholders: an empty object, followed by as never. Never is TypeScript's type for something that cannot exist, and a value of type never can be assigned to any type. So as never silences the compiler: it is a cheat, but acceptable for a placeholder that is never used. The secret is a test string.*

*Request of that app starts a Supertest request. Dot get of slash health sends a get. I await the result.*

*Then two checks. The status should be two hundred. And the body should equal the object status ok. To equal, because it is an object.*

**CLICK** *The whole app, called like a client, with no port opened. The placeholders with as never are for stores that slash health never touches. The next step builds real fakes.*

*This is the smallest integration test there is. Say it: session five's decision pays off here.*

---

## SLIDE 23 · A fake store

**EXPLAIN THE CODE**

**FULL VERSION, for your notes only.** The slide shows just the essential part, which is the block above.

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

*The imports now include the types Book and Store, User and UserStore, as import type.*

*Create fake store returns a Store. Typed as Store: that is the crucial part. Rows is an array that lives inside this function: each element has a user id and a book. It is the fake database.*

*List of user id: filter the rows to those with that user, and map them to just the book. So a user sees only their own books, exactly like the real store.*

*Get of user id and id: find the first row where both the user and the book id match, and return its book. The question mark and dot gives the book if a row was found, or undefined if not. Same as the real one.*

*Create: build a book with the next id, which is the number of rows plus one, and the fields of the input. Push a row with the user and the book. Return the book.*

*It is about fifteen lines, and it behaves like the real store, including the ownership rule.*

**CLICK** *Same interface as the real store, backed by an array. Even the ownership rule, user id equals user id, is in the fake.*

## SLIDE 24 · Fake users, and makeApp

**THE CODE ON THE SLIDE** (exactly what the slide shows; read it from here, then explain it):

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
  return createApp({
    store: createFakeStore(), users: createFakeUsers(), secret: "test-secret",
  });
}
```

**EXPLAIN THE CODE**

**FULL VERSION, for your notes only.** The slide shows just the essential part, which is the block above.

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

*Create fake users, typed as UserStore. An array of users inside.*

*Find by email: find the user with that email.*

*Create: if some user already has that email, return undefined: the same behaviour as the unique constraint in the real database. Otherwise create a user with the next id, the email, and the hash, push it, and return only the id and the email.*

*Make app builds a complete app with a fresh fake store, fresh fake users, and a test secret. Every time I call it, I get a brand new world with no data. That is what gives each test its own isolated state.*

## SLIDE 25 · A fake that cannot drift

*Why type the fake as Store?*

**CLICK** *Leave out the get method.*

**CLICK** *The routes never import the real store. They receive it. The fakes are typed Store and UserStore, so the compiler checks them against the real contract. Tests run in milliseconds, need no database, and cannot damage anything.*

*This is the only place data lives in memory, and only inside tests. A test double. Not a storage design.*

**DEEP DIVE · CORE** *A danger with fakes: drift. You write a fake that behaves one way, and later the real store changes: a new method, a new parameter. The tests keep passing with the fake, but the real thing is different, so the tests lie.*

*Typing the fake as the interface defends against that. If the real interface changes, the fake no longer matches, and the compiler complains at once, in every fake. You must update the fake, and the tests keep telling the truth.*

*The name for such a substitute is a test double. Fakes, stubs, mocks are all kinds of test doubles. A fake is a simple working implementation, like ours with an array.*

---

**ALSO ON THE SLIDE** (terminal or output; it appears after the clicks, so do not read it before the room has had a chance to guess):

```text
$ npm run typecheck
error TS2741: Property 'get' is missing in type '{ list; create }'
but required in type 'Store'.
```

## SLIDE 26 · The auth flow, end to end

**THE CODE ON THE SLIDE** (exactly what the slide shows; read it from here, then explain it):

```ts
async function registerAndLogin(app: ReturnType<typeof makeApp>, email: string) {
  const credentials = { email, password: "a long enough password" };
  await request(app).post("/auth/register").send(credentials).expect(201);
  const login = await request(app).post("/auth/login").send(credentials).expect(200);
  return login.body.token as string;
}

test("register, log in, and call a protected route", async () => {
  const app = makeApp();
  const token = await registerAndLogin(app, "nino@example.com");
  const auth = `Bearer ${token}`;

  const created = await request(app).post("/books").set("Authorization", auth).send(dune);
  expect(created.status).toBe(201);

  const list = await request(app).get("/books").set("Authorization", auth);
  expect(list.status).toBe(200);
  expect(list.body).toEqual([{ id: 1, ...dune }]);
});
```

**EXPLAIN THE CODE**

**FULL VERSION, for your notes only.** The slide shows just the essential part, which is the block above.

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

*The helper first. Register and login takes the app and an email, and returns a token. It is a helper because I need it in many tests.*

*Credentials: the email, and a password long enough for our rule. Then three steps.*

*Request of app, dot post of slash auth slash register, dot send of credentials: this sends a JSON body. Dot expect of two oh one: Supertest checks the status right there, and fails the test if it is not two oh one. Register must succeed.*

*Then login, the same way, expecting two hundred. Login dot body dot token is the token from the response. As string tells TypeScript it is a string.*

*So the helper does the full registration and login, and gives me the token.*

*Dune is a valid book, defined once.*

*Describe, the API. Two tests.*

*The first: health, now with the real fakes. A fresh app from make app.*

*The second is the full flow. Make app gives a fresh world. Register and login gives a token. Then I create a book: post slash books, with a header called Authorization, whose value is the word Bearer, a space, and the token, using a template string. Dot send of dune sends the body. I expect two oh one.*

*Then I list: get slash books, with the same header. I expect two hundred. And the body should equal an array with one book: the id one, followed by the fields of dune. The spread copies title, author, and slug.*

*Register. Log in. Take the token. Create a book. List it.*

## SLIDE 27 · Session 8, automated

*Now the other tests. No token. A tampered token. A second user.*

**EXPLAIN THE CODE**

**NOT ON THE SLIDE.** Type it live, or just say it.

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

*No token: a fresh app, a get of slash books, with no Authorization header. I expect four oh one. This proves the route is protected.*

*A second user. One app, two users, Nino and Luka, each with their own token. Nino creates a book. Then Luka asks for that book, by its id, with Luka's token. I use a template string to put the new id into the address. I expect four oh four: Luka cannot read Nino's book. This is the ownership test, from last session, automated. It would have caught the leak we created on purpose.*

**CLICK** *Every by-hand check from session eight is now a test that runs in a second. A fresh make app in each test: no test depends on another's order.*

## SLIDE 28 · The tampered token test

**THE CODE ON THE SLIDE** (exactly what the slide shows; read it from here, then explain it):

```ts
test("a tampered token gives 401", async () => {
  const app = makeApp();
  const token = await registerAndLogin(app, "nino@example.com");
  const [header, payload, signature] = token.split(".");
  const claims = JSON.parse(Buffer.from(payload!, "base64url").toString());
  const forged = Buffer.from(JSON.stringify({ ...claims, sub: "2" }))
    .toString("base64url");

  const res = await request(app)
    .get("/books")
    .set("Authorization", `Bearer ${header}.${forged}.${signature}`);
  expect(res.status).toBe(401);
});
```

**EXPLAIN THE CODE**

**FULL VERSION, for your notes only.** The slide shows just the essential part, which is the block above.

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

*I get a real token. Token dot split on a dot gives three parts, and I take them apart into header, payload, and signature, with destructuring.*

*Now I forge. From the inside out: Buffer dot from of the payload, with base64url, and to string, decodes the payload into text. JSON dot parse makes it an object. I spread it into a new object, and override sub with the text two: I now claim to be user two. JSON dot stringify turns it back into text. Buffer dot from of that text, to string with base64url, encodes it again. The exclamation mark after payload is the non-null assertion: split gives possibly undefined parts.*

*Then I call slash books with a header made of the original header, a dot, my forged payload, a dot, and the original signature. I expect four oh one.*

## SLIDE 29 · A bad body gives 400

**EXPLAIN THE CODE**

**The code to explain:**

```ts
test("a bad body gives 400 and the field message", async () => {
  const app = makeApp();
  const token = await registerAndLogin(app, "nino@example.com");

  const res = await request(app).post("/books").set("Authorization", `Bearer ${token}`).send({ ...dune, slug: "Bad Slug" });
  expect(res.status).toBe(400);
  expect(res.body.details.slug).toEqual(["use lowercase letters, digits and hyphens"]);
});
```

*I log in, and then I post a book that is the same as dune, except the slug is Bad Slug, which breaks our rule.*

*I expect four hundred. And the body has a property details, which has a property slug, which should equal a list with exactly our custom message: use lowercase letters, digits and hyphens.*

*So this test pins down the whole chain: the route validates, the schema message appears, and the error handler formats it.*

**CLICK** *Session six's field-level messages, now guarded. If someone changes the schema message, this test says so.*

---

## SLIDE 30 · One test on the real database

**THE CODE ON THE SLIDE** (exactly what the slide shows; read it from here, then explain it):

```ts
// Runs only when a separate TEST database is configured.
const url = process.env.DATABASE_URL_TEST;
const maybe = url ? describe : describe.skip;

maybe("the PostgreSQL store (test database)", () => {
  const pool = new pg.Pool({ connectionString: url });
  beforeAll(async () => { await pool.query(schemaSql); });   // drops and recreates
  afterAll(async () => { await pool.end(); });

  test("a created book comes back from list, with its author", async () => {
    const user = await createPgUserStore(pool).create("nino@example.com", "hash");
    const store = createPgStore(pool);
    await store.create(user!.id, { title: "Dune", author: "Frank Herbert", slug: "dune" });
    const books = await store.list(user!.id);
    expect(books).toHaveLength(1);
    expect(books[0]).toMatchObject({ title: "Dune", slug: "dune" });
  });
});
```

**EXPLAIN THE CODE**

**FULL VERSION, for your notes only.** The slide shows just the essential part, which is the block above.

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

*New imports: before all and after all, and the real stores.*

*A very important idea: Database URL test. I read a separate environment variable, for a separate test database. Then the line with describe: if the variable exists, maybe is the normal describe. If not, maybe is describe dot skip, which skips the whole group. So if somebody has no test database, the tests are skipped instead of failing. And the comment warns: tests wipe tables.*

*Inside the group: a pool connected to the test database.*

*Before all runs once, before the first test of the group. It reads the schema file and runs it. Remember: the schema starts with drop table, so it wipes and rebuilds the tables. That gives the test a clean, known state.*

*After all runs once at the end: close the pool, so the program can exit.*

*The test: I create a real user in the real users table. I build the real PostgreSQL store. I create a book for that user. Then I list the user's books. Expect to have length one: exactly one book. And the first book should match an object with the title, the author, and the slug. That proves the whole SQL path works, including the join with the author and the transaction.*

*If the variable is not set, the whole suite is skipped. So everyone's npm test still passes.*

## SLIDE 31 · What a fake cannot prove

*A fake store proves the routes are right. Only the real database proves the SQL is right.*

*Database URL test is a dedicated database. Schema dot sql drops and recreates the tables, so it must never be the development one.*

*PowerShell: set dollar env colon DATABASE_URL_TEST in the terminal before npm test.*

**CLICK** *Pointed at real data, this suite wipes it. Run it twice: the second run is the check that your tests are isolated.*

**DEEP DIVE · IF TIME** *Why do we need a real database test at all, if the fake store works? Because the fake only proves that the routes call the store correctly. It does not prove that the SQL is right. A typo in a column name, a wrong join, a missing parameter: the fake does not run any SQL, so it cannot notice. Only a test that runs the real queries against a real database can.*

*So a healthy test suite has many fast tests with fakes, and a few slower tests with the real database, for the SQL itself. That balance gives both speed and confidence.*

## SLIDE 32 · Coverage, honestly

**CLICK** *With PostgreSQL skipped, the demo run reported about sixty-seven percent of lines overall, and ninety-seven point five in app dot ts.*

**CLICK** *It shows what is not tested. It does not show that what is tested is correct. Open coverage slash index dot html for the report by file. Aim at the paths that matter, not at the number. One hundred percent means every line ran, not that anything was checked.*

*If you are short on time, say ten and eleven instead of showing them.*

**DEEP DIVE · CORE** *Coverage measures which lines of your code ran while the tests ran. The table has columns: statements, branches, functions, and lines. Each is a percentage. The last column lists uncovered lines: the code that no test touched.*

*Its real use is to show you what you forgot. If app dot ts is ninety-seven percent covered, the three percent is something to look at: maybe a branch that handles an unusual error. If the Postgres file is at zero, it is because we skipped that test.*

*But coverage cannot tell you that the tests are good. A test with no assertions runs lines, and counts as coverage, and checks nothing. So do not chase one hundred percent. Chase the important paths: authentication, ownership, validation, errors.*

---

---

# SHOW THE REST AFTER THE CODING SESSION

*Stop here. Go to Part 2, the coding session. When the demonstrations are done, come back and show the slides below.*

**ALSO ON THE SLIDE** (terminal or output; it appears after the clicks, so do not read it before the room has had a chance to guess):

```text
$ npm run test:coverage
File         | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s
All files    |   63.54 |    57.89 |      65 |   67.44 |
 app.ts      |   87.23 |    69.56 |     100 |    97.5 | 73
 auth.ts     |   91.66 |    83.33 |     100 |     100 | 25
 db.ts       |       0 |      100 |     100 |       0 | 4
 errors.ts   |      75 |       50 |     100 |      75 | 19-20
 pg-store.ts |    6.25 |      100 |       0 |    6.25 | 10-41
 users.ts    |       0 |        0 |       0 |       0 | 16-35
```

## SLIDE 33 · Failures you can show

*A few failures to remember.*

*A wrong expectation: expected false to be true. A bare request with expect four oh four, with no await: it passed without sending a request. Always await. A typo in an import path: cannot find module. And a type imported with a plain import: erased, the test passes, and tsc raises an error. Use import type, and run both checks.*

## SLIDE 34 · The usual mistakes

*Mistakes for later. Three to say aloud: a floating request that is not awaited. Tests that touch the development database. And leaking fake timers.*

## SLIDE 35 · Add tests (the checklist on screen)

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

## SLIDE 37 · Six myths, busted

**CLICK** six times.

*Tests slow me down: checking by hand slows you down, every time. Hundred percent coverage means it works: every line ran, nothing says anything was checked. A fake store is a cheat: it proves the routes, a real-database test proves the SQL. A green test is a good test: break the code on purpose and see it go red. I should test Zod itself: test that your schema rejects a bad slug. Tests can use my dev database: they wipe tables.*

## SLIDE 38 · Checkpoint

*You made it. Session nine is done.*

*Push your tests. Post in the homework channel as S9.*

*Next session: demonstrations. You show your API, and explain one decision. Thank you.*

---

---

# Questions students often ask

**IF A STUDENT ASKS** *"How many tests should I write?"*

*Enough to be confident about the important behaviour: the happy path, and the failures that matter. Not every line. Think: if this broke, would I want to know right away? Then test it.*

**IF A STUDENT ASKS** *"What is TDD?"*

*Test-driven development: you write the test first, watch it fail, then write the code that makes it pass. It is a discipline that some teams love. We wrote tests after, which is fine to start.*

**IF A STUDENT ASKS** *"What is a mock?"*

*A test double that also records how it was called, so you can check, for example, that a function was called once with these arguments. Our fake store is a simpler kind of double. Vitest has a tool called vi dot fn for mocks.*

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

