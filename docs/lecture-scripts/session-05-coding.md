# Session 5 coding session: Express, in TypeScript

**Part 2 of session 5. You do this after the presentation ([session-05-presentation.md](session-05-presentation.md)).**

**Pinned sentence:** *Express is a pipeline of functions. Each one can answer, or pass the request on.*

---

## What this part is

From today until session 9 you build **one real project in front of the room: a Books API**. Every session adds a piece to the same code. Today you start it from your own template ([github.com/GeorgeShani/express-ts-template](https://github.com/GeorgeShani/express-ts-template)) and give it its shape: **four layers**, the ones from slides 25 to 27.

The point is not the books. The point is the **backend ideas** behind each file: a contract between layers, persistence, status codes, middleware order, and a compiler that checks the borders. Every step starts with a **CONCEPT** block: say it before you type, so the code has a reason.

**The rule of this part: never type in silence.** Code is typed in small **chunks**. The italic text under each chunk is what to say **while your fingers are typing**.

| You see | It means |
|---|---|
| **GOAL** | The one thing this step adds. Say it first. |
| **CONCEPT** | The backend idea behind the step. Say it before you type. |
| **TYPE chunk N** | Code to type, one small piece at a time. Type it, do not paste it. |
| **SAY WHILE TYPING** | Italic words for that chunk. Say them as the code appears. |
| **RUN** | A command to run in the VS Code terminal. |
| **SEND** | A request to send from Thunder Client. |
| **YOU SEE** | What should appear. |
| **EXPLAIN THE RESULT** | What to say after the output appears. |
| **BREAK IT** | A mistake made on purpose, to show what happens. Undo it after. |
| **ASK THE ROOM** | A question that makes students predict before you run. |
| **IF A STUDENT ASKS** | A ready answer. |

**Time.** About 60 minutes. Steps 1 to 8 are the core. The **BREAK IT** blocks are the first thing to drop when you are behind.

**The finished project** is in `docs/lecture-scripts/labs/session-05/books-api`. Every code block below is copied from those files. If you get lost, open the same file there.

## Before the coding session

- [ ] Node 24 or newer: `node -v`.
- [ ] VS Code with the **Thunder Client** extension. Font size large enough for the back row.
- [ ] An empty folder for the project, for example `Desktop\workshop`. Open its terminal in VS Code.
- [ ] Two terminal tabs in VS Code: one for `npm run dev`, one for other commands.
- [ ] Notifications off. No other project open.

## The build

| # | Step | Backend idea | Core |
|---|---|---|---|
| 1 | Start from the template | what a project skeleton gives you, and why `app.ts` does not listen | yes |
| 2 | The repository contract | an interface is an agreement between layers | yes |
| 3 | The file repository | persistence, and the compiler at the border | yes |
| 4 | The service | where the rules of the application will live | yes |
| 5 | The controller | HTTP in, HTTP out, and status codes | yes |
| 6 | The routes | URLs as resources, and the Router | yes |
| 7 | The logger, and wiring it together | middleware order, and passing dependencies in | yes |
| 8 | Try it, and keep the tests green | data that survives a restart, and `npm run check` | yes |

---

## Step 1 · Start from the template

**GOAL:** *We start a real project, the same way you will start yours: from a template that already runs.*

**CONCEPT**

*A backend project is more than one file. It needs a way to run while you develop, a way to check types, a way to test, and a way to build for production. Setting that up by hand takes an hour and is easy to get wrong, so I keep it in a template. Today we start from it, and we spend a few minutes reading what it gives us, because you will use the same thing for your own project.*

**RUN**

```bash
cd Nodejs-Workshop-Sessions
git clone --depth 1 https://github.com/GeorgeShani/express-ts-template books-api
cd books-api
Remove-Item -Recurse -Force .git
npm install
copy .env.example .env
code .
```

*I go into the repository that holds our code from sessions one to four, and I clone the template into a new folder there, called books API. Then I delete the template's Git history: this is a new project, not a copy of mine. And I do not run git init. The folder already sits inside a repository, so from now on its history is part of that one. A repository inside a repository is a trap: the outer one stops seeing the inner one's files. For your own project, which lives in its own repository, you would run git init at this point.*

*Npm install downloads the dependencies listed in package dot json. And I copy the example environment file to a real one. The example is committed, the real one never is.*

**VS CODE** Open `package.json` and point at the scripts.

**SAY**

*Look at the scripts, because they are how you will work every day. Dev runs the server with tsx in watch mode: every time I save, it restarts. Notice the env file flag: it loads our dot env file, so the port and later the database address come from there. Typecheck runs the compiler and checks every file, without running anything. Test runs Vitest. Build compiles to plain JavaScript in a dist folder, and start runs that build, which is how a server runs in production. And check runs typecheck, tests and build together. That is the one command to run before every push.*

*Look also at the versions: they have no little hat in front. Every version is pinned exactly, so the project installs the same way on my laptop, on yours, and on a server next year.*

**VS CODE** Open `tsconfig.json`.

**SAY**

*Three lines in the compiler settings matter today. Strict is on: no silent any, and undefined is taken seriously. No unchecked indexed access: when you read the first item of an array, the compiler reminds you it might not exist. And module node next: Node's own rules for modules. One consequence you will see all day: in imports between our own files, we write dot j s at the end, even though the file is dot t s. That is the name the file will have after the build.*

**VS CODE** Open `src/app.ts`, then `src/index.ts`.

**SAY**

*The template already has the most important structural idea of today. App dot t s builds the Express app and exports it. It never calls listen. Index dot t s imports the app and calls listen. Why split such a small thing in two? Because a test wants the app without a running server and without a port. You will see that pay off in session nine.*

**RUN**

```bash
npm run dev
```

**SEND** `GET http://localhost:3000/api/health`

**YOU SEE**

```
Server running at http://localhost:3000
```

```json
{ "status": "ok", "message": "API is running" }
```

**EXPLAIN THE RESULT**

*A health route is the first thing every API should have. It does no work, so when it answers, you know the process is alive and listening. Hosting platforms call exactly this kind of route to decide if your server is up.*

**RUN** (second terminal)

```bash
npm run check
```

**YOU SEE** the typecheck passing silently, `Tests  3 passed (3)`, and the build finishing.

*And the template's own tests pass. We start green, and we will keep it green.*

---

## Step 2 · The repository contract

**GOAL:** *Write down what a book is, and what the storage must be able to do.*

**CONCEPT**

*Before any HTTP, we decide the shape of the data and the contract of the storage. This is the bottom layer, the repository. The rest of the program will talk to this contract, never to a file or a database directly. Today the books live in a JSON file. In session seven they move to PostgreSQL. If everything above talks only to the contract, that move changes one file.*

**VS CODE** Create `src/repositories/book.repository.ts`.


**TYPE chunk 1**

```ts
// The shape of one book, as the API returns it.
export interface Book {
  id: number;
  title: string;
  author: string;
}

// What a client sends to create a book: everything except the id.
export interface NewBook {
  title: string;
  author: string;
}
```

**SAY WHILE TYPING**

*Two shapes, and the difference matters. A book, as the API returns it, has an id. What a client sends to create one has no id, because the client does not choose ids: the server does. If clients chose ids, two of them could choose the same one. So: one interface for what we give back, one for what we accept.*

**TYPE chunk 2**

```ts
// The repository layer: the only part of the program that knows where books
// are kept. Services talk to this interface, never to a file or a database.
export interface BookRepository {
  list(): Promise<Book[]>;
  get(id: number): Promise<Book | undefined>;
  create(input: NewBook): Promise<Book>;
}
```

**SAY WHILE TYPING**

*Now the contract. Three methods: list all, get one by id, create one. Every method returns a promise, because storage is slow: a file, a database, a network. Get returns a book or undefined, so whoever calls it is forced by the compiler to handle the missing case. And create takes a new book and promises back a full book, with its id.*

**ASK THE ROOM** *Why does `get` say `Book | undefined` instead of just `Book`?* (Because asking for book 99 is normal. The type makes the caller deal with it.)

---

## Step 3 · The file repository

**GOAL:** *The first real implementation of the contract: books kept in a JSON file.*

**CONCEPT**

*Persistence means the data survives when the process stops. A variable in memory dies with the server; a file on disk does not. This is the same read-all, write-all store from session three, now promising to satisfy our contract. And because we wrote colon book repository on the function, the compiler will check that promise.*

**VS CODE** Create `src/repositories/book.file-repository.ts`.


**TYPE chunk 1**

```ts
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type { Book, BookRepository } from "./book.repository.js";

// Keeps the books in one JSON file (session 3).
export function createFileBookRepository(file: string): BookRepository {
```

**SAY WHILE TYPING**

*The file system functions, the promise versions. Path, to build folder names. And the types: notice import type. These are only types, they disappear when the code runs, and saying so is clearer for the reader and the tools. The function takes a file path and returns a book repository. That return type is the promise to the rest of the program.*

**TYPE chunk 2**

```ts
  async function readAll(): Promise<Book[]> {
    try {
      return JSON.parse(await readFile(file, "utf8"));
    } catch (err) {
      if (err instanceof Error && "code" in err && err.code === "ENOENT") {
        return []; // no file yet: no books yet
      }
      throw err;
    }
  }

  async function writeAll(books: Book[]): Promise<void> {
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, JSON.stringify(books, null, 2));
  }
```

**SAY WHILE TYPING**

*Two private helpers. Read all reads the file and parses it. If the file does not exist yet, that is not an error: it just means no books yet, so we return an empty list. The code for "file not found" is E N O E N T. Any other error, like a broken file, we throw, because hiding it would be worse.*

*Write all makes sure the folder exists, then writes the whole list back, indented so a human can read it. Notice: these two helpers are not returned. Nobody outside this file can call them. Only the three methods of the contract are public.*

**TYPE chunk 3**

```ts
  return {
    async list() {
      return readAll();
    },

    async get(id) {
      const books = await readAll();
      return books.find((book) => book.id === id);
    },

    async create(input) {
      const books = await readAll();
      const id = Math.max(0, ...books.map((book) => book.id)) + 1;
      const book = { id, ...input };
      books.push(book);
      await writeAll(books);
      return book;
    },
  };
}
```

**SAY WHILE TYPING**

*The three methods. List reads everything. Get reads everything and finds the one with that id; find returns undefined if there is none, which matches the contract. Create reads everything, computes the next id as the biggest id plus one, builds the book with the dot dot dot spread, adds it, writes the file, and returns the new book. Notice that I did not write any types on id or input: the compiler takes them from the contract.*

**BREAK IT** · *tsx runs it, tsc checks it.* Create `src/oops.ts`:

```ts
import { createFileBookRepository } from "./repositories/book.file-repository.js";

const books = createFileBookRepository("oops.json");
await books.create(42);
const book = await books.get(1);
console.log(book.title);
```

*Two bugs. I pass the number forty-two where a book is expected. And I read the title of something that may be undefined.*

**RUN**

```bash
npx tsx src/oops.ts
```

**YOU SEE**

```
undefined
```

*Tsx ran it without a word. It even wrote a broken book into oops dot json: an object with an id and nothing else. The types were simply removed and the code ran.*

**RUN**

```bash
npm run typecheck
```

**YOU SEE**

```
src/oops.ts(4,20): error TS2345: Argument of type 'number' is not assignable to parameter of type 'NewBook'.
src/oops.ts(6,13): error TS18048: 'book' is possibly 'undefined'.
```

**EXPLAIN THE RESULT**

*The compiler found both, with the line and the column, before anything ran. That is the job split: tsx runs, tsc checks. On a backend, these bugs would have been a corrupted file and a crash on the first request. Delete oops dot t s and oops dot json.*

**IF A STUDENT ASKS** *"What happens if I forget the `.js` in an import?"* *Try it: npm run typecheck says "Cannot find module './book.repository'". Under Node's module rules the compiler looks for the file by its final name, which ends in dot j s.*

---

## Step 4 · The service

**GOAL:** *A middle layer that holds what the application does with books, with no HTTP in it.*

**CONCEPT**

*Today this layer looks useless: every method just passes the call down. That is honest, and it will not last. Next session the service decides that a missing book is an error. In session eight it decides that you only see your own books. Those are rules of the application, and they should not live in the HTTP code, because they are true whether the request came from a browser, a test, or a script. The service is where they will go.*

**VS CODE** Create `src/services/book.service.ts`.


**TYPE chunk 1**

```ts
import type {
  BookRepository,
  NewBook,
} from "../repositories/book.repository.js";

// The service layer: what the application does with books, with no HTTP in it.
// Today it only passes calls through. The rules arrive in the next sessions.
export function createBookService(books: BookRepository) {
```

**SAY WHILE TYPING**

*The service imports only types from the layer below: the repository contract and the new book shape. Not the file repository. The service does not know there is a file. The function takes any book repository, and that is the whole trick: whoever builds the service decides which repository it gets.*

**TYPE chunk 2**

```ts
  return {
    list() {
      return books.list();
    },

    get(id: number) {
      return books.get(id);
    },

    create(input: NewBook) {
      return books.create(input);
    },
  };
}

export type BookService = ReturnType<typeof createBookService>;
```

**SAY WHILE TYPING**

*Three methods, each one call down. The last line is new. Instead of writing an interface for the service by hand, I ask TypeScript: whatever create book service returns, call that type book service. The controller will use this name.*

---

## Step 5 · The controller

**GOAL:** *The only layer that speaks HTTP: it reads the request, calls the service, and chooses the status code.*

**CONCEPT**

*A status code is part of your API's contract, as important as the body. Two hundred: here it is. Two hundred and one: I created something, and here is where it lives. Four hundred: your request is wrong. Four hundred and four: that thing does not exist. A client program decides what to do from that number alone, before it reads a word. The controller is the one place that decides it.*

**VS CODE** Create `src/controllers/book.controller.ts`.


**TYPE chunk 1**

```ts
import type { Request, Response } from "express";
import type { BookService } from "../services/book.service.js";

// The controller layer: turns HTTP into function calls and back.
// It reads req, calls the service, and chooses the status code.
export function createBookController(service: BookService) {
  return {
```

**SAY WHILE TYPING**

*The request and response types from Express, as types only. The controller gets a service, never a repository: it calls one layer down, never two.*

**TYPE chunk 2**

```ts
    // GET /api/books and GET /api/books?limit=2
    async list(req: Request, res: Response) {
      const books = await service.list();
      if (typeof req.query.limit !== "string") {
        res.json(books);
        return;
      }
      const limit = Number(req.query.limit);
      if (!Number.isInteger(limit) || limit < 1) {
        res
          .status(400)
          .json({ error: "limit must be a positive whole number" });
        return;
      }
      res.json(books.slice(0, limit));
    },
```

**SAY WHILE TYPING**

*List. I get all the books from the service. Then the query string. Look at the check: type of req dot query dot limit is not string. Why not just read it? Because a client can send limit twice, and then it is a list, not a string. If there is no single limit, I return everything.*

*If there is one, I convert it to a number and check it is a whole number above zero. Number of the word zero is NaN, not a number, and the check catches it. Four hundred, with a message that tells the client how to fix it. Notice the bare return after each response: answering does not stop the function, return does.*

**BREAK IT** · Replace line 11 with `if (false) {` and line 15 with `const limit: number = req.query.limit;`, then run `npm run typecheck`.

**YOU SEE**

```
src/controllers/book.controller.ts(15,13): error TS2322: Type 'string | (string | ParsedQs)[] | ParsedQs | undefined' is not assignable to type 'number'.
  Type 'undefined' is not assignable to type 'number'.
```

*Read that type aloud with me: a string, or a list, or a parsed object, or undefined. That is everything a query value can be. The compiler will not let me pretend it is a number. Undo both changes.*

**TYPE chunk 3**

```ts
    // GET /api/books/7
    async get(req: Request, res: Response) {
      const id = Number(req.params.id);
      if (!Number.isInteger(id)) {
        res.status(400).json({ error: "id must be a whole number" });
        return;
      }
      const book = await service.get(id);
      if (!book) {
        res.status(404).json({ error: "book not found" });
        return;
      }
      res.json(book);
    },
```

**SAY WHILE TYPING**

*Get one. The id in the URL is always text: slash books slash seven gives the string seven. I convert it and check it. A word like abc is a bad request, four hundred, not a missing book. Then I ask the service. Undefined means it does not exist: four hundred and four. Otherwise the book, with the default two hundred.*

**TYPE chunk 4**

```ts
    // POST /api/books with a JSON body
    async create(req: Request, res: Response) {
      const { title, author } = req.body ?? {};
      if (typeof title !== "string" || typeof author !== "string") {
        res.status(400).json({ error: "title and author are required" });
        return;
      }
      const book = await service.create({ title, author });
      res.status(201).location(`/api/books/${book.id}`).json(book);
    },
  };
}

export type BookController = ReturnType<typeof createBookController>;
```

**SAY WHILE TYPING**

*Create. Req dot body is the parsed JSON, and its type is any, because no type system can know what a stranger sent. So I check by hand that title and author are strings. If not, four hundred. If yes, I build a clean object with only those two fields: anything else the client sent is dropped here. The answer is two hundred and one, created, with a Location header saying where the new book lives. This hand-written check is the weak spot of today; next session a schema replaces it.*

---

## Step 6 · The routes

**GOAL:** *Connect methods and URLs to controller functions.*

**CONCEPT**

*In REST, a URL names a thing, a resource, and the method says what to do with it. Slash books is the collection: GET reads it, POST adds to it. Slash books slash seven is one item. The routes file is just this table, written in code. No logic, no decisions.*

**VS CODE** Create `src/routes/book.routes.ts`.


**TYPE chunk 1**

```ts
import { Router } from "express";
import type { BookController } from "../controllers/book.controller.js";

// The routes layer: which method and URL go to which controller function.
// Mounted at /api/books, so "/" here means /api/books.
export function bookRoutes(controller: BookController): Router {
  const router = Router();
  router.get("/", controller.list);
  router.get("/:id", controller.get);
  router.post("/", controller.create);
  return router;
}
```

**SAY WHILE TYPING**

*A Router is a small Express app with its own routes, which we mount later at slash api slash books. So inside it, slash means the collection, and slash colon id means one book. The colon makes id a parameter: whatever is in that place of the URL lands in req dot params dot id. Each line connects one method and one path to one controller function. Read it as a table of contents of the API.*

---

## Step 7 · The logger, and wiring it together

**GOAL:** *Our own middleware, and one function that assembles the layers.*

**CONCEPT**

*A middleware is a function that every request passes through on its way to a route. It can answer, or call next to pass the request on. The order of app dot use is the order of the pipeline. And assembling the layers in one place, by handing each one the layer below, has a name: dependency injection. It sounds big. It means: a piece does not create what it needs, it receives it.*

**VS CODE** Create `src/middleware/logger.ts`.


**TYPE chunk 1**

```ts
import type { NextFunction, Request, Response } from "express";

// Logs every request once its response has been sent.
export function logger(req: Request, res: Response, next: NextFunction) {
  const start = performance.now();
  res.on("finish", () => {
    const ms = (performance.now() - start).toFixed(1);
    console.log(
      `${req.method} ${req.originalUrl} -> ${res.statusCode} (${ms} ms)`,
    );
  });
  next();
}
```

**SAY WHILE TYPING**

*Three parameters: the request, the response, and next. I note the time. Then I do not log right away: I ask the response to tell me when it is finished. Only then do I know the status code and how long it took. Then I call next. If I forgot next, the request would stop here forever.*

**VS CODE** Replace `src/app.ts` with:


**TYPE chunk 2**

```ts
import express from "express";
import { createBookController } from "./controllers/book.controller.js";
import { logger } from "./middleware/logger.js";
import type { BookRepository } from "./repositories/book.repository.js";
import { bookRoutes } from "./routes/book.routes.js";
import { createBookService } from "./services/book.service.js";

// Wires the layers: repository -> service -> controller -> routes.
// It never calls listen, so tests can use it without opening a port.
export function createApp({ books }: { books: BookRepository }) {
```

**SAY WHILE TYPING**

*Create app takes the bottom layer, a book repository. Not a file path, not a database: a repository. Whoever calls create app decides where data lives.*

**TYPE chunk 3**

```ts
  const app = express();

  app.use(logger);
  app.use(express.json());

  app.get("/api/health", (_req, res) => {
    res.status(200).json({ status: "ok", message: "API is running" });
  });
```

**SAY WHILE TYPING**

*The pipeline, in order. The logger first, so it sees every request. Then express dot json, which reads the body and fills req dot body; it must come before any route that reads a body. Then the health route from the template.*

**TYPE chunk 4**

```ts

  const bookController = createBookController(createBookService(books));
  app.use("/api/books", bookRoutes(bookController));

  // Nothing above answered: unknown route
  app.use((_req, res) => {
    res.status(404).json({ error: "Route not found" });
  });

  return app;
}
```

**SAY WHILE TYPING**

*This one line builds the chain from the bottom up: the repository goes into the service, the service into the controller. Then the routes, mounted at slash api slash books. Last, the catch-all: if nothing above answered, a JSON four hundred and four. It must be last, or it would answer before the real routes.*

**VS CODE** Replace `src/index.ts` with:


**TYPE chunk 5**

```ts
import path from "node:path";
import { createApp } from "./app.js";
import { createFileBookRepository } from "./repositories/book.file-repository.js";

// The only file that decides where the data really lives.
const file = path.join(import.meta.dirname, "..", "data", "books.json");
const app = createApp({ books: createFileBookRepository(file) });

const PORT = Number(process.env.PORT) || 3000;

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
```

**SAY WHILE TYPING**

*Index is the only file that decides where data really lives. The data file sits in a data folder next to src, built from this file's own folder. I create the file repository and give it to create app. The port comes from the environment, with three thousand as the default, because a hosting platform chooses the port, not you.*

**VS CODE** Add one line to the end of `.gitignore`: `data/`. *The books file is data, not code. It does not go into Git.*

**BREAK IT** · Move `app.use(logger);` down, just above the `// Nothing above answered` comment. Send `GET /api/books`, then `GET /api/nothing`.

**YOU SEE** in the terminal only one line: `GET /api/nothing -> 404 (1.2 ms)`.

*The books request was answered by the router before it reached the logger, so the logger never saw it. Only the request nobody answered got that far down. Order is the pipeline. Move it back to the top.*

**BREAK IT** · Delete `next();` from the logger. Send `GET /api/health`.

*Thunder Client spins and spins. No error, no log, nothing. The request is stuck in the logger, because nobody answered and nobody passed it on. The compiler cannot see this mistake: forgetting next is legal code. Put next back.*

---

## Step 8 · Try it, and keep the tests green

**GOAL:** *Prove each layer works through HTTP, and that the data survives a restart.*

**SEND** these, one by one, and read each status code aloud.

| Request | Body | Status | Response |
|---|---|---|---|
| `GET /api/books` | | 200 | `[]` |
| `POST /api/books` | `{ "title": "Dune", "author": "Frank Herbert" }` | 201 | `{"id":1,"title":"Dune","author":"Frank Herbert"}` |
| `POST /api/books` | `{ "title": "Kindred", "author": "Octavia E. Butler" }` | 201 | `{"id":2,...}` |
| `POST /api/books` | `{ "title": "Emma" }` | 400 | `{"error":"title and author are required"}` |
| `GET /api/books/1` | | 200 | the Dune book |
| `GET /api/books/99` | | 404 | `{"error":"book not found"}` |
| `GET /api/books/abc` | | 400 | `{"error":"id must be a whole number"}` |
| `GET /api/books?limit=1` | | 200 | only Dune |
| `GET /api/books?limit=zero` | | 400 | `{"error":"limit must be a positive whole number"}` |

**YOU SEE** in the dev terminal, one line per request, for example:

```
POST /api/books -> 201 (15.4 ms)
GET /api/books/99 -> 404 (1.9 ms)
```

**EXPLAIN THE RESULT**

*Look at the difference between abc and ninety-nine. Both fail, but for different reasons. Abc is your mistake as a client: four hundred. Ninety-nine is a correct question about a book that does not exist: four hundred and four. A good API tells them apart.*

**ASK THE ROOM** *I stop the server and start it again. What will `GET /api/books` show?*

**RUN** `Ctrl+C`, then `npm run dev`, and send `GET /api/books` again.

*Both books are still there. Open data slash books dot json: it is just the file. The data survived because it lives on disk, not in the process.*

**RUN**

```bash
npm run check
```

**YOU SEE**

```
tests/app.test.ts(4,8): error TS1192: Module '".../books-api/src/app"' has no default export.
```

*Something broke: the template's test still imports the old default export from app dot t s. The compiler found it for us. The test needs a repository too.*

**VS CODE** In `tests/app.test.ts`, replace the imports and the line that creates `app` with:

```ts
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, it, expect } from "vitest";
import request from "supertest";
import { createApp } from "../src/app.js";
import { createFileBookRepository } from "../src/repositories/book.file-repository.js";

// A throwaway file, so the tests never touch data/books.json
const file = path.join(tmpdir(), `books-test-${Date.now()}.json`);
const app = createApp({ books: createFileBookRepository(file) });
```

*The test gets its own throwaway file in the system's temporary folder, so running the tests never touches our real data. Keep that rule in mind; session nine is built on it.*

**RUN** `npm run check` again.

**YOU SEE** typecheck silent, `Tests  3 passed (3)`, build done.

**RUN**

```bash
git add .
git commit -m "Session 05: four layers, file repository"
git tag session-05
git push origin main --tags
```

*Commit, then a tag. The tag session five marks this exact state for good: whatever we change next week, anyone can open the code as it was tonight. Push sends both to GitHub. The README of the repository links every session's tag.*

---

## After the build

- Say: *your homework is the same shape for your own subject: a repository interface, a file repository, a service, a controller, routes, and create app. Copy the structure, not the books.*
- Point at the finished copy: `docs/lecture-scripts/labs/session-05/books-api`.
- Go back to the deck for slides 29 to 31.

## If it goes wrong

| Symptom | Likely cause | Fix |
|---|---|---|
| `Cannot find module './...'` | an import without `.js` | add `.js` to the import |
| `req.body` is `undefined` | `express.json()` below the routes, or no `Content-Type: application/json` header | move it up; in Thunder Client choose Body → JSON |
| the request spins forever | a middleware without `next()` | call `next()` |
| `EADDRINUSE: address already in use :::3000` | an old server still running | close the other terminal, or change `PORT` in `.env` |
| changes do not appear | `npm run dev` is not running, or crashed | read the dev terminal |
| `npm run check` fails on `tests/app.test.ts` | the template test still imports `app` as a default export | Step 8 |
