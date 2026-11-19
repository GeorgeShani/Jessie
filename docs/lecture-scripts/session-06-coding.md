# Session 6 coding session: REST Design, Validation, Errors, and API Safety

**Part 2 of session 6. You do this after the presentation ([session-06-presentation.md](session-06-presentation.md)).**

**Pinned sentence:** *Never trust the client. Check at the border, answer in one shape.*

---

## What this part is

The presentation already explained the code on the slides (scattered checks versus one schema, `z.infer`, anchoring, the ReDoS example, `AppError`, the error middleware, Express 5 async, CORS, rate limits). **You do not retype that.** This part is different: **live demonstrations** that let students *see* what validation rejects, how a bad regex freezes a process, what a client sees when something breaks, what CORS really does, and what a rate limit looks like.

**The rule of this part: never type in silence.** Code is typed in small **chunks**. Before each chunk, say what you are about to write and why. While you type, name every piece out loud. The italic text under each chunk is what to say **while your fingers are typing**.

| You see | It means |
|---|---|
| **GOAL** | The one thing this demo proves. Say it before you type. |
| **TYPE chunk N** | Code to type, one small piece at a time. Type it, do not paste it. |
| **SAY WHILE TYPING** | Italic words for that chunk. Say them as the code appears. |
| **RUN** | The command to run. |
| **YOU SEE** | What should appear. Times will differ. |
| **EXPLAIN THE RESULT** | What to say after the output appears. |
| **ASK THE ROOM** | A question that makes students predict before you run. |
| **IF A STUDENT ASKS** | A ready answer. |

**Time.** Each demo takes 5 to 9 minutes. Do the **core** ones.

## Before the coding session

- [ ] VS Code open on a new empty folder called `session-06-demos`: `npm init -y`, `npm pkg set type=module`, `npm install express zod cors express-rate-limit`, `npm install -D typescript tsx @types/express @types/node @types/cors`. Copy `tsconfig.json` from session 5.
- [ ] Every demo starts its own server on a free port and calls it itself, so you need one terminal only.
- [ ] The finished copies are in `docs/lecture-scripts/labs/session-06` if you get lost.

## The demos

| # | Demo | Proves | Core |
|---|---|---|---|
| 1 | The schema as a border guard | One schema rejects bad input with clear messages, and gives the type for free | yes |
| 2 | The regex that freezes a server | A dangerous pattern grows exponentially with input size | yes |
| 3 | One error shape | The client always gets the same JSON, and secrets stay in the log | yes |
| 4 | CORS is the browser's rule | The server only sends headers. The browser decides | yes |
| 5 | A limit per client | After N requests, the answer is 429 | yes |

---

## Demo 1 · The schema as a border guard

**GOAL:** *Show that one schema decides what is valid, explains each problem, and also gives us the TypeScript type.*

**VS CODE** Create `schema-lab.ts`.

**THE FINISHED FILE `schema-lab.ts`.** This is where we are going. Keep it open in your notes. Do not read it aloud: the chunks below build it in order.

```ts
import { z } from "zod";

const BookInput = z.object({
  title: z.string().trim().min(1).max(200),
  author: z.string().trim().min(1),
  pages: z.number().int().positive().optional(),
  tags: z.array(z.string()).max(5).default([]),
});

type BookInput = z.infer<typeof BookInput>;

const inputs: unknown[] = [
  { title: "Dune", author: "Frank Herbert", pages: 412 },
  { title: "  Dune  ", author: "Frank Herbert" },
  { title: "", author: 42, pages: -3, color: "red" },
  "not even an object",
];

for (const input of inputs) {
  const result = BookInput.safeParse(input);
  console.log("input :", JSON.stringify(input));
  if (result.success) {
    const book: BookInput = result.data;
    console.log("  OK  ->", JSON.stringify(book));
  } else {
    for (const issue of result.error.issues) {
      console.log(`  BAD -> ${issue.path.join(".") || "(root)"}: ${issue.message}`);
    }
  }
  console.log();
}
```

**TYPE chunk 1**

```ts
import { z } from "zod";

const BookInput = z.object({
  title: z.string().trim().min(1).max(200),
  author: z.string().trim().min(1),
  pages: z.number().int().positive().optional(),
  tags: z.array(z.string()).max(5).default([]),
});
```

**SAY WHILE TYPING**

*Zod is a library for describing what valid data looks like. I describe a book input. It is an object with four fields. Title: a string, trimmed, which means spaces at both ends are removed, at least one character, at most two hundred. Author: a string, trimmed, at least one. Pages: a number, a whole number, and positive, and optional. Tags: a list of strings, at most five, and if it is missing, it defaults to an empty list.*

*Notice how it reads almost like English. This one object replaces all the scattered if statements from the slides.*

**TYPE chunk 2**

```ts
type BookInput = z.infer<typeof BookInput>;
```

**SAY WHILE TYPING**

*And one more line, the magic one. Z dot infer asks Zod: what TypeScript type does this schema produce? The answer becomes the type BookInput. I describe the data once, and I get both the runtime check and the type. They can never disagree.*

**TYPE chunk 3**

```ts
const inputs: unknown[] = [
  { title: "Dune", author: "Frank Herbert", pages: 412 },
  { title: "  Dune  ", author: "Frank Herbert" },
  { title: "", author: 42, pages: -3, color: "red" },
  "not even an object",
];
```

**SAY WHILE TYPING**

*Four test inputs, in a list of unknown, because that is the honest type of anything that comes from outside. The first is perfect. The second has extra spaces around the title and no pages, no tags. The third is a disaster: an empty title, an author that is a number, negative pages, and a field that does not exist, color. And the fourth is not even an object.*

**TYPE chunk 4**

```ts
for (const input of inputs) {
  const result = BookInput.safeParse(input);
  console.log("input :", JSON.stringify(input));
  if (result.success) {
    const book: BookInput = result.data;
    console.log("  OK  ->", JSON.stringify(book));
  } else {
    for (const issue of result.error.issues) {
      console.log(`  BAD -> ${issue.path.join(".") || "(root)"}: ${issue.message}`);
    }
  }
  console.log();
}
```

**SAY WHILE TYPING**

*For each input, I call safe parse. Safe means it does not throw: it returns an object with a success flag. If success is true, result dot data is the cleaned data, and TypeScript knows its type: it is a BookInput. If not, result dot error holds a list of issues, one for each problem. For each issue, I print the path, which field is wrong, and the message. A path that is empty means the problem is the whole value.*

**RUN**

```
npx tsx schema-lab.ts
```

**YOU SEE**

```
input : {"title":"Dune","author":"Frank Herbert","pages":412}
  OK  -> {"title":"Dune","author":"Frank Herbert","pages":412,"tags":[]}

input : {"title":"  Dune  ","author":"Frank Herbert"}
  OK  -> {"title":"Dune","author":"Frank Herbert","tags":[]}

input : {"title":"","author":42,"pages":-3,"color":"red"}
  BAD -> title: Too small: expected string to have >=1 characters
  BAD -> author: Invalid input: expected string, received number
  BAD -> pages: Too small: expected number to be >0

input : "not even an object"
  BAD -> (root): Invalid input: expected object, received string
```

**EXPLAIN THE RESULT**

*The first passed, and look: tags appeared, as an empty list, from the default. The second passed too, and the title was cleaned: the spaces are gone, because of trim. The schema does not only check, it also cleans.*

*The third failed on three fields at once, and each message says which field and why. The extra field, color, was not an error: it was silently dropped. Zod by default ignores unknown fields. The fourth failed at the root: expected an object, received a string.*

*One schema, at the border of the program. Inside, everything can trust the data.*

---

## Demo 2 · The regex that freezes a server

**GOAL:** *Show that a bad regular expression turns a small input into a frozen server: ReDoS.*

**VS CODE** Create `redos.ts`.

**THE FINISHED FILE `redos.ts`.** This is where we are going. Keep it open in your notes. Do not read it aloud: the chunks below build it in order.

```ts
const slow = /^(a+)+$/;
const safe = /^a+$/;

for (const n of [22, 24, 26, 28]) {
  const attack = "a".repeat(n) + "!";

  let t = performance.now();
  slow.test(attack);
  const slowMs = performance.now() - t;

  t = performance.now();
  safe.test(attack);
  const safeMs = performance.now() - t;

  console.log(`n=${n}  (a+)+ took ${slowMs.toFixed(0).padStart(5)} ms   a+ took ${safeMs.toFixed(2)} ms`);
}
```

**TYPE chunk 1**

```ts
const slow = /^(a+)+$/;
const safe = /^a+$/;
```

**SAY WHILE TYPING**

*Two patterns, and both accept the same thing: a string made only of the letter a. The caret anchors the start, and the dollar sign anchors the end. The safe one says: one or more a. The slow one says: one or more groups, each of one or more a. A group of a's, repeated. They look almost the same. One has a plus inside a plus.*

**TYPE chunk 2**

```ts
for (const n of [22, 24, 26, 28]) {
  const attack = "a".repeat(n) + "!";
```

*This chunk leaves a bracket open on purpose. The next chunk closes it. While you type, say: "I will finish this block in a moment."*

**SAY WHILE TYPING**

*The attack input: n letters a, followed by an exclamation mark, which makes the match fail. I try four sizes: twenty-two, twenty-four, twenty-six, twenty-eight. Only a tiny difference between them.*

**TYPE chunk 3**

```ts
  let t = performance.now();
  slow.test(attack);
  const slowMs = performance.now() - t;

  t = performance.now();
  safe.test(attack);
  const safeMs = performance.now() - t;

  console.log(`n=${n}  (a+)+ took ${slowMs.toFixed(0).padStart(5)} ms   a+ took ${safeMs.toFixed(2)} ms`);
}
```

**SAY WHILE TYPING**

*I measure each pattern with performance dot now, which gives time in milliseconds with decimals. I run the slow pattern on the attack, and then the safe one, and print both times. The reason it is slow: because of the failing exclamation mark, the engine tries every possible way to split the a's into groups, and the number of ways doubles with every extra letter.*

**ASK THE ROOM** *Every time I add two letters, how many times slower do you think the slow pattern gets?* Wait.

**RUN**

```
npx tsx redos.ts
```

**YOU SEE** (the first line is noisy; look at the growth)

```
n=22  (a+)+ took   213 ms   a+ took 0.03 ms
n=24  (a+)+ took   137 ms   a+ took 0.03 ms
n=26  (a+)+ took   474 ms   a+ took 0.00 ms
n=28  (a+)+ took  1994 ms   a+ took 0.00 ms
```

**EXPLAIN THE RESULT**

*The safe pattern stays at nothing. The slow pattern: the first two lines are noisy, because the engine is warming up, but then four hundred seventy, then almost two thousand milliseconds. Two more letters, four times slower. Twenty-eight letters: two seconds. Thirty-two letters would take half a minute. Forty: hours.*

*Now remember session two: while this runs, the event loop is blocked. One request with an attack string, thirty characters long, freezes the whole server for every user. That is an attack called ReDoS: regular expression denial of service.*

*How to defend: avoid a plus inside a plus. Limit the input length before using a regex, like our max two hundred on title. And prefer simple patterns, or validation libraries, to home-made regular expressions.*

---

## Demo 3 · One error shape

**GOAL:** *Show that every failure reaches the client in one JSON shape, and that secrets in an error message stay in the server log.*

**VS CODE** Create `errors.ts`.

**THE FINISHED FILE `errors.ts`.** This is where we are going. Keep it open in your notes. Do not read it aloud: the chunks below build it in order.

```ts
import express, { type ErrorRequestHandler } from "express";
import { z } from "zod";

class AppError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
  ) {
    super(message);
  }
}

const app = express();
app.use(express.json());

const Body = z.object({ title: z.string().min(1) });

app.post("/books", (req, res) => {
  const parsed = Body.safeParse(req.body);
  if (!parsed.success) throw new AppError(400, "validation_failed", parsed.error.issues[0].message);
  res.status(201).json(parsed.data);
});

app.get("/missing", () => {
  throw new AppError(404, "not_found", "no such book");
});

app.get("/async-boom", async () => {
  await new Promise((r) => setTimeout(r, 10));
  throw new Error("database exploded: password=hunter2");
});

const onError: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof AppError) {
    res.status(err.status).json({ error: { code: err.code, message: err.message } });
    return;
  }
  if (err.type === "entity.parse.failed") {
    res.status(400).json({ error: { code: "bad_json", message: "request body is not valid JSON" } });
    return;
  }
  console.error("  [server log only]", err.message);
  res.status(500).json({ error: { code: "internal", message: "something went wrong" } });
};
app.use(onError);

const server = app.listen(0, async () => {
  const { port } = server.address() as { port: number };
  const call = async (path: string, init?: RequestInit) => {
    const res = await fetch(`http://localhost:${port}${path}`, init);
    console.log(`${init?.method ?? "GET"} ${path} -> ${res.status} ${await res.text()}`);
  };
  const json = { method: "POST", headers: { "Content-Type": "application/json" } };
  await call("/books", { ...json, body: JSON.stringify({ title: "Dune" }) });
  await call("/books", { ...json, body: JSON.stringify({ title: "" }) });
  await call("/books", { ...json, body: "{ this is not json" });
  await call("/missing");
  await call("/async-boom");
  server.close();
});
```

**TYPE chunk 1**

```ts
import express, { type ErrorRequestHandler } from "express";
import { z } from "zod";

class AppError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
  ) {
    super(message);
  }
}
```

**SAY WHILE TYPING**

*A class for errors we expect. App error extends the normal Error, and adds two things: a status, the HTTP number, and a code, a short machine-readable word. The word public in front of the constructor parameters is a TypeScript shortcut: it declares and stores them in one step. Super of message passes the message to the normal Error.*

**TYPE chunk 2**

```ts
const app = express();
app.use(express.json());

const Body = z.object({ title: z.string().min(1) });
```

**SAY WHILE TYPING**

*The app, with the JSON middleware from last session, and a tiny schema: a body must have a non-empty title.*

**TYPE chunk 3**

```ts
app.post("/books", (req, res) => {
  const parsed = Body.safeParse(req.body);
  if (!parsed.success) throw new AppError(400, "validation_failed", parsed.error.issues[0].message);
  res.status(201).json(parsed.data);
});

app.get("/missing", () => {
  throw new AppError(404, "not_found", "no such book");
});
```

**SAY WHILE TYPING**

*A POST route. It validates the body. If it is not valid, it does not answer: it throws an App error, four hundred, with the first problem as the message. Throws, in a normal function. In Express five, a throw reaches the error handler automatically. And a second route that always throws a four oh four.*

**TYPE chunk 4**

```ts
app.get("/async-boom", async () => {
  await new Promise((r) => setTimeout(r, 10));
  throw new Error("database exploded: password=hunter2");
});
```

**SAY WHILE TYPING**

*A third route, async, and it breaks in an unexpected way: after a short wait, it throws a plain Error, not an App error, and its message contains a secret, a password. This simulates a real bug, for example a database error that includes a connection string. In Express five, a rejected promise from an async handler also goes to the error handler. In version four it would have hung forever.*

**TYPE chunk 5**

```ts
const onError: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof AppError) {
    res.status(err.status).json({ error: { code: err.code, message: err.message } });
    return;
  }
  if (err.type === "entity.parse.failed") {
    res.status(400).json({ error: { code: "bad_json", message: "request body is not valid JSON" } });
    return;
  }
  console.error("  [server log only]", err.message);
  res.status(500).json({ error: { code: "internal", message: "something went wrong" } });
};
app.use(onError);
```

**SAY WHILE TYPING**

*The error middleware. It has four parameters, and that is how Express recognizes it: error, request, response, next. It is registered last. Three cases. If it is one of our App errors, we trust the message, and answer with its status and a JSON with code and message. If it is a broken JSON body, the body parser tags the error, and we answer four hundred bad json. Everything else is a surprise: we log the real message, only on the server, and send the client a general, safe answer: status five hundred, something went wrong. The client never learns the details.*

**TYPE chunk 6**

```ts
const server = app.listen(0, async () => {
  const { port } = server.address() as { port: number };
  const call = async (path: string, init?: RequestInit) => {
    const res = await fetch(`http://localhost:${port}${path}`, init);
    console.log(`${init?.method ?? "GET"} ${path} -> ${res.status} ${await res.text()}`);
  };
  const json = { method: "POST", headers: { "Content-Type": "application/json" } };
  await call("/books", { ...json, body: JSON.stringify({ title: "Dune" }) });
  await call("/books", { ...json, body: JSON.stringify({ title: "" }) });
  await call("/books", { ...json, body: "{ this is not json" });
  await call("/missing");
  await call("/async-boom");
  server.close();
});
```

**SAY WHILE TYPING**

*The script calls itself with five requests. A good book. An empty title. A broken body. A missing route. And the exploding one. The helper call prints the method, the path, the status, and the raw answer. The three dots before json copy the shared options, method and headers, so I do not repeat them.*

**RUN**

```
npx tsx errors.ts
```

**YOU SEE**

```
POST /books -> 201 {"title":"Dune"}
POST /books -> 400 {"error":{"code":"validation_failed","message":"Too small: expected string to have >=1 characters"}}
POST /books -> 400 {"error":{"code":"bad_json","message":"request body is not valid JSON"}}
GET /missing -> 404 {"error":{"code":"not_found","message":"no such book"}}
  [server log only] database exploded: password=hunter2
GET /async-boom -> 500 {"error":{"code":"internal","message":"something went wrong"}}
```

**EXPLAIN THE RESULT**

*Look at the shape: every error is an object with an error key, with a code and a message. Four hundred, four hundred, four oh four, five hundred, same shape. A client needs only one piece of code to handle them all.*

*And look at the line that says server log only: the secret appears there, and only there. The client got something went wrong. That is the rule: tell the client enough to act, and tell the server's log everything.*

**IF A STUDENT ASKS** *"Why not send the real error to the client? It helps debugging."*

*It also helps attackers. Error messages can reveal table names, file paths, and passwords. Debug in the log, not in the response.*

---

## Demo 4 · CORS is the browser's rule

**GOAL:** *Show that the server only sends CORS headers, that the browser decides what to do with them, and what a preflight is.*

**VS CODE** Create `cors-lab.ts`.

**THE FINISHED FILE `cors-lab.ts`.** This is where we are going. Keep it open in your notes. Do not read it aloud: the chunks below build it in order.

```ts
import cors from "cors";
import express from "express";

const app = express();
app.use(cors({ origin: "https://app.example.com" }));
app.get("/books", (_req, res) => res.json([]));

const server = app.listen(0, async () => {
  const { port } = server.address() as { port: number };
  const show = async (label: string, init: RequestInit) => {
    const res = await fetch(`http://localhost:${port}/books`, init);
    console.log(`${label}: ${res.status}`);
    console.log("   access-control-allow-origin :", res.headers.get("access-control-allow-origin"));
    console.log("   access-control-allow-methods:", res.headers.get("access-control-allow-methods"));
  };
  await show("allowed origin ", { headers: { Origin: "https://app.example.com" } });
  await show("other origin   ", { headers: { Origin: "https://evil.example.net" } });
  await show("preflight      ", {
    method: "OPTIONS",
    headers: {
      Origin: "https://app.example.com",
      "Access-Control-Request-Method": "DELETE",
    },
  });
  server.close();
});
```

**TYPE chunk 1**

```ts
import cors from "cors";
import express from "express";

const app = express();
app.use(cors({ origin: "https://app.example.com" }));
app.get("/books", (_req, res) => res.json([]));
```

*This chunk leaves a bracket open on purpose. The next chunk closes it. While you type, say: "I will finish this block in a moment."*

**SAY WHILE TYPING**

*I import the cors package, which is a middleware. I use it with one option: the only origin allowed is https app dot example dot com. That is my pretend front end. Then one route, slash books, which answers with an empty list.*

**TYPE chunk 2**

```ts
const server = app.listen(0, async () => {
  const { port } = server.address() as { port: number };
  const show = async (label: string, init: RequestInit) => {
    const res = await fetch(`http://localhost:${port}/books`, init);
    console.log(`${label}: ${res.status}`);
    console.log("   access-control-allow-origin :", res.headers.get("access-control-allow-origin"));
    console.log("   access-control-allow-methods:", res.headers.get("access-control-allow-methods"));
  };
```

*This chunk leaves a bracket open on purpose. The next chunk closes it. While you type, say: "I will finish this block in a moment."*

**SAY WHILE TYPING**

*The helper show sends a request and prints two response headers: access control allow origin, and access control allow methods. These are the CORS headers. The server sets them, and the browser reads them.*

**TYPE chunk 3**

```ts
  await show("allowed origin ", { headers: { Origin: "https://app.example.com" } });
  await show("other origin   ", { headers: { Origin: "https://evil.example.net" } });
  await show("preflight      ", {
    method: "OPTIONS",
    headers: {
      Origin: "https://app.example.com",
      "Access-Control-Request-Method": "DELETE",
    },
  });
  server.close();
});
```

*This chunk leaves a bracket open on purpose. The next chunk closes it. While you type, say: "I will finish this block in a moment."*

**SAY WHILE TYPING**

*Three requests, and I pretend to be a browser by writing the Origin header myself. First, from the allowed origin. Second, from an evil origin. Third, a preflight: a request with the method OPTIONS, and a header that asks: may I use the method DELETE? Browsers send this automatically before certain requests, to ask permission first.*

**RUN**

```
npx tsx cors-lab.ts
```

**YOU SEE**

```
allowed origin : 200
   access-control-allow-origin : https://app.example.com
   access-control-allow-methods: null
other origin   : 200
   access-control-allow-origin : https://app.example.com
   access-control-allow-methods: null
preflight      : 204
   access-control-allow-origin : https://app.example.com
   access-control-allow-methods: GET,HEAD,PUT,PATCH,POST,DELETE
```

**EXPLAIN THE RESULT**

*Look at the second line. The evil origin got status two hundred. The server answered it! The server did not refuse anything. It only said, in a header: the allowed origin is app dot example dot com. A real browser, running a page from evil dot example dot net, reads that header, sees that it does not match, and refuses to give the answer to the page.*

*That is the point of the title: CORS is the browser's rule, not yours. It protects users in browsers. It does nothing against curl, or against a script on a server. Do not treat CORS as security for your API. Authentication is the security.*

*The third request: the preflight. The server answers with status two hundred four, no content, and a list of allowed methods. The browser reads it, and decides whether to send the real request.*

---

## Demo 5 · A limit per client

**GOAL:** *Show what a rate limit looks like from the client side: the headers, then 429.*

**VS CODE** Create `limit-lab.ts`.

**THE FINISHED FILE `limit-lab.ts`.** This is where we are going. Keep it open in your notes. Do not read it aloud: the chunks below build it in order.

```ts
import express from "express";
import { rateLimit } from "express-rate-limit";

const app = express();
app.use(rateLimit({ windowMs: 60_000, limit: 3, standardHeaders: "draft-7", legacyHeaders: false }));
app.get("/ping", (_req, res) => res.json({ pong: true }));

const server = app.listen(0, async () => {
  const { port } = server.address() as { port: number };
  for (let i = 1; i <= 5; i++) {
    const res = await fetch(`http://localhost:${port}/ping`);
    console.log(`request ${i} -> ${res.status}   ratelimit: ${res.headers.get("ratelimit")}`);
  }
  server.close();
});
```

**TYPE chunk 1**

```ts
import express from "express";
import { rateLimit } from "express-rate-limit";

const app = express();
app.use(rateLimit({ windowMs: 60_000, limit: 3, standardHeaders: "draft-7", legacyHeaders: false }));
app.get("/ping", (_req, res) => res.json({ pong: true }));
```

**SAY WHILE TYPING**

*The express rate limit package. I register it as a middleware for all routes, with options. Window ms: the length of the window, sixty thousand milliseconds, one minute. Limit: three requests per client in a window. I choose three so we can hit the limit quickly in a demo; a real API might allow hundreds. Standard headers draft seven means: tell the client how many requests it has left, with the standard header. Legacy headers false turns off the old, non-standard ones. Then a simple route, slash ping.*

**TYPE chunk 2**

```ts
const server = app.listen(0, async () => {
  const { port } = server.address() as { port: number };
  for (let i = 1; i <= 5; i++) {
    const res = await fetch(`http://localhost:${port}/ping`);
    console.log(`request ${i} -> ${res.status}   ratelimit: ${res.headers.get("ratelimit")}`);
  }
  server.close();
});
```

**SAY WHILE TYPING**

*The script calls the route five times in a row. For each, I print the status and the ratelimit header. After three, what should happen?*

**RUN**

```
npx tsx limit-lab.ts
```

**YOU SEE**

```
request 1 -> 200   ratelimit: limit=3, remaining=2, reset=60
request 2 -> 200   ratelimit: limit=3, remaining=1, reset=60
request 3 -> 200   ratelimit: limit=3, remaining=0, reset=60
request 4 -> 429   ratelimit: limit=3, remaining=0, reset=60
request 5 -> 429   ratelimit: limit=3, remaining=0, reset=60
```

**EXPLAIN THE RESULT**

*The header counts down: remaining two, one, zero. A well-behaved client can read it and slow down. On the fourth request, the answer is status four twenty-nine: too many requests. The server did not even run my route. The reset value says: in sixty seconds the counter starts again.*

*Rate limits protect your server from a flood, and, most importantly, in session eight, they protect the login route from password guessing. The limit is per client, usually per IP address.*

---

## After the demos

- [ ] Go back to the deck and show the homework and checkpoint slides. The words are at the end of the presentation script.

## If it goes wrong

| Problem | What to do |
|---|---|
| The ReDoS numbers do not double | The first lines are noisy. Say: *"Look at the last two lines. The growth is the point."* If your computer is very fast, use `[24, 26, 28, 30]`, but never above 30. |
| `Cannot find module 'zod'` | `npm install zod` in the demo folder. |
| `cors-lab` shows `null` for allow-methods on the first two | That is correct. Only a preflight returns the methods. |
| Rate limit shows different numbers | The package version may print the header slightly differently. The pattern is the same: remaining goes down, then 429. |
| You blank | *"Let me read the next point from my notes."* |
