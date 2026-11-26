---
theme: ../../theme
title: "Session 5 · Express, in TypeScript"
layout: jessie
mascot: none
clicks: 1
---

<Cover :n="5" title="Express, in TypeScript" when="Tue 1 Dec · 20:00" pinned="Express is a thin layer over what you built last session. Nothing magic happened." />

---
layout: jessie
mascot: "waving|thinking|coding|thinking|coding|happy"
say: "Welcome back!|First: TypeScript, in ten minutes.|Then: Express over http.|Then: middleware and order.|Then: types for Express.|Then: structure for testing."
clicks: 5
transition: jump
---

<div class="s-head"><div class="j-kicker">Today · up to 90 minutes</div><h1 class="j-title">What we'll do</h1></div>
<div class="s-agenda">
  <div v-click class="row"><div class="num">1</div><div class="txt">TypeScript, five ideas<small><code>tsx</code> runs, <code>tsc</code> checks</small></div></div>
  <div v-click class="row"><div class="num">2</div><div class="txt">Express over <code>http</code><small>routing, Express 5, what changed</small></div></div>
  <div v-click class="row"><div class="num">3</div><div class="txt">Middleware<small>a pipeline, and why order is everything</small></div></div>
  <div v-click class="row"><div class="num">4</div><div class="txt">Express's types<small><code>Request</code>, <code>Response</code>, <code>req.body</code> is <code>any</code></small></div></div>
  <div v-click class="row"><div class="num">5</div><div class="txt">A structure built for testing<small><code>createApp({ store })</code>, three files</small></div></div>
</div>

---
layout: jessie
mascot: "thinking|startled|laughing"
say: "Does tsx check your types?|Nope!|It only runs your code."
clicks: 2
---

<div class="s-question">
  <h1 class="j-title">Does <span class="j-hl">tsx</span> check your types?</h1>
  <div v-click class="answer j-glitch">Nope.</div>
  <div v-click class="why">tsx strips the types and runs the file. Only <b>tsc</b> checks them. Node itself never does.</div>
</div>

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">01 · TypeScript</div><h1 class="j-title">tsx <span class="j-hl">runs</span> it. tsc <span class="j-hl">checks</span> it.</h1></div>

<div class="cols">
<div class="pn good">

#### tsx: run

```bash
npx tsx src/server.ts
npm run dev    # tsx watch
```

Removes the types and runs the file. Fast. Checks **nothing**. A type error still starts the server.

</div>
<div class="pn good">

#### tsc: check

```bash
npm run typecheck
# tsc --noEmit
```

Reads every file, reports every type error, **writes no files** (`--noEmit`). Runs nothing.

</div>
</div>

<div v-click class="rule">Two different jobs. Run <code>npm run typecheck</code> as a habit, before you push.</div>

---
layout: jessie
mascot: none
clicks: 2
---

<div class="s-head"><div class="j-kicker">01 · TypeScript</div><h1 class="j-title">Idea 1: annotations and <span class="j-hl">inference</span></h1></div>

```ts {1-2|4-6|8-9|all}
const port: number = 3000;           // annotation: you say the type
const name = "Jessie";               // inference: TS works it out (string)

function add(a: number, b: number): number {
  return a + b;
}

add(2, 3);        // 5
add("2", 3);      // error: string is not assignable to number
```

<div v-click class="rule">Annotate function parameters and public boundaries. Where the compiler can infer, leave it out.</div>

---
layout: jessie
mascot: none
clicks: 2
---

<div class="s-head"><div class="j-kicker">01 · TypeScript</div><h1 class="j-title">Idea 2: <span class="j-hl">interface</span>, a contract</h1></div>

```ts {1-5|7-11|all}
interface Book {
  id: number;
  title: string;
  author: string;
}

interface Store {
  list(): Promise<Book[]>;
  get(id: number): Promise<Book | undefined>;
  create(input: NewBook): Promise<Book>;
}
```

<div v-click class="rule">An interface names a shape. <code>Store</code> is also a promise: anything that does not offer these three methods is rejected, at compile time.</div>

---
layout: jessie
mascot: none
clicks: 2
---

<div class="s-head"><div class="j-kicker">01 · TypeScript</div><h1 class="j-title">Idea 3: unions and <span class="j-hl">narrowing</span></h1></div>

```ts {1|3-9|11-14|all}
function title(book: Book | undefined): string {
  // book.title here would be an error: it might be undefined
  if (book === undefined) {
    return "(not found)";
  }
  return book.title;       // TS now knows: a Book
}

function show(value: string | number) {
  if (typeof value === "string") return value.toUpperCase();
  return value.toFixed(2);   // narrowed to number
}
```

<div v-click class="rule"><code>A | B</code> means one of them. A check (<code>typeof</code>, <code>=== undefined</code>) tells the compiler which one it is now.</div>

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">01 · TypeScript</div><h1 class="j-title">Idea 4: <span class="j-hl">unknown</span>, not any</h1></div>

<div class="cols">
<div class="pn bad">

#### any: checker off

```ts
const data: any = JSON.parse(text);
data.titel.toUpperCase(); // typo, no error
```

You can do anything with it. Bugs move to runtime.

</div>
<div class="pn good">

#### unknown: check first

```ts
const data: unknown = JSON.parse(text);
data.title;                    // error
if (typeof data === "object" && data !== null) { /* now narrow */ }
```

"I do not know yet." The compiler forces a check before use.

</div>
</div>

<div v-click class="rule"><code>JSON.parse</code> and <code>req.body</code> are exactly where this matters. Session 6 closes the gap with a schema.</div>

---
layout: jessie
mascot: none
clicks: 2
---

<div class="s-head"><div class="j-kicker">01 · TypeScript</div><h1 class="j-title">Idea 5: generics, <span class="j-hl">read only</span></h1></div>

```ts {1|3|5-6|all}
const books: Promise<Book[]> = store.list();

type Maybe<T> = T | undefined;

const ids = new Set<number>();      // a Set of numbers
const map = new Map<string, Book>();
```

<div class="pts">

- `Promise<Book[]>`: a promise that resolves to a list of books
- `Array<T>`, `Set<T>`, `Map<K, V>`: the angle brackets are the type "inside"
- Nobody writes generics today. **Everybody reads them.**

</div>

---
layout: jessie
mascot: "thinking|happy|startled"
say: "Why TypeScript on a back end?|The boundary between a route and a store breaks quietly.|The compiler checks it for free, but not what clients send."
clicks: 2
---

<div class="s-head"><div class="j-kicker">01 · TypeScript</div><h1 class="j-title">What it earns, <span class="j-hl">and what it can't</span></h1></div>

<div class="pts">

- Routes and storage meet at a **boundary**. Change one side and the other breaks quietly. The compiler checks that boundary for free.
- Typos, wrong argument types, a missing method, a possibly-`undefined` value: caught before you run.

</div>

<div v-click class="rule bad">It does not replace tests, and it cannot see what a client sends. <code>req.body</code> is whatever the network delivered.</div>

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">02 · Setup</div><h1 class="j-title">Set it up <span class="j-hl">once</span></h1></div>

```bash
npm init -y
npm pkg set type=module
npm install express
npm install -D typescript tsx @types/node @types/express
```

```json
"scripts": {
  "dev": "tsx watch --env-file=.env src/server.ts",
  "start": "tsx src/server.ts",
  "typecheck": "tsc --noEmit"
}
```

<div v-click class="note">npm 11 may print <code>install-scripts</code> warnings. They are not errors. <code>@types/express</code> goes in with <code>-D</code>: types are for you, not for the host.</div>

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">02 · Setup</div><h1 class="j-title">tsconfig: <span class="j-hl">five lines</span> that matter</h1></div>

```json {2-3|4|5-6|all}
{
  "compilerOptions": {
    "strict": true,
    "noEmit": true,
    "moduleResolution": "bundler",
    "erasableSyntaxOnly": true,
    "verbatimModuleSyntax": true
  }
}
```

<div class="tbl sm">

| Option | What it does |
|---|---|
| `strict` | the full set of safety checks. Leave it on |
| `noEmit` | `tsc` only checks, it writes no `.js` |
| `moduleResolution: "bundler"` | imports need no `.js` extension |
| `erasableSyntaxOnly` | forbids syntax that cannot just be erased: `enum`, `namespace`, `constructor(public x)` |
| `verbatimModuleSyntax` | type-only imports must say `import type` |

</div>

---
layout: jessie
mascot: "coding|startled|thinking|happy"
say: "Convert store.js to store.ts.|Pass a number where a NewBook is expected.|tsc names the problem.|But tsx would have run it anyway!"
clicks: 3
---

<div class="s-head"><div class="j-kicker">02 · Setup</div><h1 class="j-title">The compiler, <span class="j-hl">live</span></h1></div>

```ts
// src/oops.ts
import { createStore } from "./store";
await createStore("x.json").create(42);
```

<div v-click class="pts">

- `npm run typecheck`: **Argument of type 'number' is not assignable to parameter of type 'NewBook'.**

</div>
<div v-click class="pts">

- `npx tsx src/oops.ts`: runs the broken line anyway. Only `tsc` checks.

</div>

---
layout: jessie
mascot: "thinking|startled|happy"
say: "What is Express?|The same server object as last session.|Nothing magic happened."
clicks: 2
---

<div class="s-head"><div class="j-kicker">03 · Express</div><h1 class="j-title">A thin layer over <span class="j-hl">http</span></h1></div>

<div class="cols">
<div class="pn bad">

#### Session 4: by hand

```js
const url = new URL(req.url, "http://localhost");
const match = matchRoute(req.method, url.pathname);
if (match.status === 404) return send(res, 404, {...});
// ...read chunks, JSON.parse, status, headers
```

</div>
<div class="pn good">

#### Express

```ts
app.get("/books", async (req, res) => {
  res.json(await store.list());
});
```

</div>
</div>

<div v-click class="rule"><code>app.listen()</code> returns the same <code>http.Server</code> you built last session. Say it early, repeat it.</div>

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">03 · Express</div><h1 class="j-title">Which Express? <span class="j-hl">Version 5</span></h1></div>

<div class="pts">

- `npm install express` now installs **Express 5**. Many old tutorials show Express 4.
- **Async errors:** in 5, a rejected promise or an error thrown in an `async` handler reaches the error middleware **by itself**. Tutorials for 4 teach a wrapper function. You do not need it.
- **Wildcards need a name:** `/*splat`, not `*`.
- `req.body` is `undefined` until a body parser runs (4 gave `{}`).

</div>

<div v-click class="rule">If a tutorial's code behaves differently from what is on screen, check which version it was written for.</div>

---
layout: jessie
mascot: none
clicks: 2
---

<div class="s-head"><div class="j-kicker">03 · Routing</div><h1 class="j-title">Verbs, paths, <span class="j-hl">parameters</span></h1></div>

<div class="tight">

```ts {1-3|5-12|14-19|all}
app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.get("/books/:id", async (req, res) => {
  const id = Number(req.params.id);       // always a string: convert and check
  if (!Number.isInteger(id)) {
    res.status(400).json({ error: "id must be a whole number" });
    return;
  }
  // ...404 when the book does not exist
});

app.get("/books", async (req, res) => {
  const limit = typeof req.query.limit === "string"
    ? Number(req.query.limit)
    : undefined;
  // ?limit=2 -> "2"
});
```

</div>

<div v-click class="pts sm">

- `app.get`, `app.post`, `app.patch`, `app.delete`: one method each. A wrong method on a known path is answered for you.
- `express.Router()` splits routes across files. Today: optional.

</div>

---
layout: jessie
mascot: "thinking|coding|startled|startled"
say: "Middleware is a pipeline.|Each one gets req, res and next.|Order is everything.|Forget next() and the request hangs."
clicks: 3
---

<div class="s-head"><div class="j-kicker">04 · Middleware</div><h1 class="j-title">A pipeline, and <span class="j-hl">order</span></h1></div>

<MiddlewareFlow />

---
layout: jessie
mascot: none
clicks: 2
---

<div class="s-head"><div class="j-kicker">04 · Middleware</div><h1 class="j-title">Write one: <span class="j-hl">(req, res, next)</span></h1></div>

```ts {1-4|6-9|all}
function logger(req: Request, _res: Response, next: NextFunction) {
  console.log(`${req.method} ${req.url}`);
  next();                    // pass the request along
}

app.use(logger);             // first
app.use(express.json());     // then the body parser
app.get("/health", (_req, res) => res.json({ status: "ok" }));  // routes
app.use(errorHandler);       // last (session 6)
```

<div v-click class="pts sm">

- A middleware either **responds** (`res.json(...)`) or **calls `next()`**. Never neither.
- It runs for every request that reaches it, in the order you registered it.
- `app.use(...)` before the routes it should affect.

</div>

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">04 · Middleware</div><h1 class="j-title"><span class="j-hl">express.json()</span> replaces twenty lines</h1></div>

<div class="cols">
<div class="pn bad">

#### Session 4

```js
const chunks = [];
for await (const chunk of req) chunks.push(chunk);
const body = JSON.parse(Buffer.concat(chunks).toString());
// + try/catch for bad JSON
```

</div>
<div class="pn good">

#### Session 5

```ts
app.use(express.json());
// now: req.body
```

</div>
</div>

<div v-click class="pts sm">

- It limits the body to **100 kilobytes** by default: a security decision someone already made for you.
- A bad JSON body becomes a `400` error before your route runs.
- Registered **after** the routes, `req.body` is `undefined`. The most common Express beginner bug.

</div>

---
layout: jessie
mascot: none
clicks: 2
---

<div class="s-head"><div class="j-kicker">05 · Express's types</div><h1 class="j-title">Three facts, <span class="j-hl">three places</span> the compiler tells the truth</h1></div>

```ts {1-3|5-7|9-10|all}
req.params.id      // string. Convert it: Number(req.params.id), then check for NaN

req.query.limit    // string | string[] | ParsedQs | ParsedQs[] | undefined
                   // a client can send ?limit=1&limit=2, so it is NOT just a string

req.body           // any. No type system can know what a client sent.
                   // Session 6 turns it into a checked type with a schema.
```

<div v-click class="rule bad"><code>const limit: number = req.query.limit</code> is a compile error: <b>Type 'string | (string | ParsedQs)[] | ParsedQs | undefined' is not assignable to type 'number'.</b> Last session's <code>?limit=abc</code> bug now has a type.</div>

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">05 · Express's types</div><h1 class="j-title">Import the types, <span class="j-hl">honestly</span></h1></div>

<div class="cols">
<div class="pn good">

```ts
import express from "express";
import type { NextFunction, Request, Response } from "express";

function logger(req: Request, _res: Response, next: NextFunction) {
  next();
}
```

</div>
<div class="pn bad">

```ts
// protects nothing
function logger(req: any, res: any, next: any) {}

// removes the red line, not the bug
const book = req.body as Book;

// fails under verbatimModuleSyntax
import { Book } from "./store";
```

</div>
</div>

<div v-click class="pts sm">

- `import type` for anything that is only a type. `tsc`: *'Book' is a type and must be imported using a type-only import.*
- `any` and `as` silence the compiler. They do not fix anything. Session 6 replaces the `as Book` with real validation.

</div>

---
layout: jessie
mascot: "thinking|coding|happy|celebrating"
say: "A structure built for testing.|app.ts builds the app and does not listen.|server.ts creates the real store and listens.|Passing the store in is what makes it testable."
clicks: 3
---

<div class="s-head"><div class="j-kicker">06 · Structure</div><h1 class="j-title">Three files, <span class="j-hl">one idea</span></h1></div>

<div class="tbl">

| File | Does | Does **not** |
|---|---|---|
| `src/store.ts` | the `Book` and `Store` types, the only code that touches data | know about HTTP |
| `src/app.ts` | `createApp({ store })`: builds and returns the Express app | call `listen` |
| `src/server.ts` | creates the real store, calls `createApp`, calls `listen` | contain any routes |

</div>

<div v-click class="rule">Because <code>app.ts</code> never listens, session 9 can test the whole app without opening a port. Because the store is passed in, session 7 can swap files for PostgreSQL without touching a route.</div>

---
layout: jessie
mascot: none
clicks: 2
---

<div class="s-head"><div class="j-kicker">06 · Structure</div><h1 class="j-title">createApp({ <span class="j-hl">store</span> })</h1></div>

```ts {1-6|8-14|all}
// src/app.ts
export function createApp({ store }: { store: Store }) {
  const app = express();
  app.use(logger);
  app.use(express.json());
  /* routes call store.list(), store.get(id), store.create(input) */
  return app;
}

// src/server.ts
const file = path.join(import.meta.dirname, "..", "data", "books.json");
const store = createStore(file);
const app = createApp({ store });

const port = Number(process.env.PORT ?? 3000);
app.listen(port, () => console.log(`http://localhost:${port}`));
```

<div v-click class="pts sm">

- `PORT` comes from the environment, with a default for your laptop. One line now, and it matters on any host.
- `import.meta.dirname` builds the data path from the file's own folder (session 3).

</div>

---
layout: jessie
mascot: none
clicks: 2
---

<div class="s-head"><div class="j-kicker">06 · Structure</div><h1 class="j-title">The <span class="j-hl">Store</span> contract</h1></div>

```ts {1-5|7-9|all}
interface Store {
  list(): Promise<Book[]>;
  get(id: number): Promise<Book | undefined>;
  create(input: NewBook): Promise<Book>;
}

createStore(file): Store     // today: a JSON file (session 3)
createPgStore(pool): Store   // session 7: PostgreSQL, same three methods
```

<div v-click class="pts sm">

- Routes ask for **what they need** (`list`, `get`, `create`), not how it is stored.
- Leave one method out of a store and `npm run typecheck` refuses: *Property 'create' is missing in type … but required in type 'Store'.*
- `await` the store calls. A missing `await` on a write answers the client before the file is written.

</div>

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">06 · Structure</div><h1 class="j-title">Two ways to <span class="j-hl">fold</span> a project</h1></div>

<div class="cols">
<div class="pn good">

#### Layer-based: by job

```text
src/
  routes/        book.routes.ts   auth.routes.ts
  controllers/   book.controller.ts   auth.controller.ts
  services/      book.service.ts   auth.service.ts
  repositories/  book.repository.ts   user.repository.ts
  middleware/    logger.ts   error-handler.ts
```

One folder per **kind of work**. All the HTTP code sits together, all the storage code sits together.

</div>
<div v-click class="pn">

#### Feature-based: by subject

```text
src/
  books/   book.routes.ts   book.controller.ts
           book.service.ts   book.repository.ts
  auth/    auth.routes.ts   auth.controller.ts
           auth.service.ts   user.repository.ts
  shared/  logger.ts   error-handler.ts
```

One folder per **part of the product**. Everything about books sits together.

</div>
</div>

---
layout: jessie
mascot: "thinking|coding|happy"
say: "Same files, different folders.|Each one has a cost.|For a small API, layers are the clearer start."
clicks: 2
---

<div class="s-head"><div class="j-kicker">06 · Structure</div><h1 class="j-title">Layers or features: <span class="j-hl">the trade</span></h1></div>

<div class="tbl sm">

| | Layer-based | Feature-based |
|---|---|---|
| A new feature (say, reviews) | one file in each layer folder | one new folder |
| A change to one feature touches | several folders | one folder |
| What it teaches | what each layer may and may not do | where a feature begins and ends |
| Fits best | small APIs, one team, few features | large apps, many features, several teams |
| How it goes wrong | folders with hundreds of files | features reaching into each other's insides |

</div>

<div v-click class="rule">The layers are the same in both. Only the folders change. Feature folders still have a controller, a service and a repository inside.</div>

<div v-click class="rule">Our Books API uses layers: one resource, one team, and you can see each layer's job. Switching later is moving files, not rewriting them.</div>

---
layout: jessie
mascot: none
clicks: 2
---

<div class="s-head"><div class="j-kicker">06 · Structure</div><h1 class="j-title">One request, <span class="j-hl">four layers</span></h1></div>

```text
GET /api/books/7
  routes        book.routes.ts       GET /:id  ->  controller.get
  controllers   book.controller.ts   read req.params.id, check it, pick the status code
  services      book.service.ts      the rule: a missing book is a 404
  repositories  book.repository.ts   the only code that knows where books live
```

<div v-click class="pts sm">

- Each layer only calls **the one below** it. A controller never runs SQL; a repository never sees `req`.
- The repository **is the `Store`** from the last slides: an interface, with a file version today and a PostgreSQL version in session 7.

</div>

<div v-click class="rule">createApp builds the chain from the bottom up: repository, then service, then controller, then routes. That is why a test can slide a fake repository underneath.</div>

---
layout: jessie
mascot: "thinking|startled|startled|laughing"
say: "Four ways this goes wrong.|json after the routes.|A middleware with no next.|listen inside app.ts."
clicks: 3
---

<div class="s-head"><div class="j-kicker">Watch out</div><h1 class="j-title">The <span class="j-hl">usual</span> failures</h1></div>

<div class="tbl">

| Symptom | Cause | Fix |
|---|---|---|
| `req.body` is `undefined` | `express.json()` registered after the routes | register it before |
| the request hangs, no error | a middleware neither answers nor calls `next()` | call `next()` |
| stale data on the next request | `writeAll`/`create` not awaited | `await` it |
| session 9 tests cannot start | `app.listen()` inside `app.ts` | move it to `server.ts` |
| `Cannot find module` on a type | plain `import` of a type | `import type` |

</div>

---
layout: jessie
mascot: "coding|coding|coding|coding|coding|coding|happy"
say: "Your homework, in two parts!|Convert store.js to TypeScript.|Typed honestly: no any.|Set up your skeleton.|GET list, GET one with a 404, POST.|Push it!|That is what done looks like."
clicks: 6
---

<div class="s-head"><div class="j-kicker">Homework</div><h1 class="j-title">TypeScript, and your <span class="j-hl">skeleton</span></h1></div>

<Checklist
  :items="[
    'Convert store.js and try-store.js to TypeScript',
    'Typed honestly: Item + Store types, no any, no as cast',
    'src/app.ts with createApp({ store }), src/server.ts',
    'GET list, GET one (404 if missing), POST create',
    'Port from process.env.PORT; data survives a restart',
    'npm run typecheck: zero errors. Push it',
  ]"
  title="acceptance"
  terminal="$ npm run typecheck
(no output: no errors)
$ npm run dev
http://localhost:3000
GET /books/99 -> 404
POST /books -> 201"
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
    { myth: '“tsx checks my types.”', truth: 'It only runs the code. npm run typecheck is the check.' },
    { myth: '“any fixes the red line.”', truth: 'It removes the line, not the bug. Use unknown and narrow.' },
    { myth: '“Express does something clever.”', truth: 'Something convenient. app.listen() is still http.' },
    { myth: '“Express 4 code works in 5.”', truth: 'Mostly, but async errors and wildcards changed. Check the tutorial version.' },
    { myth: '“A middleware can just log.”', truth: 'It must answer or call next(), or the request hangs.' },
    { myth: '“req.body is typed.”', truth: 'It is any. A cast is a promise nothing verifies.' },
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
      <h1 class="j-title">You made it! <span class="j-hl">Session 5</span> ✓</h1>
      <ul>
        <li>Push your skeleton and post it in <b>#homework</b> as <code>S5</code></li>
        <li>Stuck? Tag me: <code>@Jessie</code></li>
        <li class="j-green">Next: REST, validation, errors and API safety</li>
      </ul>
    </div>
    <Mascot pose="celebrating" :size="440" />
  </div>
</Finale>
