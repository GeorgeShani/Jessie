# Session 5 coding session: Express, in TypeScript

**Part 2 of session 5. You do this after the presentation ([session-05-presentation.md](session-05-presentation.md)).**

**Pinned sentence:** *Express is a pipeline of functions. Each one can answer, or pass the request on.*

---

## What this part is

The presentation already explained the code on the slides (setup, `tsconfig`, the three files, `createApp({ store })`, writing one middleware, verbs and parameters, a compiler failure). **You do not retype that.** This part is different: **live demonstrations** that make the Express pipeline *visible*: which function runs first, who stops the request, what `req` really contains, and what the compiler catches before the program ever runs.

**The rule of this part: never type in silence.** Code is typed in small **chunks**. Before each chunk, say what you are about to write and why. While you type, name every piece out loud. The italic text under each chunk is what to say **while your fingers are typing**.

| You see | It means |
|---|---|
| **GOAL** | The one thing this demo proves. Say it before you type. |
| **TYPE chunk N** | Code to type, one small piece at a time. Type it, do not paste it. |
| **SAY WHILE TYPING** | Italic words for that chunk. Say them as the code appears. |
| **RUN** | The command to run. |
| **YOU SEE** | What should appear. |
| **EXPLAIN THE RESULT** | What to say after the output appears. |
| **ASK THE ROOM** | A question that makes students predict before you run. |
| **IF A STUDENT ASKS** | A ready answer. |

**Time.** Each demo takes 5 to 9 minutes. Do the **core** ones.

## Before the coding session

- [ ] VS Code open on a new empty folder called `session-05-demos`. In its terminal: `npm init -y`, then `npm pkg set type=module`, then `npm install express`, then `npm install -D typescript tsx @types/express @types/node`.
- [ ] A `tsconfig.json` with `strict` on (the one from the presentation; the finished copy is in `docs/lecture-scripts/labs/session-05`).
- [ ] These demos start their own server on a free port and call it themselves with `fetch`, so you need no second terminal.
- [ ] The finished copies are in `docs/lecture-scripts/labs/session-05` if you get lost.

## The demos

| # | Demo | Proves | Core |
|---|---|---|---|
| 1 | What Express puts on `req` | `params`, `query`, and `body` are built for you, and `req.body` needs a middleware | yes |
| 2 | The chain, made visible | Middleware runs in order, and any one can stop the request | yes |
| 3 | The order trap | The first matching route wins | yes |
| 4 | The compiler as a safety net | Three bugs found before the program runs | yes |

---

## Demo 1 · What Express puts on `req`

**GOAL:** *Last session we built `req.body` by hand. Show what Express gives us instead, and that `req.body` does not exist until a middleware builds it.*

**VS CODE** Create `inspect.ts`.

**THE FINISHED FILE `inspect.ts`.** This is where we are going. Keep it open in your notes. Do not read it aloud: the chunks below build it in order.

```ts
import express from "express";

const app = express();
app.use(express.json());

app.post("/books/:id", (req, res) => {
  res.json({
    "req.method": req.method,
    "req.path": req.path,
    "req.params": req.params,
    "req.query": req.query,
    "req.body": req.body,
    "typeof req.body.pages": typeof req.body.pages,
    "req.get('content-type')": req.get("content-type"),
  });
});

const server = app.listen(0, async () => {
  const { port } = server.address() as { port: number };
  const res = await fetch(`http://localhost:${port}/books/42?limit=5&tag=a&tag=b`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title: "Dune", pages: 412 }),
  });
  console.log(JSON.stringify(await res.json(), null, 2));
  server.close();
});
```

**TYPE chunk 1**

```ts
import express from "express";

const app = express();
app.use(express.json());
```

**SAY WHILE TYPING**

*I import express and create an app. The next line is a middleware, and it is the star of this demo. Express dot json reads the request body, which is a stream, and waits for all of it, like the read JSON helper we wrote by hand last time. If the content type says JSON, it parses it. Then it stores the result in req dot body. It is exactly the function we wrote in session four, packaged.*

**TYPE chunk 2**

```ts
app.post("/books/:id", (req, res) => {
  res.json({
    "req.method": req.method,
    "req.path": req.path,
    "req.params": req.params,
    "req.query": req.query,
    "req.body": req.body,
    "typeof req.body.pages": typeof req.body.pages,
    "req.get('content-type')": req.get("content-type"),
  });
});
```

**SAY WHILE TYPING**

*One route: POST on slash books slash colon id. The colon in front of id makes it a parameter: a part of the path that can be anything. The handler answers with JSON, and the keys of my object are the expressions themselves, so the output explains itself.*

*Req dot method and req dot path, as before. Req dot params holds the parameter from the path. Req dot query is the query string already parsed. Req dot body is the parsed JSON. I also print the type of pages inside the body, and req dot get, which reads a header case-insensitively.*

**TYPE chunk 3**

```ts
const server = app.listen(0, async () => {
  const { port } = server.address() as { port: number };
  const res = await fetch(`http://localhost:${port}/books/42?limit=5&tag=a&tag=b`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title: "Dune", pages: 412 }),
  });
  console.log(JSON.stringify(await res.json(), null, 2));
  server.close();
});
```

**SAY WHILE TYPING**

*So I do not need a second terminal, the script calls itself. App dot listen with port zero means: pick any free port. When the server is ready, I read which port it got, from server dot address. The as clause tells TypeScript what shape I expect. Then fetch sends a POST to book forty-two, with a query of limit five and the tag twice, a JSON header, and a JSON body with a title and a number of pages. I print the answer, and close the server.*

**RUN**

```
npx tsx inspect.ts
```

**YOU SEE**

```
{
  "req.method": "POST",
  "req.path": "/books/42",
  "req.params": {
    "id": "42"
  },
  "req.query": {
    "limit": "5",
    "tag": [
      "a",
      "b"
    ]
  },
  "req.body": {
    "title": "Dune",
    "pages": 412
  },
  "typeof req.body.pages": "number",
  "req.get('content-type')": "application/json"
}
```

**EXPLAIN THE RESULT**

*Everything we parsed by hand in session four is just there. Params has id as the text forty-two. Remember: a parameter is always a string. Query has limit as a string, and the repeated tag became a list. Express handled that, which our hand-built object could not. The body is a real object, and pages kept its type, number, because JSON carries numbers.*

**ASK THE ROOM** *What do you think req dot body contains if I delete the express dot json line?* Wait. Then do it.

**VS CODE** Create `nobody.ts` (a small copy).

**TYPE**

```ts
import express from "express";

const app = express();
// app.use(express.json());   // <- try it with this line on, then off

app.post("/books", (req, res) => {
  console.log("req.body is:", req.body);
  res.json({ receivedBody: req.body ?? null });
});

const server = app.listen(0, async () => {
  const { port } = server.address() as { port: number };
  const res = await fetch(`http://localhost:${port}/books`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title: "Dune" }),
  });
  console.log("answer:", await res.json());
  server.close();
});
```

**SAY WHILE TYPING**

*Same idea, smaller. The middleware line is commented out with two slashes. The route prints req dot body, and answers with it, or null if it is empty, using the two question marks. The script calls itself with a JSON body, like before.*

**RUN** (first with the middleware line commented out, then remove the two slashes and run again)

```
npx tsx nobody.ts
```

**YOU SEE** first

```
req.body is: undefined
answer: { receivedBody: null }
```

and then, with the line active:

```
req.body is: { title: 'Dune' }
answer: { receivedBody: { title: 'Dune' } }
```

**EXPLAIN THE RESULT**

*Without the middleware, req dot body is undefined. The client sent a body, the server received it, but nobody read it. That is the pinned sentence: there is no req dot body, somebody has to build it. With one line, it exists. And if you ever see "cannot read properties of undefined" on req dot body, this is the first thing to check.*

---

## Demo 2 · The chain, made visible

**GOAL:** *Make the middleware chain visible: order, `next()`, and a middleware that stops the request.*

**VS CODE** Create `chain.ts`.

**THE FINISHED FILE `chain.ts`.** This is where we are going. Keep it open in your notes. Do not read it aloud: the chunks below build it in order.

```ts
import express, { type NextFunction, type Request, type Response } from "express";

const app = express();

function step(name: string) {
  return (req: Request, _res: Response, next: NextFunction) => {
    console.log(`  -> ${name} (${req.method} ${req.path})`);
    next();
  };
}

app.use(step("A: logger"));
app.use(step("B: pretend auth"));

app.get("/blocked", (_req, res) => {
  console.log("  -> handler for /blocked");
  res.status(403).json({ error: "stopped here" });
});

app.use((req, res, next) => {
  if (req.query.stop === "yes") {
    console.log("  -> C: I will NOT call next()");
    res.status(401).json({ error: "C stopped the chain" });
    return;
  }
  next();
});

app.get("/hello", (_req, res) => {
  console.log("  -> handler for /hello");
  res.json({ message: "hello" });
});

app.use((_req, res) => {
  console.log("  -> the 404 at the end");
  res.status(404).json({ error: "no such route" });
});

const server = app.listen(0, async () => {
  const { port } = server.address() as { port: number };
  const get = async (path: string) => {
    console.log(`GET ${path}`);
    const res = await fetch(`http://localhost:${port}${path}`);
    console.log(`  <- ${res.status} ${JSON.stringify(await res.json())}\n`);
  };
  await get("/hello");
  await get("/hello?stop=yes");
  await get("/blocked");
  await get("/nowhere");
  server.close();
});
```

**TYPE chunk 1**

```ts
import express, { type NextFunction, type Request, type Response } from "express";

const app = express();

function step(name: string) {
  return (req: Request, _res: Response, next: NextFunction) => {
    console.log(`  -> ${name} (${req.method} ${req.path})`);
    next();
  };
}
```

**SAY WHILE TYPING**

*I import Express and three types, so TypeScript knows what req, res, and next are. Then a small factory: step takes a name and returns a middleware. A middleware is a function with three parameters: req, res, and next. Mine prints its name and the request, and then calls next. Next is the most important word today: it means, I am finished, pass the request to the next function in the chain. The underscore before res tells everyone I do not use it.*

**TYPE chunk 2**

```ts
app.use(step("A: logger"));
app.use(step("B: pretend auth"));
```

**SAY WHILE TYPING**

*App dot use registers a middleware for every request. I register two, in order: A, a logger, and B, a pretend authentication. The order I register is the order they run.*

**TYPE chunk 3**

```ts
app.get("/blocked", (_req, res) => {
  console.log("  -> handler for /blocked");
  res.status(403).json({ error: "stopped here" });
});
```

**SAY WHILE TYPING**

*A route. It answers requests for slash blocked, with status four oh three, and a small JSON. A route handler is also just a function in the chain. It does not call next, because it answers, so the chain stops here.*

**TYPE chunk 4**

```ts
app.use((req, res, next) => {
  if (req.query.stop === "yes") {
    console.log("  -> C: I will NOT call next()");
    res.status(401).json({ error: "C stopped the chain" });
    return;
  }
  next();
});
```

**SAY WHILE TYPING**

*A third middleware, C, that can stop a request. If the query has stop equals yes, it answers with status four oh one, and returns, and it does not call next. Otherwise it calls next. Remember: a middleware must do one of two things. Answer, or call next. If it does neither, the request hangs forever.*

**TYPE chunk 5**

```ts
app.get("/hello", (_req, res) => {
  console.log("  -> handler for /hello");
  res.json({ message: "hello" });
});

app.use((_req, res) => {
  console.log("  -> the 404 at the end");
  res.status(404).json({ error: "no such route" });
});
```

**SAY WHILE TYPING**

*The normal route: slash hello. And at the very end, a middleware with no path: it catches every request that nobody answered, and replies with four oh four. Because it is last, it only runs if all the earlier ones passed the request on and no route matched.*

**TYPE chunk 6**

```ts
const server = app.listen(0, async () => {
  const { port } = server.address() as { port: number };
  const get = async (path: string) => {
    console.log(`GET ${path}`);
    const res = await fetch(`http://localhost:${port}${path}`);
    console.log(`  <- ${res.status} ${JSON.stringify(await res.json())}\n`);
  };
  await get("/hello");
  await get("/hello?stop=yes");
  await get("/blocked");
  await get("/nowhere");
  server.close();
});
```

**SAY WHILE TYPING**

*The script calls itself with four requests: the normal one, one with stop equals yes, the blocked route, and a path that does not exist. For each, it prints the request, and the answer. Before I run it: for the second request, with stop equals yes, which middleware lines do you expect to see?*

**ASK THE ROOM** *For the request with stop equals yes, which lines will print, and which will not?* Wait.

**RUN**

```
npx tsx chain.ts
```

**YOU SEE**

```
GET /hello
  -> A: logger (GET /hello)
  -> B: pretend auth (GET /hello)
  -> handler for /hello
  <- 200 {"message":"hello"}

GET /hello?stop=yes
  -> A: logger (GET /hello)
  -> B: pretend auth (GET /hello)
  -> C: I will NOT call next()
  <- 401 {"error":"C stopped the chain"}

GET /blocked
  -> A: logger (GET /blocked)
  -> B: pretend auth (GET /blocked)
  -> handler for /blocked
  <- 403 {"error":"stopped here"}

GET /nowhere
  -> A: logger (GET /nowhere)
  -> B: pretend auth (GET /nowhere)
  -> the 404 at the end
  <- 404 {"error":"no such route"}
```

**EXPLAIN THE RESULT**

*Request one: A, then B, then the handler. In order, exactly as registered.*

*Request two: A, B, and then C stops it. The handler for hello never ran. Nobody after C even saw the request. That is how authentication works: a middleware early in the chain stops requests without a valid token, and the handlers behind it never run.*

*Request three: the blocked route answered itself, and C never ran, because the route is registered before C. The order of registration matters.*

*Request four: no route matched, so the request fell all the way to the last middleware, which answered with four oh four.*

*That is Express: a pipeline of functions. Each one can answer, or pass the request on.*

---

## Demo 3 · The order trap

**GOAL:** *Show that the first matching route wins, so specific routes must come before general ones.*

**VS CODE** Create `order.ts`.

**THE FINISHED FILE `order.ts`.** This is where we are going. Keep it open in your notes. Do not read it aloud: the chunks below build it in order.

```ts
import express from "express";

const app = express();

app.get("/books/:id", (req, res) => res.json({ matched: "/books/:id", id: req.params.id }));
app.get("/books/latest", (_req, res) => res.json({ matched: "/books/latest" }));

const server = app.listen(0, async () => {
  const { port } = server.address() as { port: number };
  const res = await fetch(`http://localhost:${port}/books/latest`);
  console.log("GET /books/latest ->", await res.json());
  server.close();
});
```

**TYPE chunk 1**

```ts
import express from "express";

const app = express();

app.get("/books/:id", (req, res) => res.json({ matched: "/books/:id", id: req.params.id }));
app.get("/books/latest", (_req, res) => res.json({ matched: "/books/latest" }));
```

**SAY WHILE TYPING**

*Two routes. The first has a parameter: slash books slash colon id, which matches any word after books. The second is a special path: slash books slash latest. I wrote the general one first, and the specific one second. Think about a request for slash books slash latest. Both routes match it. Which one will answer?*

**ASK THE ROOM** *A request for slash books slash latest. Which of the two routes answers?* Wait.

**TYPE chunk 2**

```ts
const server = app.listen(0, async () => {
  const { port } = server.address() as { port: number };
  const res = await fetch(`http://localhost:${port}/books/latest`);
  console.log("GET /books/latest ->", await res.json());
  server.close();
});
```

*This chunk leaves a bracket open on purpose. The next chunk closes it. While you type, say: "I will finish this block in a moment."*

**SAY WHILE TYPING**

*Same self-calling pattern: start on a free port, call slash books slash latest, print the answer.*

**RUN**

```
npx tsx order.ts
```

**YOU SEE**

```
GET /books/latest -> { matched: '/books/:id', id: 'latest' }
```

**EXPLAIN THE RESULT**

*The general route won. The id parameter became the word latest, and my special route was never reached. Express goes through routes in the order they were registered, and the first one that matches answers.*

*Now fix it: swap the two lines, so the specific route is first. Run it again.*

**DO:** Swap the two `app.get` lines. Run again.

**YOU SEE** `GET /books/latest -> { matched: '/books/latest' }`

*Rule: specific before general. This is a very common real bug, and it gives no error. Just the wrong answer.*

---

## Demo 4 · The compiler as a safety net

**GOAL:** *Show three bugs that TypeScript finds before the program runs.*

**VS CODE** Create `broken.ts`. (Make sure `tsconfig.json` has `"strict": true`.)

**THE FINISHED FILE `broken.ts`.** This is where we are going. Keep it open in your notes. Do not read it aloud: the chunks below build it in order.

```ts
type Book = { id: number; title: string; pages?: number };

function describe(book: Book): string {
  return `${book.title} (${book.pages.toFixed(0)} pages)`;
}

const a: Book = { id: "1", title: "Dune" };
console.log(describe(a), a.titel);
```

**TYPE chunk 1**

```ts
type Book = { id: number; title: string; pages?: number };
```

**SAY WHILE TYPING**

*I declare a type, a description of a shape. A Book has an id that is a number, a title that is a string, and pages. The question mark after pages means: optional. A book may have no pages.*

**TYPE chunk 2**

```ts
function describe(book: Book): string {
  return `${book.title} (${book.pages.toFixed(0)} pages)`;
}
```

**SAY WHILE TYPING**

*A function that describes a book. It takes a Book, and returns a string. Inside, I call to fixed on book dot pages, to print the pages as a whole number. Think: is this safe, if pages is optional?*

**TYPE chunk 3**

```ts
const a: Book = { id: "1", title: "Dune" };
console.log(describe(a), a.titel);
```

**SAY WHILE TYPING**

*Now I make a book, and I make two mistakes on purpose. The id is a text, with quotes, instead of a number. And in the print I misspell title as t i t e l. In plain JavaScript, none of this would complain. It would just print undefined.*

**RUN** (no program runs: this only asks the compiler to check)

```
npx tsc --noEmit
```

**YOU SEE**

```
broken.ts(4,28): error TS18048: 'book.pages' is possibly 'undefined'.
broken.ts(7,19): error TS2322: Type 'string' is not assignable to type 'number'.
broken.ts(8,28): error TS2551: Property 'titel' does not exist on type 'Book'. Did you mean 'title'?
```

**EXPLAIN THE RESULT**

*Three errors, and nothing was run. Each says the file, the line, and the column.*

*The first: book dot pages is possibly undefined. We said pages is optional, so calling to fixed on it could crash at runtime. TypeScript noticed. The fix: check first, or use a default.*

*The second: type string is not assignable to type number. My id was a text. In JavaScript this would silently live on, and break somewhere else, much later.*

*The third: property titel does not exist, did you mean title. A typo caught, with a suggestion.*

*This is the point of TypeScript. The same three bugs would have been found by a user, in production, at night. Now they are found by the compiler, in two seconds, before anybody runs anything.*

**IF A STUDENT ASKS** *"Does TypeScript run in production?"*

*No. TypeScript is checked and then turned into plain JavaScript. Types disappear. They only exist to help us while writing. The tool tsx, which we use, strips the types and runs the code directly. And remember: types check our code, not the data from outside. A request body can still be anything. That is what session six, validation, is for.*

---

## After the demos

- [ ] Go back to the deck and show the homework and checkpoint slides. The words are at the end of the presentation script.
- [ ] Delete the demo files; the project students build is the books API from the homework.

## If it goes wrong

| Problem | What to do |
|---|---|
| `Cannot find module 'express'` | You forgot `npm install express`, or you are in the wrong folder. |
| `tsx` is not recognized | Run it with `npx tsx`, or install it with `npm install -D tsx`. |
| `Could not find a declaration file for module 'express'` | `npm install -D @types/express`. |
| `EADDRINUSE` | These demos use port 0, so they pick a free port. If you changed it, change it back. |
| The 403/404 order looks different | Check the order of your `app.use` and `app.get` lines. Order is the whole point. |
| You blank | *"Let me read the next point from my notes."* |
