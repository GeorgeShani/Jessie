# Session 5 script: Express, in TypeScript

**Tuesday 1 December, 20:00 · up to 90 minutes · the deck: `presentations/sessions/05-express-in-typescript`**

**Pinned sentence:** *Express is a thin layer over what you built last session. Nothing magic happened.*

> **The heaviest first half of the series.** TypeScript and Express in one session. Go slowly in the concept part. The live build is short because most of it is deleting code.

---

## How to read this script

| You see | It means |
|---|---|
| *Text in italics* | **Say this out loud**, word for word. Everything else is an instruction to you. |
| **SLIDE 5** | Go to that slide (number in the bottom right). |
| **CLICK** | Press the right arrow once. A code slide may also step through highlighted lines with each click. |
| **VS CODE** | Switch to VS Code and do the thing described. |
| **TYPE** | Type this code. Do not paste it. |
| **RUN** | Run this command in the terminal. |
| **YOU SEE** | What should appear. |
| **ASK** | Ask the room, then count to five in your head. |

**Rules for nerves.** Short sentences, one breath each. You may read everything.

---

## Before the session (15 minutes before)

- [ ] Deck: `cd presentations`, `node scripts/run.mjs dev 5`, press **F**.
- [ ] VS Code: a new folder `session-05`. Terminal ready. Large font. Thunder Client open.
- [ ] Make sure everyone installed the TypeScript tools from the message after session 4 (a quick check: `npx tsx --version`).
- [ ] A finished copy: `docs/demo/s05`. `tsconfig.json` is also in the shared repository.
- [ ] Copy your session 4 `store.js` and `data/books.json` into `session-05` so you can convert it.

## The map of the 90 minutes

| Minutes | What | Slides | VS Code |
|---|---|---|---|
| 0 to 10 | Review: the "most annoying things" lists | 1 to 3 | none |
| 10 to 20 | TypeScript in ten minutes | 4 to 10 | none |
| 20 to 35 | Express, middleware, types, structure | 14 to 25 | none |
| 35 to 41 | Set TypeScript up | 11, 12 | V1 |
| 41 to 46 | Convert the store. **Pause at 45** | 13 | V2 |
| 46 to 51 | Port session 4 to Express, split the files | 22, 23 | V3, V4 |
| 51 to 57 | Middleware, and the failure | 17, 18 | V5, V6 |
| 57 to 65 | Routes wired to the store, a compiler failure | 16, 19, 20, 21, 24 | V7, V8 |
| 65 to 85 | **Classwork** (you stay quiet) | 26 | none |
| 85 to 90 | Wrap-up | 26 to 28 | `git tag` |

If you fall behind: say the Router split and the static files instead of showing them. **Never cut** the compiler failure or forgetting `next()`.

---

# 0 to 10 minutes · Review

## SLIDE 1 · Cover

*Welcome back. This is session five: Express, in TypeScript.*

*The pinned sentence: Express is a thin layer over what you built last session. Nothing magic happened.*

## SLIDE 2 · What we'll do

**CLICK** five times.

**CLICK** *One: TypeScript in five ideas. Tsx runs, tsc checks.*

**CLICK** *Two: Express over http. Routing, Express five, and what changed.*

**CLICK** *Three: middleware. A pipeline, and why order is everything.*

**CLICK** *Four: Express's types. Request, Response, and why req dot body is any.*

**CLICK** *Five: a structure built for testing. Create app with a store, and three files.*

**DO:** *Before we start, I will read out some of your lists of the most annoying things you wrote by hand last session.*

*Read two or three from the homework channel.* Then say:

*Routing. Reading the body. Status codes. Headers. That is exactly today. Express removes most of that list.*

---

# 10 to 20 minutes · TypeScript in ten minutes

## SLIDE 3 · "Does tsx check your types?"

*A question. Does tsx check your types?*

**ASK** Wait.

**CLICK** *Nope.*

**CLICK** *Tsx strips the types and runs the file. Only tsc checks them. Node itself never does.*

## SLIDE 4 · tsx runs it. tsc checks it.

*Two tools, two jobs.*

*Tsx runs your TypeScript. It removes the types and runs the file. It is fast. It checks nothing. A type error still starts the server.*

*Tsc checks. It reads every file, reports every type error, writes no files, and runs nothing. That is the dash dash no emit flag.*

**CLICK** *Two different jobs. Run npm run typecheck as a habit, before you push.*

## SLIDE 5 · Idea 1: annotations and inference

*Idea one. Annotations and inference.*

**CLICK** *Port colon number is an annotation. I tell TypeScript the type. Name equals Jessie is inference. TypeScript works out it is a string.*

**CLICK** *A function with typed parameters and a typed result. Add two and three is five.*

**CLICK** *But add the string two and three is an error. A string is not assignable to a number.*

**CLICK** *Annotate function parameters and the edges of your code. Where the compiler can infer, leave it out.*

## SLIDE 6 · Idea 2: interface, a contract

*Idea two. An interface is a contract.*

**CLICK** *A Book has an id, a title, an author.*

**CLICK** *A Store has three methods: list, get, and create.*

**CLICK** *An interface names a shape. Store is also a promise: anything that does not offer these three methods is rejected, at compile time.*

## SLIDE 7 · Idea 3: unions and narrowing

*Idea three. Unions and narrowing.*

**CLICK** *A book or undefined. Inside the function, book dot title would be an error: it might be undefined.*

**CLICK** *So I check. If the book is undefined, return not found. After that check, TypeScript knows it is a Book.*

**CLICK** *And a string or a number. If type of value is string, use string methods. Otherwise it has narrowed to a number.*

**CLICK** *A pipe B means one of them. A check tells the compiler which one it is now.*

## SLIDE 8 · Idea 4: unknown, not any

*Idea four. Unknown, not any.*

*Any switches the checker off. You can do anything with it. A typo like titel gives no error. The bug moves to runtime.*

*Unknown says: I do not know yet. The compiler forces you to check before you use it.*

**CLICK** *JSON dot parse and req dot body are exactly where this matters. Session six closes the gap with a schema.*

## SLIDE 9 · Idea 5: generics, read only

*Idea five. Generics. We only read them.*

**CLICK** *Promise of Book array. A promise that resolves to a list of books.*

**CLICK** *Maybe of T. A type that takes another type.*

**CLICK** *Set of number. Map of string and Book. The angle brackets are the type inside.*

*Nobody writes generics today. Everybody reads them.*

## SLIDE 10 · What it earns, and what it can't

*Why TypeScript on a back end?*

*Routes and storage meet at a boundary. Change one side, and the other breaks quietly. The compiler checks that boundary for free.*

**CLICK** *And what it cannot do. It does not replace tests. It cannot see what a client sends. Req dot body is whatever the network delivered.*

---

# 20 to 35 minutes · Express and structure

## SLIDE 14 · A thin layer over http

*Now Express.*

*On the left, session four, by hand: parse the URL, match the route, send errors, read chunks, parse JSON.*

*On the right, Express. App dot get books, and res dot json of await store dot list.*

**CLICK** *App dot listen returns the same http server you built last session. Nothing magic happened.*

## SLIDE 15 · Which Express? Version 5

*Which Express? Version five.*

*Npm install express now installs Express five. Many old tutorials show Express four.*

*One: async errors. In five, a rejected promise, or an error thrown in an async handler, reaches the error middleware by itself. Tutorials for four teach a wrapper function. You do not need it.*

*Two: wildcards need a name. Slash star splat, not just a star.*

*Three: req dot body is undefined until a body parser runs. In four it was an empty object.*

**CLICK** *If a tutorial's code behaves differently from what is on screen, check which version it was written for.*

## SLIDE 16 · Verbs, paths, parameters

**CLICK** *Three routes. First: app dot get health.*

**CLICK** *Second: app dot get books slash colon id. A route parameter. It is always a string, so I convert it and check.*

**CLICK** *Third: app dot get books. The query string. It can be a string, or something else, so I check its type.*

**CLICK** *Get, post, patch, delete: one method each. A wrong method on a known path is answered for you. Express dot Router splits routes across files. Today, optional.*

## SLIDE 17 · A pipeline, and order

*Middleware. A pipeline, and order.*

**CLICK** *In the right order: logger, then express dot json, then the route. Each does its job, then calls next. The route answers last.*

**CLICK** *Now, express dot json registered after the routes. The route runs first. Req dot body is undefined.*

**CLICK** *And a middleware that forgets next. The request stops there. Nobody answers. The client waits until it gives up. TypeScript cannot see this.*

## SLIDE 18 · Write one: (req, res, next)

**CLICK** *This is a middleware. Three arguments. It logs, then calls next.*

**CLICK** *The order matters: logger first, then the body parser, then the routes, then the error handler last. That is session six.*

*A middleware either responds, or calls next. Never neither. It runs for every request that reaches it, in the order you registered it.*

## SLIDE 19 · express.json() replaces twenty lines

*Session four, we wrote chunks, joined, parsed, and handled bad JSON. Session five: app dot use express dot json. And now there is req dot body.*

**CLICK** *It limits the body to one hundred kilobytes by default. A security decision someone already made for you. A bad JSON body becomes a four hundred before your route runs.*

*And if you register it after the routes, req dot body is undefined. The most common Express beginner bug. Watch for it.*

## SLIDE 20 · Three facts, three places

*Express's types. Three facts.*

**CLICK** *Req dot params dot id is a string. Convert it, and check for NaN.*

**CLICK** *Req dot query dot limit is a string, or an array, or an object, or undefined. A client can send limit equals one and limit equals two.*

**CLICK** *Req dot body is any. No type system can know what a client sent. Session six turns it into a checked type.*

**CLICK** *Writing const limit colon number equals req dot query dot limit is a compile error. Read the long message aloud. Last session's limit equals abc bug now has a type.*

## SLIDE 21 · Import the types, honestly

*Import types honestly.*

*Use import type for anything that is only a type. If you forget, TypeScript says: Book is a type, and must be imported using a type-only import.*

*The wrong ways: any, which protects nothing. And as Book, which removes the red line, not the bug.*

**CLICK** *Any and as silence the compiler. They do not fix anything. Session six replaces the as Book with real validation.*

## SLIDE 22 · Three files, one idea

*The structure. Three files.*

*Store dot ts: the Book and Store types, and the only code that touches data. It knows nothing about HTTP.*

*App dot ts: create app with a store. It builds and returns the Express app. It does not call listen.*

*Server dot ts: creates the real store, calls create app, calls listen. No routes.*

**CLICK** *Because app dot ts never listens, session nine can test the whole app without opening a port. Because the store is passed in, session seven can swap files for PostgreSQL without touching a route.*

## SLIDE 23 · createApp({ store })

**CLICK** *In app dot ts: create app takes a store, builds an Express app, adds the logger and express dot json, adds routes that call the store, and returns it.*

**CLICK** *In server dot ts: build the data path from the file's own folder, create the store, create the app, and listen on a port from the environment.*

*Port comes from the environment, with a default for your laptop. One line now, and it matters on any host.*

## SLIDE 24 · The Store contract

**CLICK** *The Store interface. List, get, create.*

**CLICK** *Today it is a JSON file. Session seven is PostgreSQL. Same three methods.*

*Routes ask for what they need, not how it is stored. Leave one method out and typecheck refuses. And await the store calls: a missing await on a write answers the client before the file is written.*

## SLIDE 25 · The usual failures

*Five usual failures, with the fix for each. Look at them later. Remember two: express dot json after the routes, and listen inside app dot ts.*

---

# 35 to 41 minutes · Set TypeScript up

## SLIDE 11 · Set it up once

**VS CODE** Open the empty `session-05` folder.

**RUN**

```
npm init -y
npm pkg set type=module
npm install express
npm install -D typescript tsx @types/node @types/express
```

*Types are for you, not for the host, so they go in with dash D.*

*Npm eleven may print install scripts warnings. They are not errors.*

**VS CODE** Add the scripts to `package.json`.

**TYPE**

```json
"scripts": {
  "dev": "tsx watch --env-file=.env src/server.ts",
  "start": "tsx src/server.ts",
  "typecheck": "tsc --noEmit"
}
```

## SLIDE 12 · tsconfig: five lines that matter

**VS CODE** Create `tsconfig.json`.

**TYPE**

```json
{
  "compilerOptions": {
    "target": "es2022",
    "module": "esnext",
    "moduleResolution": "bundler",
    "strict": true,
    "noEmit": true,
    "skipLibCheck": true,
    "erasableSyntaxOnly": true,
    "verbatimModuleSyntax": true,
    "types": ["node"]
  },
  "include": ["src"]
}
```

*Five lines matter.*

*Strict: the full set of safety checks. Leave it on. No emit: tsc only checks. Module resolution bundler: imports need no dot js extension. Erasable syntax only and verbatim module syntax: they keep the code to what Node can run by simply deleting the types.*

---

# 41 to 46 minutes · Convert the store

## SLIDE 13 · The compiler, live

**VS CODE** Create a folder `src`. Move `store.js` into it and rename it `store.ts`. Replace its content.

**TYPE** `src/store.ts`

```ts
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

export interface Book {
  id: number;
  title: string;
  author: string;
}

export interface NewBook {
  title: string;
  author: string;
}

// What the routes need from storage. A file today, PostgreSQL in session 7.
export interface Store {
  list(): Promise<Book[]>;
  get(id: number): Promise<Book | undefined>;
  create(input: NewBook): Promise<Book>;
}

export function createStore(filePath: string): Store {
  async function readAll(): Promise<Book[]> {
    try {
      return JSON.parse(await readFile(filePath, "utf-8"));
    } catch (err) {
      if (err instanceof Error && "code" in err && err.code === "ENOENT") return [];
      if (err instanceof SyntaxError) throw new Error(`${filePath} does not contain valid JSON`);
      throw err;
    }
  }

  async function writeAll(books: Book[]): Promise<void> {
    await mkdir(path.dirname(filePath), { recursive: true });
    await writeFile(filePath, JSON.stringify(books, null, 2));
  }

  return {
    list: readAll,
    async get(id) {
      return (await readAll()).find((book) => book.id === id);
    },
    async create(input) {
      const books = await readAll();
      const book: Book = { id: Math.max(0, ...books.map((b) => b.id)) + 1, ...input };
      books.push(book);
      await writeAll(books);
      return book;
    },
  };
}
```

*Same store as session three, but now with types. Book. NewBook. And the Store interface, with three methods.*

**RUN**

```
npm run typecheck
```

**YOU SEE** no output. No output means no errors.

*Now the scripted failure.*

**VS CODE** Create `src/oops.ts`.

**TYPE**

```ts
import { createStore } from "./store";
await createStore("x.json").create(42);
```

**RUN**

```
npm run typecheck
```

**YOU SEE** `Argument of type 'number' is not assignable to parameter of type 'NewBook'.`

**CLICK** *Read it aloud with me. Argument of type number is not assignable to parameter of type NewBook. The compiler found it before I ran anything.*

**RUN**

```
npx tsx src/oops.ts
```

**CLICK** *But tsx runs the broken line anyway. It even writes an x dot json. Only tsc checks.*

**DO:** Delete `src/oops.ts` and `x.json`.

**PAUSE at 45 minutes.** *Two minutes. Questions in the text channel.*

---

# 46 to 51 minutes · Port session 4 to Express

## SLIDE 22 · Three files (go back)

**VS CODE** Create `src/app.ts`.

**TYPE**

```ts
import express from "express";
import type { Store } from "./store";

export function createApp({ store }: { store: Store }) {
  const app = express();
  app.use(express.json());

  app.get("/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  return app;
}
```

*Look how short this is. About eighty percent of the manual code is gone.*

*Notice import type. If I forget, TypeScript says: Store is a type and must be imported using a type-only import.*

## SLIDE 23 · createApp({ store })

**VS CODE** Create `src/server.ts`.

**TYPE**

```ts
import path from "node:path";
import { createApp } from "./app";
import { createStore } from "./store";

const store = createStore(path.join(import.meta.dirname, "..", "data", "books.json"));
const app = createApp({ store });

const port = Number(process.env.PORT ?? 3000);
app.listen(port, () => console.log(`http://localhost:${port}`));
```

*App dot ts never calls listen, so session nine can test it without a port.*

*This is the skeleton. Everyone builds their own version of it.*

**RUN**

```
npm run dev
```

**YOU SEE** `http://localhost:3000`

**DO:** Open `http://localhost:3000/health` in Thunder Client.

**YOU SEE** `{ "status": "ok" }`

---

# 51 to 57 minutes · Middleware, and the failure

## SLIDE 18 · Write one: (req, res, next)

**VS CODE** In `src/app.ts`, add the import and the function above `createApp`.

**TYPE**

```ts
import type { NextFunction, Request, Response } from "express";

function logger(req: Request, _res: Response, next: NextFunction) {
  console.log(`${req.method} ${req.url}`);
  next();
}
```

**TYPE** (first line inside `createApp`, before `app.use(express.json())`)

```ts
  app.use(logger);
```

**DO:** Open `/health` again. Watch the terminal log `GET /health`.

*Now watch what order does.*

**DO:** Move `app.use(logger);` **below** the routes. Open `/health`. The log stops.

*It stopped logging. The request was answered before it reached the logger. Order.*

**DO:** Move it back to the top.

*Now the scripted failure.*

**DO:** Delete `next();` from `logger`, save, and open `/health`.

**YOU SEE** the request hangs until the client gives up. No answer, no error anywhere.

*The request hangs. No answer. No error. TypeScript cannot see this one.*

**DO:** Put `next();` back.

---

# 57 to 65 minutes · Routes, a parameter, a compiler failure

## SLIDE 16 · Verbs, paths, parameters

**VS CODE** Replace the routes after `express.json()` with:

**TYPE**

```ts
  app.get("/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  app.get("/books", async (req, res) => {
    const books = await store.list();
    const limit = typeof req.query.limit === "string" ? Number(req.query.limit) : books.length;
    res.json(books.slice(0, limit));
  });

  app.get("/books/:id", async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      res.status(400).json({ error: "id must be a whole number" });
      return;
    }
    const book = await store.get(id);
    if (!book) {
      res.status(404).json({ error: "book not found" });
      return;
    }
    res.json(book);
  });

  app.post("/books", async (req, res) => {
    const book = await store.create({ title: req.body.title, author: req.body.author });
    res.status(201).json(book);
  });
```

*Req dot params dot id is a string. That is why Number, and the check.*

*Req dot body is any. Nothing checks that title exists. Session six closes that.*

**DO:** In Thunder Client:

```
GET  http://localhost:3000/books          -> the books
GET  http://localhost:3000/books?limit=1  -> one book
GET  http://localhost:3000/books/99       -> 404
GET  http://localhost:3000/books/abc      -> 400
POST http://localhost:3000/books  { "title": "Hyperion", "author": "Dan Simmons" } -> 201
```

**DO:** Stop the server (Control and C), start again (`npm run dev`), list again.

**YOU SEE** the data survived the restart.

*Route, then store. Session seven replaces only the store.*

## SLIDE 20 · A compiler failure

**VS CODE** In the `GET /books` handler, temporarily write:

**TYPE**

```ts
    const limit: number = req.query.limit;
```

**DO:** Hover the red line. Then:

**RUN**

```
npm run typecheck
```

**YOU SEE** `Type 'string | (string | ParsedQs)[] | ParsedQs | undefined' is not assignable to type 'number'.`

*Read the long union aloud. A client can send limit equals one and limit equals two, so it is not a string.*

*The compiler has just found the bug that session four's limit equals abc exposed.*

**DO:** Restore the line that uses `typeof`.

*If time is short, say the Router split and static files instead of showing them.*

---

# 65 to 85 minutes · Classwork

## SLIDE 26 · Homework (the checklist)

*Twenty minutes. Start your own skeleton now, before you leave.*

*On top of the converted store: create src slash app dot ts with create app, and src slash server dot ts. Register express dot json, and add one get health route. Done when health returns the object with status two hundred, express dot json is registered above it, and npm run typecheck reports no errors.*

*Then add get items, reading from your store. Done when it returns the stored array, and the server restarts without losing data.*

*Finishing this live means the homework starts from a working file, not a blank one.*

**DO:** Go quiet. Watch the text channel.

---

# 85 to 90 minutes · Wrap-up

## SLIDE 26 · Homework

*Your homework. About an hour and a quarter. Two parts.*

**CLICK** *First, convert your own store dot js and try store dot js to TypeScript. About twenty-five minutes.*

**CLICK** *Typed honestly. An Item type and a Store interface for your subject. No any. No as cast to make an error go away.*

**CLICK** *Then your skeleton: app dot ts with create app, server dot ts.*

**CLICK** *Get list, get one with a 404, and post create.*

**CLICK** *The port from process dot env dot PORT. And data survives a restart.*

**CLICK** *Npm run typecheck with zero errors. Push it.*

*Remember: university courses come first. The homework is extra. If you are short on time, send me a message and we will make it smaller.*

## SLIDE 27 · Six myths, busted (skip if short)

**CLICK** six times.

*Tsx checks my types: no. Any fixes the red line: it removes the line, not the bug. Express does something clever: something convenient. Express four code works in five: mostly, but check. A middleware can just log: it must answer or call next. Req dot body is typed: it is any.*

## SLIDE 28 · Checkpoint

*You made it. Session five is done.*

*Push your skeleton and post it in the homework channel as S5.*

*Next session: REST, validation, errors, and API safety. Thank you.*

---

# After the session

**RUN**

```
git tag session-05
git push --tags
```

- [ ] Post the recording and the homework spec.

## If it goes wrong

| Problem | What to do |
|---|---|
| `tsx` is not found | `npm install -D tsx`. Or use `npx tsx`. |
| `typecheck` complains about `.js` imports | Remove the extension from the import. |
| A red line you cannot explain | *"Let us read it together. The last line of the message usually says what it wanted."* |
| You blank | *"Let me read the next point from my notes."* |
