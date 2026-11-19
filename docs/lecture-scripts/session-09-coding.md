# Session 9 coding session: Testing with Vitest

**Part 2 of session 9. You do this after the presentation ([session-09-presentation.md](session-09-presentation.md)).**

**Pinned sentence:** *A test is a sentence you can run.*

---

## What this part is

The presentation already explained the code on the slides (the schema as a test, a red test, the hash test, the expired token, the first integration test, fakes, `makeApp`, the auth flow, the tampered token, the real database, coverage). **You do not retype that.** This part is different: **live demonstrations** that let students *experience* testing: a test going red and green, a clock that moves without waiting, a whole API tested in a quarter of a second, and a coverage report.

**The rule of this part: never type in silence.** Code is typed in small **chunks**. Before each chunk, say what you are about to write and why. While you type, name every piece out loud. The italic text under each chunk is what to say **while your fingers are typing**.

| You see | It means |
|---|---|
| **GOAL** | The one thing this demo proves. Say it before you type. |
| **TYPE chunk N** | Code to type, one small piece at a time. Type it, do not paste it. |
| **SAY WHILE TYPING** | Italic words for that chunk. Say them as the code appears. |
| **RUN** | The command to run. |
| **YOU SEE** | What should appear. Times differ. |
| **EXPLAIN THE RESULT** | What to say after the output appears. |
| **ASK THE ROOM** | A question that makes students predict before you run. |
| **IF A STUDENT ASKS** | A ready answer. |

**Time.** Each demo takes 6 to 10 minutes. Do demos 1, 2, 3, and 4.

## Before the coding session

- [ ] VS Code open on a new empty folder called `session-09-demos`: `npm init -y`, `npm pkg set type=module`, `npm install express`, `npm install -D vitest @vitest/coverage-v8 typescript tsx @types/express @types/node`. Copy `tsconfig.json` from session 5.
- [ ] In `package.json`, set the scripts: `"test": "vitest run"`, `"test:watch": "vitest"`.
- [ ] The finished copies are in `docs/lecture-scripts/labs/session-09` if you get lost.

## The demos

| # | Demo | Proves | Core |
|---|---|---|---|
| 1 | Green, then red | The shape of a test, and how a failure reads | yes |
| 2 | A clock you control | Time-based code is testable without waiting | yes |
| 3 | A whole API in a quarter of a second | A fake store makes real HTTP tests fast and isolated | yes |
| 4 | What coverage says | A number can show what is untested, not what is correct | yes |

---

## Demo 1 · Green, then red

**GOAL:** *Write the smallest possible tests, run them, and then watch a failing test explain itself.*

**VS CODE** Create `math.ts`.

**TYPE chunk 1**

```ts
export function add(a: number, b: number) {
  return a + b;
}

export function isExpired(expiresAt: number, now = Date.now()) {
  return now >= expiresAt;
}
```

**SAY WHILE TYPING**

*The code to test: two tiny functions. Add takes two numbers and returns the sum. Is expired takes a deadline, as a time in milliseconds, and the current time, which defaults to Date dot now. It returns true if now has reached the deadline. Both are exported, so a test file can import them.*

**VS CODE** Create `math.test.ts`. (The name ends in dot test dot ts: that is how Vitest finds test files.)

**THE FINISHED FILE `math.test.ts`.** This is where we are going. Keep it open in your notes. Do not read it aloud: the chunks below build it in order.

```ts
import { describe, expect, it, vi } from "vitest";
import { add, isExpired } from "./math";
describe("add", () => {
  it("adds two numbers", () => {
    expect(add(2, 3)).toBe(5);
  });
  it("compares objects by content with toEqual, not toBe", () => {
    expect({ a: 1 }).toEqual({ a: 1 });
    expect({ a: 1 }).not.toBe({ a: 1 });
  });
});
```

**TYPE chunk 2**

```ts
import { describe, expect, it, vi } from "vitest";
import { add, isExpired } from "./math";
```

**SAY WHILE TYPING**

*I import four tools from Vitest. Describe groups tests. It is one test, a single case. Expect makes an assertion: a claim that must be true. And vi is the toolbox for fakes, which we use in a moment. Then I import my own functions, from the file next door.*

**TYPE chunk 3**

```ts
describe("add", () => {
  it("adds two numbers", () => {
    expect(add(2, 3)).toBe(5);
  });
```

*This chunk leaves a bracket open on purpose. The next chunk closes it. While you type, say: "I will finish this block in a moment."*

**SAY WHILE TYPING**

*A group named add. Inside it, a test: the description reads like a sentence, it adds two numbers. The body is an arrow function. And one assertion: expect of add of two and three, to be five. That is the whole idea: call the code, and say what the result must be. The pinned sentence: a test is a sentence you can run.*

**TYPE chunk 4**

```ts
  it("compares objects by content with toEqual, not toBe", () => {
    expect({ a: 1 }).toEqual({ a: 1 });
    expect({ a: 1 }).not.toBe({ a: 1 });
  });
});
```

**SAY WHILE TYPING**

*A second test, about a common trap. To be checks that two values are the very same thing. For numbers that is fine. But two objects with the same content are two different objects in memory. So to equal compares the content, and to be compares the identity. I show both: to equal passes, and not to be passes as well, because they are different objects. Remember: for objects and lists, use to equal.*

**RUN**

```
npx vitest run math.test.ts
```

**YOU SEE**

```
 ✓ math.test.ts (2 tests)

 Test Files  1 passed (1)
      Tests  2 passed (2)
```

**EXPLAIN THE RESULT**

*Green. Vitest found the file, ran every test, and reported. Dash dash run, or the word run, means: run once and exit. Without it, Vitest stays in watch mode and re-runs when files change.*

**SAY**

*Now I want to see a test fail, because I will see failures much more often than successes. I will write a wrong expectation on purpose.*

**VS CODE** Create `red.test.ts`.

**TYPE chunk 5**

```ts
import { expect, it } from "vitest";
import { add } from "./math";

it("a deliberately wrong expectation", () => {
  expect(add(2, 2)).toBe(5);
});
```

**SAY WHILE TYPING**

*Two plus two equals five. Wrong on purpose. Let us read what a failing test says.*

**RUN**

```
npx vitest run red.test.ts
```

**YOU SEE**

```
 FAIL  red.test.ts > a deliberately wrong expectation
AssertionError: expected 4 to be 5 // Object.is equality

- Expected
+ Received

- 5
+ 4

 ❯ red.test.ts:5:21
      3|
      4| it("a deliberately wrong expectation", () => {
      5|   expect(add(2, 2)).toBe(5);
       |                     ^
      6| });
```

**EXPLAIN THE RESULT**

*Read it from the top. Fail, the name of the file, and the name of the test: this is why test names should be sentences. Then the claim: expected four to be five. Then a small comparison: expected five, received four. And the exact line, with an arrow pointing to the column.*

*A failing test is not bad news. It tells you what the code does, what you expected, and where. A good test fails with a message that nearly fixes itself. Delete this file, it did its job.*

---

## Demo 2 · A clock you control

**GOAL:** *Test time-based code without waiting, with a fake clock.*

**SAY BEFORE YOU TYPE**

*Remember the login token that expires after fifteen minutes. How do you test that it really expires? You cannot wait fifteen minutes in every test run. The answer: fake the clock. We add a test to math dot test dot ts.*

**VS CODE** Open `math.test.ts` and add a second `describe` at the bottom.

**TYPE chunk 1**

```ts
describe("isExpired with a fake clock", () => {
  it("flips exactly at the deadline, without waiting", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-01T10:00:00Z"));
    const deadline = Date.now() + 15 * 60 * 1000;
```

*This chunk leaves a bracket open on purpose. The next chunk closes it. While you type, say: "I will finish this block in a moment."*

**SAY WHILE TYPING**

*A new group, and a test that says: flips exactly at the deadline, without waiting. First, vi dot use fake timers: from now on, time is controlled by me. Then set system time: I decide that now is the first of December, ten o'clock, twenty twenty-six. And I compute a deadline, fifteen minutes from now: fifteen times sixty seconds times a thousand milliseconds.*

**TYPE chunk 2**

```ts
    expect(isExpired(deadline)).toBe(false);
    vi.advanceTimersByTime(15 * 60 * 1000);
    expect(isExpired(deadline)).toBe(true);

    vi.useRealTimers();
  });
});
```

**SAY WHILE TYPING**

*Now the story. Right away: not expired, so false. Then vi dot advance timers by time, with fifteen minutes: I move the fake clock forward fifteen minutes, instantly. Now: expired, true. And at the end, use real timers puts the real clock back, so other tests are not affected. Clean up after yourself.*

**RUN**

```
npx vitest run math.test.ts
```

**YOU SEE**

```
 ✓ math.test.ts (3 tests)
 Test Files  1 passed (1)
      Tests  3 passed (3)
```

**EXPLAIN THE RESULT**

*Fifteen minutes of pretend time, in a few milliseconds of real time. The test is fast, and it never depends on the real clock, so it cannot be flaky. This is exactly what we do in the presentation with the expired token: instead of waiting, we move time.*

**IF A STUDENT ASKS** *"Is the fake clock cheating?"*

*It tests our logic, which is the thing we wrote. We trust that the real clock works. We do not need to test the clock, only what we do with it.*

---

## Demo 3 · A whole API in a quarter of a second

**GOAL:** *Test real HTTP routes, with a fake store, fast and with each test isolated.*

**VS CODE** Create `books.ts`.

**THE FINISHED FILE `books.ts`.** This is where we are going. Keep it open in your notes. Do not read it aloud: the chunks below build it in order.

```ts
import express from "express";

export type Book = { id: number; title: string };
export interface Store {
  list(): Promise<Book[]>;
  create(title: string): Promise<Book>;
}

export function makeApp(store: Store) {
  const app = express();
  app.use(express.json());
  app.get("/books", async (_req, res) => res.json(await store.list()));
  app.post("/books", async (req, res) => {
    if (typeof req.body?.title !== "string" || !req.body.title.trim()) {
      return void res.status(400).json({ error: "title is required" });
    }
    res.status(201).json(await store.create(req.body.title.trim()));
  });
  return app;
}

export function memoryStore(): Store {
  const books: Book[] = [];
  return {
    async list() { return [...books]; },
    async create(title) { const b = { id: books.length + 1, title }; books.push(b); return b; },
  };
}
```

**TYPE chunk 1**

```ts
import express from "express";

export type Book = { id: number; title: string };
export interface Store {
  list(): Promise<Book[]>;
  create(title: string): Promise<Book>;
}
```

**SAY WHILE TYPING**

*A small app, shaped like our real one. First a type for a book, and an interface called Store: a contract. Anything that has a list function and a create function is a Store. The real one will talk to Postgres. For tests, we can use another one. The app only knows the contract.*

**TYPE chunk 2**

```ts
export function makeApp(store: Store) {
  const app = express();
  app.use(express.json());
  app.get("/books", async (_req, res) => res.json(await store.list()));
  app.post("/books", async (req, res) => {
    if (typeof req.body?.title !== "string" || !req.body.title.trim()) {
      return void res.status(400).json({ error: "title is required" });
    }
    res.status(201).json(await store.create(req.body.title.trim()));
  });
  return app;
}
```

**SAY WHILE TYPING**

*Make app is a function that takes a store, and returns an Express app. This is the pattern from session five, create app with a store: the store is passed in, not imported. That one decision makes the app testable. The routes: GET lists the books from the store. POST checks that the title is a non-empty string, and answers four hundred if not. Otherwise it creates the book, trimmed, and answers two oh one.*

**TYPE chunk 3**

```ts
export function memoryStore(): Store {
  const books: Book[] = [];
  return {
    async list() { return [...books]; },
    async create(title) { const b = { id: books.length + 1, title }; books.push(b); return b; },
  };
}
```

**SAY WHILE TYPING**

*And a fake store, in memory. A list that holds the books. List returns a copy. Create makes a book with the next id, adds it to the list, and returns it. It has the same two functions as the real store, so the app cannot tell the difference. It never touches a database, so it is instant, and it starts empty every time.*

**VS CODE** Create `books.test.ts`.

**THE FINISHED FILE `books.test.ts`.** This is where we are going. Keep it open in your notes. Do not read it aloud: the chunks below build it in order.

```ts
import type { AddressInfo } from "node:net";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { makeApp, memoryStore } from "./books";

let server: ReturnType<ReturnType<typeof makeApp>["listen"]>;
let base = "";

beforeEach(async () => {
  server = makeApp(memoryStore()).listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  base = `http://localhost:${(server.address() as AddressInfo).port}`;
});

afterEach(() => new Promise((resolve) => server.close(resolve)));

const post = (body: unknown) =>
  fetch(`${base}/books`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

describe("books API, with a fake store", () => {
  it("starts empty", async () => {
    const res = await fetch(`${base}/books`);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual([]);
  });

  it("creates a book and lists it", async () => {
    const created = await post({ title: "  Dune  " });
    expect(created.status).toBe(201);
    expect(await created.json()).toEqual({ id: 1, title: "Dune" });

    const list = await (await fetch(`${base}/books`)).json();
    expect(list).toHaveLength(1);
  });

  it("answers 400 for a bad body", async () => {
    const res = await post({ title: "   " });
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "title is required" });
  });

  it("each test starts with a fresh store", async () => {
    expect(await (await fetch(`${base}/books`)).json()).toEqual([]);
  });
});
```

**TYPE chunk 4**

```ts
import type { AddressInfo } from "node:net";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { makeApp, memoryStore } from "./books";

let server: ReturnType<ReturnType<typeof makeApp>["listen"]>;
let base = "";
```

**SAY WHILE TYPING**

*Imports. Before each and after each are hooks: functions that run around every test. Two variables shared by the tests: the running server, and its base address. The type of server looks complicated, it just means: whatever listen returns.*

**TYPE chunk 5**

```ts
beforeEach(async () => {
  server = makeApp(memoryStore()).listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  base = `http://localhost:${(server.address() as AddressInfo).port}`;
});

afterEach(() => new Promise((resolve) => server.close(resolve)));
```

**SAY WHILE TYPING**

*Before each test, I make a brand new app with a brand new empty store, and listen on port zero, so it gets a free port. I wait for the listening event, and then compute the base address. After each test, I close the server. So every test gets its own app, its own empty data, and none can affect another. That is the word isolation.*

**TYPE chunk 6**

```ts
const post = (body: unknown) =>
  fetch(`${base}/books`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
```

**SAY WHILE TYPING**

*A helper, so I do not repeat myself: post sends a JSON body to the books route, with the right header.*

**TYPE chunk 7**

```ts
describe("books API, with a fake store", () => {
  it("starts empty", async () => {
    const res = await fetch(`${base}/books`);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual([]);
  });
```

*This chunk leaves a bracket open on purpose. The next chunk closes it. While you type, say: "I will finish this block in a moment."*

**SAY WHILE TYPING**

*The first test: starts empty. It calls GET, and expects status two hundred, and a body equal to an empty list. Real HTTP, with real fetch, against my real Express app.*

**TYPE chunk 8**

```ts
  it("creates a book and lists it", async () => {
    const created = await post({ title: "  Dune  " });
    expect(created.status).toBe(201);
    expect(await created.json()).toEqual({ id: 1, title: "Dune" });

    const list = await (await fetch(`${base}/books`)).json();
    expect(list).toHaveLength(1);
  });
```

**SAY WHILE TYPING**

*The second: create and list. I post a title with spaces around it. I expect two oh one, and a body with id one and the title trimmed. Then I list, and expect exactly one book. Notice: it is a whole story, create, then read, and it checks that the pieces work together.*

**TYPE chunk 9**

```ts
  it("answers 400 for a bad body", async () => {
    const res = await post({ title: "   " });
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "title is required" });
  });

  it("each test starts with a fresh store", async () => {
    expect(await (await fetch(`${base}/books`)).json()).toEqual([]);
  });
});
```

**SAY WHILE TYPING**

*Third: a title of only spaces. I expect four hundred, and the exact error. This is the not-happy path, and it deserves a test as much as the happy one. Fourth: a test with a sneaky purpose. The previous test created a book. If isolation did not work, the list here would not be empty. It is empty, so the before each really gives a fresh store.*

**ASK THE ROOM** *Four tests, each starting a server and making HTTP calls. How long do you think this takes: a minute, a few seconds, or less?* Wait.

**RUN**

```
npx vitest run
```

**YOU SEE** (times will differ)

```
 Test Files  2 passed (2)
      Tests  7 passed (7)
   Duration  492ms
```

**EXPLAIN THE RESULT**

*Seven tests in half a second, including four that start a real server and make real HTTP calls. They are fast because the store is in memory. If I had used a real database, each would take much longer, and they could interfere with each other.*

*That is the trade-off. A fake store gives speed and isolation. It cannot prove the SQL is right. In the presentation, one test uses the real database for exactly that reason. A few slow tests with the real thing, and many fast ones with fakes.*

**IF A STUDENT ASKS** *"Why not mock fetch or Express?"*

*We want to test the real HTTP layer: routing, parsing, status codes. We fake only what is slow and outside our code: the database.*

---

## Demo 4 · What coverage says

**GOAL:** *Show a coverage report, and what it can and cannot tell us.*

**RUN**

```
npx vitest run --coverage --coverage.include=math.ts --coverage.include=books.ts
```

**SAY WHILE TYPING**

*Coverage measures which lines of my code ran during the tests. The flag coverage turns it on. The two include flags say which files to measure: only my own code, not the tests.*

**YOU SEE** (about)

```
 Test Files  2 passed (2)
      Tests  7 passed (7)

 % Coverage report from v8
 No files with missing coverage.
 2 files fully covered.

 Statements   : 100% ( 17/17 )
 Branches     : 100% ( 5/5 )
 Functions    : 100% ( 8/8 )
 Lines        : 100% ( 14/14 )
```

**EXPLAIN THE RESULT**

*A hundred percent. Every statement, branch, and function ran at least once during the tests. A good feeling, so now a warning.*

*Coverage tells you what was run, not what was checked. A test that calls a function and asserts nothing gives full coverage and no protection. Coverage can show you code that is definitely untested: that is useful. But a high number never proves the code is correct.*

**DO:** To make the point concrete, comment out the `"answers 400 for a bad body"` test, and run coverage again.

**SAY**

*Now the branch for the bad body is never run. The report will list the line numbers that are missing. That is the real use of coverage: finding the forgotten branch, not collecting a number.*

**YOU SEE** less than 100 percent for `books.ts`, with the uncovered line numbers listed. (Put the test back after.)

---

## After the demos

- [ ] Go back to the deck and show the homework and checkpoint slides. The words are at the end of the presentation script.
- [ ] Remind students: run the tests before every commit. A test that has never been red may test nothing.

## If it goes wrong

| Problem | What to do |
|---|---|
| `vitest` is not recognized | Use `npx vitest`, or add the scripts to `package.json`. |
| The tests hang | Vitest is in watch mode. Use `vitest run`, or press `q` to quit. |
| `Failed to resolve import "./math"` | The files must be in the same folder, and the names must match. |
| `EADDRINUSE` | The tests use port 0 (a free port). If you changed it, change it back. |
| Coverage says it needs a package | `npm install -D @vitest/coverage-v8`. |
| The real-database test from the slides cannot run | It needs a running Postgres and `DATABASE_URL`. Say so, and show it on your own computer. |
| You blank | *"Let me read the next point from my notes."* |
