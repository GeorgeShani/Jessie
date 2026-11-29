# Session 6 coding session: REST Design, Validation, Errors, and API Safety

**Part 2 of session 6. You do this after the presentation ([session-06-presentation.md](session-06-presentation.md)).**

**Pinned sentence:** *Every field from a client is hostile until you check it.*

---

## What this part is

You continue the **Books API** from session 5. Today it gets a **contract**: a schema that checks every input, one error class and one error handler so every failure looks the same, and three safety settings every public API needs (CORS, a rate limit, a body size limit). The layers stay the same; each change lands in the layer whose job it is.

**The rule of this part: never type in silence.** Before each step, say the **CONCEPT**. While typing, say the italic text under the chunk.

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

**Time.** About 60 minutes. The **BREAK IT** blocks are the first thing to drop when you are behind.

**Starting point:** `docs/lecture-scripts/labs/session-05/books-api`. **Finished copy:** `docs/lecture-scripts/labs/session-06/books-api`. Every code block below is copied from the finished copy.

## Before the coding session

- [ ] The Books API from session 5 open in VS Code, `npm run check` green.
- [ ] Delete `data/books.json`: books get a new required field today, and old ones would not have it.
- [ ] Thunder Client open. Two terminal tabs.

## The build

| # | Step | Backend idea | Core |
|---|---|---|---|
| 1 | Install three packages | dependencies, and pinned versions | yes |
| 2 | The schema | validation at the border; the schema is also the type | yes |
| 3 | The contract grows | let the compiler list every place to change | yes |
| 4 | One error class, one handler | one error shape for the whole API | yes |
| 5 | The service throws | a rule of the application lives in the service | yes |
| 6 | The controller validates | 400 with field-level messages | yes |
| 7 | Safety in `app.ts` | CORS, rate limiting, body size, order | yes |
| 8 | Try it, then break it | stack traces, a three-parameter handler, a 429 | yes |
| 9 | Document it | an undocumented API is a private API | yes |

---

## Step 1 · Install three packages

**GOAL:** *Add Zod for validation, cors for browsers, and a rate limiter.*

**CONCEPT**

*Each package is code we did not write and now run on our server, so we add them on purpose and pin them. Dependencies are what the running server needs. Dev dependencies are only for building and checking, like type definitions. The difference matters on a production server, which installs only the first kind.*

**RUN**

```bash
npm install -E zod cors express-rate-limit
npm install -E -D @types/cors
```

*Dash E means exact: save the version without the little hat, like the template does. Zod and express rate limit ship their own types. Cors does not, so its types come from a separate package, as a dev dependency, because types do not exist at run time.*

---

## Step 2 · The schema

**GOAL:** *Describe valid input once, in one file, and get the TypeScript type from it.*

**CONCEPT**

*Last week the controller checked the body by hand, and req dot body was any. A schema replaces that with a description of valid input. Checking happens once, at the border, in the controller. After the border, the rest of the program can trust the data, and the compiler knows its exact type. And schemas are not only for bodies: query strings and URL parameters come from the client too.*

**VS CODE** Create `src/schemas/book.schema.ts`.


**TYPE chunk 1**

```ts
import { z } from "zod";

// What a client must send to create a book
export const NewBook = z.object({
  title: z.string().min(1, "title is required").max(100, "title is too long"),
  author: z.string().min(1, "author is required"),
  slug: z
    .string()
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "use lowercase letters, digits and hyphens",
    ),
});

export type NewBook = z.infer<typeof NewBook>;
```

**SAY WHILE TYPING**

*A new book: a title between one and a hundred characters, an author, and a new field, a slug. A slug is the readable name of a book in a URL, like dune dash messiah. The rule for it is a regular expression. Read it from the outside in: the hat and the dollar anchor it to the whole string. Inside: one or more lowercase letters or digits, then any number of groups made of a hyphen and more letters or digits. So no capitals, no spaces, no hyphen at the start or the end, and never two hyphens in a row. Every rule has a message written for a human.*

*The last line is the trick of Zod. The same name, new book, is now two things: the schema, which checks at run time, and the type, inferred from it, which the compiler uses. They can never disagree, because one is made from the other.*

**TYPE chunk 2**

```ts
// ?limit=20&offset=40 arrive as text: coerce turns them into numbers
export const Page = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(20),
  offset: z.coerce.number().int().min(0).default(0),
});

export type Page = z.infer<typeof Page>;

// The :id in /api/books/:id
export const BookId = z.coerce.number().int().positive();
```

**SAY WHILE TYPING**

*Pagination. A list endpoint must never return everything: with a million books, that is a million rows on one request. So limit, with a default of twenty and a maximum of a hundred, and offset, where to start. Query values always arrive as text, so coerce converts them to numbers first, and then checks. And the id from the URL, the same way: coerced, a whole number, above zero.*

**BREAK IT** · *delete the anchors.* First, a table of good and bad slugs. Create `scripts/slugs.ts`:

```ts
import { NewBook } from "../src/schemas/book.schema.js";

const base = { title: "Dune", author: "Frank Herbert" };
const slugs = [
  "dune",
  "dune-messiah",
  "Bad Slug",
  "trailing-",
  "dune--messiah",
];

console.table(
  slugs.map((slug) => ({
    slug,
    accepted: NewBook.safeParse({ ...base, slug }).success,
  })),
);
```

*Five slugs: two good ones, and three that must be refused. For each, I run the schema and print a table: the slug, and whether it was accepted. Testing a pattern always means trying values that should fail, not only the ones that should pass.*

**RUN**

```bash
npx tsx scripts/slugs.ts
```

**YOU SEE**

```
┌─────────┬─────────────────┬──────────┐
│ (index) │ slug            │ accepted │
├─────────┼─────────────────┼──────────┤
│ 0       │ 'dune'          │ true     │
│ 1       │ 'dune-messiah'  │ true     │
│ 2       │ 'Bad Slug'      │ false    │
│ 3       │ 'trailing-'     │ false    │
│ 4       │ 'dune--messiah' │ false    │
└─────────┴─────────────────┴──────────┘
```

*Exactly right. Now the break.*

**ASK THE ROOM** *I delete the `^` at the start and the `$` at the end of the pattern. Which rows change?*

**VS CODE** In `src/schemas/book.schema.ts`, change the pattern to `/[a-z0-9]+(?:-[a-z0-9]+)*/`, save, and run `npx tsx scripts/slugs.ts` again.

**YOU SEE**

```
┌─────────┬─────────────────┬──────────┐
│ (index) │ slug            │ accepted │
├─────────┼─────────────────┼──────────┤
│ 0       │ 'dune'          │ true     │
│ 1       │ 'dune-messiah'  │ true     │
│ 2       │ 'Bad Slug'      │ true     │
│ 3       │ 'trailing-'     │ true     │
│ 4       │ 'dune--messiah' │ true     │
└─────────┴─────────────────┴──────────┘
```

**EXPLAIN THE RESULT**

*Every row passes. Without anchors, the pattern only asks: is there a piece somewhere inside that looks like a slug? "Bad Slug" contains "ad", so yes. The anchors are what make the pattern check the whole value, from the first character to the last. And notice that nothing crashed and nothing turned red: a missing anchor is a silent hole. Put the hat and the dollar back, run the table once more to see the three falses return, and delete `scripts/slugs.ts`. In session nine, this table becomes a real test.*

---

## Step 3 · The contract grows

**GOAL:** *Books have a slug, and the list takes a page. Change the contract, and let the compiler find the rest.*

**CONCEPT**

*Changing the bottom layer's contract is the moment layers either help or hurt. The trick is to change the contract first, run the compiler, and treat every error as an item on a to-do list. No searching by hand.*

**VS CODE** Replace `src/repositories/book.repository.ts` with:


**TYPE chunk 1**

```ts
import type { NewBook, Page } from "../schemas/book.schema.js";

// The shape of one book, as the API returns it.
export interface Book {
  id: number;
  title: string;
  author: string;
  slug: string;
}

// The repository layer: the only part of the program that knows where books
// are kept. Services talk to this interface, never to a file or a database.
export interface BookRepository {
  list(page: Page): Promise<Book[]>;
  get(id: number): Promise<Book | undefined>;
  create(input: NewBook): Promise<Book>;
}
```

**SAY WHILE TYPING**

*Book gets a slug. The hand-written new book interface is gone: we import the type from the schema, so there is one definition. And list now takes a page. Notice import type: the repository needs the types, not the Zod code.*

**RUN**

```bash
npm run typecheck
```

**YOU SEE**

```
src/services/book.service.ts(3,3): error TS2459: Module '"../repositories/book.repository.js"' declares 'NewBook' locally, but it is not exported.
src/services/book.service.ts(11,20): error TS2554: Expected 1 arguments, but got 0.
```

**EXPLAIN THE RESULT**

*Two items on the to-do list, both in the service. But look what is not on the list: the file repository. Its list method takes no arguments, and TypeScript allows a function to ignore arguments it is given. So it compiles, and it would quietly return every book. The compiler is a strong net, not a perfect one. We fix that file by hand.*

**VS CODE** In `src/repositories/book.file-repository.ts`, replace the `list` method with:

```ts
    async list({ limit, offset }) {
      const books = await readAll();
      return books.slice(offset, offset + limit);
    },
```

*Slice from offset, up to offset plus limit. Offset zero and limit twenty: the first twenty books.*

---

## Step 4 · One error class, one handler

**GOAL:** *Every error, from any layer, becomes the same JSON shape, in one place.*

**CONCEPT**

*There are two kinds of errors. Operational errors are expected: a bad body, a missing book. We know the status code, and the client should see a clear message. Programmer errors are bugs: a typo, a crash. The client should see nothing useful, because details help attackers, and we should see everything, in the log. One class marks the first kind. One handler at the end of the pipeline treats both.*

**VS CODE** Create `src/errors.ts`.


**TYPE chunk 1**

```ts
// An error we expect, with the status code the client should get.
// Any layer may throw it; the error handler turns it into a response.
export class AppError extends Error {
  status: number;
  details?: unknown;

  constructor(status: number, message: string, details?: unknown) {
    super(message);
    this.status = status;
    this.details = details;
  }
}
```

**SAY WHILE TYPING**

*App error is an Error with two more fields: the status code the client should get, and optional details, like which fields were wrong. Any layer may throw it. Throwing is how a deep layer says "stop, answer the client with this", without knowing anything about responses.*

**VS CODE** Create `src/middleware/error-handler.ts`.


**TYPE chunk 2**

```ts
import type { NextFunction, Request, Response } from "express";
import { AppError } from "../errors.js";

// Registered after every route: no route answered
export function notFound(_req: Request, _res: Response, next: NextFunction) {
  next(new AppError(404, "Route not found"));
}
```

**SAY WHILE TYPING**

*Not found replaces the template's last middleware. Instead of answering itself, it passes an app error to next. Calling next with an argument means: skip the normal middleware, go straight to the error handler. Now even the unknown route goes through the one place.*

**TYPE chunk 3**

```ts
// Four parameters: this is how Express knows it handles errors
export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
) {
  if (err instanceof AppError) {
    res.status(err.status).json({ error: err.message, details: err.details });
    return;
  }
```

**SAY WHILE TYPING**

*The error handler has four parameters. That is not style: Express counts the parameters, and only a function with four is treated as an error handler. The first is the error, typed unknown, because anything can be thrown. If it is an app error, we answer with its status, its message, and its details.*

**TYPE chunk 4**

```ts
  if (err instanceof SyntaxError && "status" in err && err.status === 400) {
    res.status(400).json({ error: "body is not valid JSON" });
    return;
  }
  if (err instanceof Error && "status" in err && err.status === 413) {
    res.status(413).json({ error: "body is too large" });
    return;
  }
  console.error(err); // the full error stays on the server
  res.status(500).json({ error: "Something went wrong" });
}
```

**SAY WHILE TYPING**

*Two errors come from express dot json itself. Broken JSON in a body is a syntax error with status four hundred: the client's mistake, so a clear four hundred. A body over our size limit has status four hundred and thirteen. Everything else is a bug. We log the whole error on the server, and the client gets only "something went wrong", with five hundred. In Express five, an error thrown inside an async handler arrives here by itself. No wrapper needed.*

---

## Step 5 · The service throws

**GOAL:** *"A missing book is an error" becomes a rule of the service.*

**CONCEPT**

*Last week the controller checked for undefined and chose four hundred and four. But "this book does not exist" is not an HTTP fact. It is a fact about our application, true for any caller. So the rule moves down into the service, and the service throws an app error. The controller gets simpler.*

**VS CODE** Replace `src/services/book.service.ts` with:


**TYPE chunk 1**

```ts
import { AppError } from "../errors.js";
import type { BookRepository } from "../repositories/book.repository.js";
import type { NewBook, Page } from "../schemas/book.schema.js";

// The service layer: what the application does with books, with no HTTP in it.
export function createBookService(books: BookRepository) {
  return {
    list(page: Page) {
      return books.list(page);
    },
```

**SAY WHILE TYPING**

*New book and page now come from the schema file. List passes the page down to the repository.*

**TYPE chunk 2**

```ts
    // A rule of the application: asking for a missing book is an error
    async get(id: number) {
      const book = await books.get(id);
      if (!book) throw new AppError(404, "book not found");
      return book;
    },

    create(input: NewBook) {
      return books.create(input);
    },
  };
}

export type BookService = ReturnType<typeof createBookService>;
```

**SAY WHILE TYPING**

*Get becomes async, because it waits for the repository and then decides. No book: throw a four hundred and four app error. A book: return it. Whoever calls get from now on either receives a book, never undefined, or the request ends with a clean four hundred and four.*

---

## Step 6 · The controller validates

**GOAL:** *The controller checks every input with a schema, and stops answering errors itself.*

**CONCEPT**

*Validation happens once, at the border. The border of an HTTP API is the controller: it is the first of our code to touch the client's data. After safe parse succeeds, the data has a real type, and every layer below can trust it.*

**VS CODE** Replace `src/controllers/book.controller.ts` with:


**TYPE chunk 1**

```ts
import type { Request, Response } from "express";
import { z } from "zod";
import { AppError } from "../errors.js";
import { BookId, NewBook, Page } from "../schemas/book.schema.js";
import type { BookService } from "../services/book.service.js";

// The controller layer: checks what came over HTTP, calls the service,
// and chooses the status code. Nothing unchecked gets past this layer.
export function createBookController(service: BookService) {
  return {
```

**SAY WHILE TYPING**

*Zod for the error formatting, app error, and the three schemas.*

**TYPE chunk 2**

```ts
    // GET /api/books?limit=20&offset=0
    async list(req: Request, res: Response) {
      const page = Page.safeParse(req.query);
      if (!page.success) {
        throw new AppError(
          400,
          "invalid query",
          z.flattenError(page.error).fieldErrors,
        );
      }
      res.json(await service.list(page.data));
    },
```

**SAY WHILE TYPING**

*List. Safe parse never throws: it returns success true with the data, or success false with the error. On failure, a four hundred app error. Flatten error turns Zod's error into a simple object: each field name with its list of messages. On success, page dot data is a real page, numbers with defaults filled in.*

**TYPE chunk 3**

```ts
    // GET /api/books/7
    async get(req: Request, res: Response) {
      const id = BookId.safeParse(req.params.id);
      if (!id.success) {
        throw new AppError(400, "id must be a positive whole number");
      }
      res.json(await service.get(id.data));
    },
```

**SAY WHILE TYPING**

*Get. The id goes through its schema. And look how short it is now: no four hundred and four here. The service throws it if needed. The controller only does HTTP.*

**TYPE chunk 4**

```ts
    // POST /api/books with a JSON body
    async create(req: Request, res: Response) {
      const parsed = NewBook.safeParse(req.body);
      if (!parsed.success) {
        throw new AppError(
          400,
          "invalid book",
          z.flattenError(parsed.error).fieldErrors,
        );
      }
      const book = await service.create(parsed.data);
      res.status(201).location(`/api/books/${book.id}`).json(book);
    },
  };
}

export type BookController = ReturnType<typeof createBookController>;
```

**SAY WHILE TYPING**

*Create. The body goes through the new book schema. After this line, parsed dot data is a new book: the compiler knows it, and it is true, because Zod checked it. Unknown fields the client sent are dropped by Zod. Two hundred and one, as before.*

**IF A STUDENT ASKS** *"Why not `const book = req.body as NewBook`?"* *Because "as" is a promise nobody checks. The compiler believes it, the client does not care. The schema is the check, and the type comes with it.*

---

## Step 7 · Safety in `app.ts`

**GOAL:** *Three protections and the error handler, registered in the right order.*

**CONCEPT**

*Three settings every public API needs. CORS: browsers refuse to let a page read responses from another origin, unless the server says that origin is allowed. It protects users of browsers, not your API: Thunder Client and attackers ignore it. A rate limit: one client cannot send a thousand requests a second. A body size limit: one client cannot send a gigabyte of JSON and fill your memory. Order matters: protections first, routes after, the error handler last.*

**VS CODE** Replace `src/app.ts` with:


**TYPE chunk 1**

```ts
import cors from "cors";
import express from "express";
import { rateLimit } from "express-rate-limit";
import { createBookController } from "./controllers/book.controller.js";
import { errorHandler, notFound } from "./middleware/error-handler.js";
import { logger } from "./middleware/logger.js";
import type { BookRepository } from "./repositories/book.repository.js";
import { bookRoutes } from "./routes/book.routes.js";
import { createBookService } from "./services/book.service.js";

interface AppOptions {
  books: BookRepository;
  corsOrigin?: string; // the one page allowed to call us from a browser
}

// Wires the layers: repository -> service -> controller -> routes.
// It never calls listen, so tests can use it without opening a port.
export function createApp({ books, corsOrigin }: AppOptions) {
```

**SAY WHILE TYPING**

*The options grow: the repository, and the one origin allowed to call us from a browser. It is optional and comes from outside, because it is different on your laptop and in production.*

**TYPE chunk 2**

```ts
  const app = express();

  app.use(logger);
  app.use(cors({ origin: corsOrigin ?? false }));
  app.use(
    rateLimit({
      windowMs: 60_000,
      limit: 100,
      standardHeaders: "draft-8",
      legacyHeaders: false,
      message: { error: "Too many requests, try again in a minute" },
    }),
  );
  app.use(express.json({ limit: "10kb" }));
```

**SAY WHILE TYPING**

*The logger first. Then cors, with exactly one origin. If no origin is configured, false: no browser page may read us. Never leave it open to everyone by accident. Then the rate limit: a hundred requests per minute per client, the standard headers that tell the client how many it has left, and a JSON message so even this error has our shape. Then express dot json, now with a ten kilobyte limit. A book is a few hundred bytes; ten kilobytes is generous.*

**TYPE chunk 3**

```ts
  app.get("/api/health", (_req, res) => {
    res.status(200).json({ status: "ok", message: "API is running" });
  });

  const bookController = createBookController(createBookService(books));
  app.use("/api/books", bookRoutes(bookController));

  app.use(notFound);
  app.use(errorHandler); // always last

  return app;
}
```

**SAY WHILE TYPING**

*The routes are unchanged. Then not found, then the error handler, always last, so it receives errors from everything above it.*

**VS CODE** Replace `src/index.ts` with:

```ts
import path from "node:path";
import { createApp } from "./app.js";
import { createFileBookRepository } from "./repositories/book.file-repository.js";

// The only file that decides where the data really lives.
const file = path.join(import.meta.dirname, "..", "data", "books.json");
const app = createApp({
  books: createFileBookRepository(file),
  corsOrigin: process.env.CORS_ORIGIN,
});

const PORT = Number(process.env.PORT) || 3000;

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
```

*The origin comes from the environment.* Add this line to both `.env` and `.env.example`:

```bash
CORS_ORIGIN=http://localhost:5500
```

*Five five hundred is where VS Code's Live Server opens your HTML page, and your frontends are plain HTML, CSS and JavaScript. If your page runs somewhere else, put its exact address here.*

---

## Step 8 · Try it, then break it

**GOAL:** *See every error take the same shape, and see what the protections do.*

**SEND** these, one by one.

| Request | Body | Status | Response |
|---|---|---|---|
| `POST /api/books` | `{ "title": "Dune", "author": "Frank Herbert", "slug": "dune" }` | 201 | the book with `id: 1` |
| `POST /api/books` | `{ "title": "", "slug": "Bad Slug" }` | 400 | see below |
| `POST /api/books` | `{"title": "Dune",` (broken JSON) | 400 | `{"error":"body is not valid JSON"}` |
| `GET /api/books?limit=abc` | | 400 | `{"error":"invalid query","details":{"limit":["Invalid input: expected number, received NaN"]}}` |
| `GET /api/books/0` | | 400 | `{"error":"id must be a positive whole number"}` |
| `GET /api/books/99` | | 404 | `{"error":"book not found"}` |
| `GET /api/nothing` | | 404 | `{"error":"Route not found"}` |

**YOU SEE** for the second request:

```json
{
  "error": "invalid book",
  "details": {
    "title": ["title is required"],
    "author": ["Invalid input: expected string, received undefined"],
    "slug": ["use lowercase letters, digits and hyphens"]
  }
}
```

**EXPLAIN THE RESULT**

*Every field that is wrong, with a message, in one answer. A frontend can put each message under its input box. And every error in the table has the same shape: an error field, and sometimes details. A client writes one piece of code to handle all of them.*

**SEND** · the preflight a browser sends before a cross-origin JSON request: `OPTIONS /api/books` with headers `Origin: http://localhost:5500` and `Access-Control-Request-Method: POST`.

**YOU SEE** `204 No Content`, with the header `Access-Control-Allow-Origin: http://localhost:5500`.

*This is the question a browser asks before it sends a JSON POST to another origin: may I? Our server says yes, for that one origin. Now send GET slash api slash health with Origin set to evil dot example: the answer still says five five hundred is allowed. The browser compares, sees a mismatch, and hides the response from the evil page. The server answered anyway: CORS is the browser's rule.*

**BREAK IT** · the stack trace. In `src/middleware/error-handler.ts`, delete the `_next: NextFunction,` parameter, save, and send `GET /api/books/99`.

**YOU SEE** an HTML page instead of JSON:

```
<pre>Error: book not found<br> &nbsp; &nbsp;at <anonymous> (C:\Users\...\src\services\book.service.ts:15:...)</pre>
```

*With three parameters, Express does not see an error handler. It sees a normal middleware and skips it. The error falls through to Express's built-in handler, which prints the stack trace, with the path of the file on my laptop, to whoever asked. That is a leak, from deleting one parameter. Put it back.*

**BREAK IT** · the rate limit. In `src/app.ts` change `limit: 100` to `limit: 3`, save, and send `GET /api/health` four times.

**YOU SEE** three times `200`, then:

```json
{ "error": "Too many requests, try again in a minute" }
```

*Status four hundred and twenty-nine, too many requests. Look at the response headers too: RateLimit tells the client how many it has left and when the window resets. Set it back to a hundred. A limit of three in development would only stop you.*

**ASK THE ROOM** *Why does the rate limiter come before `express.json()`?* (So a flood is rejected before the server spends time reading and parsing bodies.)

---

## Step 9 · Document it

**GOAL:** *A README with an endpoint table.*

**CONCEPT**

*An API without documentation can only be used by the person who wrote it. The minimum is a table: method, path, what to send, what comes back, and which errors are possible. The error column is the part people forget, and the part frontend developers need most.*

**VS CODE** Create `README.md`:

````md
# Books API

A small REST API for books, built in the TSU Node.js workshop (sessions 5 to 9).

## Run it

```bash
npm install
cp .env.example .env
npm run dev
```

## How the code is organised

Layer by layer. A request goes down through the layers and the answer comes back up.

| Folder | Layer | Its one job |
|---|---|---|
| `src/routes` | routes | which method and URL go to which controller function |
| `src/controllers` | controllers | check what came over HTTP, call the service, choose the status code |
| `src/services` | services | the rules of the application, with no HTTP in them |
| `src/repositories` | repositories | read and write the data; the only layer that knows where it lives |
| `src/middleware` | middleware | things every request passes through: logging, errors |
| `src/schemas` | schemas | Zod schemas: what valid input looks like |

## Endpoints

| Method | Path | Body | Success | Errors |
|---|---|---|---|---|
| GET | `/api/health` | | 200 `{ status, message }` | |
| GET | `/api/books?limit=20&offset=0` | | 200 list of books | 400 bad query |
| GET | `/api/books/:id` | | 200 one book | 400 bad id, 404 not found |
| POST | `/api/books` | `{ title, author, slug }` | 201 the new book | 400 invalid book |

Every error has the same shape: `{ "error": "message", "details": { "field": ["message"] } }`.
`details` is only present for validation errors.
````

*The layer table goes in too, so a new reader knows where to look for anything.*

**RUN**

```bash
npm run check
git add .
git commit -m "Session 06: schemas, one error shape, CORS, rate limit"
git tag session-06
git push origin main --tags
```

**YOU SEE** the typecheck silent, `Tests  3 passed (3)`, the build done.

*Commit, tag, push. Students who missed today can open the tag, and GitHub's compare view between session five and session six shows exactly what we added, file by file.*

---

## After the build

- Say: *the homework is the same contract on your own project: a schema with one regex rule, the error class and handler, the protections, and the README table.*
- Finished copy: `docs/lecture-scripts/labs/session-06/books-api`.
- Go back to the deck for the homework slides.

## If it goes wrong

| Symptom | Likely cause | Fix |
|---|---|---|
| errors come back as HTML | the error handler has three parameters, or is registered before the routes | four parameters, registered last |
| every POST gives 400 "body is not valid JSON" | Thunder Client body type is Text, not JSON | Body → JSON |
| `Cannot find module 'zod'` | installed in another folder | run `npm install` in the project folder |
| 429 while developing | the limit was left at 3 | set it back to 100 |
| a browser page still gets a CORS error | `CORS_ORIGIN` does not match the page's exact origin (port included) | copy the origin from the browser's address bar |
| the CORS error appears although the port is 5500 | Live Server opened `http://127.0.0.1:5500`, a different origin from `http://localhost:5500` | open the page at `localhost:5500`, or put `127.0.0.1:5500` in `CORS_ORIGIN` |
| old books break the list | `data/books.json` has books without a slug | delete the file |
