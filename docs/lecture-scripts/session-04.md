# Session 4 script: HTTP From Scratch

**Thursday 26 November, 20:00 · up to 90 minutes · the deck: `presentations/sessions/04-http-from-scratch`**

**Pinned sentence:** *There is no req.body. Somebody has to build it.*

> **The pivot.** Everything before this was preparation. From today, one project is built continuously to the end of the series. Say so at the start.

---

## How to read this script

| You see | It means |
|---|---|
| *Text in italics* | **Say this out loud**, word for word. Everything else is an instruction to you. |
| **SLIDE 5** | Go to that slide (number in the bottom right). |
| **CLICK** | Press the right arrow once. |
| **VS CODE** | Switch to VS Code and do the thing described. |
| **TYPE** | Type this code. Do not paste it. |
| **RUN** | Run this command in the terminal. |
| **YOU SEE** | What should appear. |
| **ASK** | Ask the room, then count to five in your head. |

**Rules for nerves.** Short sentences, one breath each. You may read everything.

---

## Before the session (15 minutes before)

- [ ] Deck: `cd presentations`, `node scripts/run.mjs dev 4`, press **F**.
- [ ] VS Code: folder `session-04` with `"type": "module"` in `package.json`. Copy your own `store.js` from session 3 into `src/`. Create `data/books.json` next to it (below). Large font. **Two terminals**: one for the server, one for requests.
- [ ] Thunder Client installed (students use it). On Windows PowerShell type `curl.exe`, not `curl`.
- [ ] A finished copy: `docs/demo/s04`.

`data/books.json`:

```json
[
  { "id": 1, "title": "Dune", "author": "Frank Herbert" },
  { "id": 2, "title": "Neuromancer", "author": "William Gibson" },
  { "id": 3, "title": "Solaris", "author": "Stanislaw Lem" }
]
```

## The map of the 90 minutes

| Minutes | What | Slides | VS Code |
|---|---|---|---|
| 0 to 10 | Review of session 3 | 1 to 5 | student repos |
| 10 to 30 | Concept | 4 to 9, 15 | a raw request with `curl -v` |
| 30 to 36 | A server in eight lines | 10, 11 | yes |
| 36 to 44 | Routes by hand | 12 | yes |
| 44 to 45 | **Pause** | stay put | none |
| 45 to 49 | A query string | 13, 14 | yes |
| 49 to 54 | Reading a JSON body | 16, 17 | yes |
| 54 to 57 | The scripted failure | 18, 19 | yes |
| 57 to 61 | Stream a file as the response | 23 | yes |
| 61 to 65 | Pull the routing out | 20 to 22 | yes |
| 65 to 85 | **Classwork** (you stay quiet) | 26 | none |
| 85 to 90 | Wrap-up | 24, 25, 27 to 30 | `git tag` |

If you fall behind: say the file export instead of showing it.

---

# 0 to 10 minutes · Review

## SLIDE 1 · Cover

*Welcome back. This is session four: HTTP from scratch.*

*The pinned sentence: there is no req dot body. Somebody has to build it. Today, that somebody is you.*

## SLIDE 2 · What we'll do

**CLICK** five times.

**CLICK** *One: HTTP is text. A request, a response, and nothing else.*

**CLICK** *Two: methods and status codes. What each answer tells the client.*

**CLICK** *Three: a server by hand. Create server, the URL, and the query string.*

**CLICK** *Four: the body, and routing. You assemble the body yourself, then pull the routing out.*

**CLICK** *Five: homework. One more route, and a list of what annoyed you.*

## SLIDE 3 · Session 3, what to look for

*A short review of session three.*

*I check repositories for node modules and dot env. I look for path handling errors, tests that touched the real data file, and a line count that reads the whole file.*

*And if someone did the whole thing synchronously, here is a thirty-second recap of why that matters, from session two: a synchronous call blocks the event loop for every user.*

**CLICK** *Only a thirty-second recap. Today is a pivot.*

## SLIDE 5 · The pivot

*Here is the pivot.*

*Everything before today was preparation.*

*From today, one project is built continuously to the end of the series. Your own API. The back-end for your CS534 project.*

*Today you build a server with no framework. So that next session, you know exactly what Express does for you.*

**CLICK** *The pinned sentence again. There is no req dot body. Somebody has to build it.*

---

# 10 to 30 minutes · Concept

## SLIDE 4 · "Is HTTP some binary mystery?"

*A question. Is HTTP some binary mystery?*

**ASK** Wait.

**CLICK** *Nope.*

**CLICK** *It is text. A line, some headers, a blank line, a body. You can read all of it.*

## SLIDE 6 · A request, part by part

*Here is a real request.*

**CLICK** *The first line is the request line. The method, the path, and the version. Post, slash books, HTTP one point one.*

**CLICK** *Then headers. How the request describes itself. The host. The content type. The content length.*

**CLICK** *A blank line ends the headers.*

**CLICK** *And then the body. Here it is JSON. Title, Dune.*

**CLICK** *And the response has the same shape. A status line, headers, a blank line, a body.*

*This demystifies more than any diagram.*

## SLIDE 7 · Headers describe themselves

*Headers describe the request and the response.*

*Content type says what the body is. For us, application slash JSON. Content length says how many bytes. And authorization says who is asking. That is a preview. We use it in session eight.*

**CLICK** *And this is where your CS534 lectures meet this one. The fetch call you write in the browser produces exactly the request that is about to arrive here. Their AJAX lectures meet the other side of the wire.*

## SLIDE 8 · The answer has a number

*Status codes. The answer has a number.*

**CLICK** *Two hundreds: it worked. Two hundred, created, no content.*

**CLICK** *Four hundreds: the client's fault. Bad request. Who are you. Not allowed. Not found. Wrong method. Conflict. Too many.*

**CLICK** *Five hundreds: the server's fault.*

**CLICK** *And the most common sin: a two hundred with an error inside the body. Do not do this.*

## SLIDE 9 · The eleven that matter

*Here are the eleven, in a table. You will use all of them by session eight. I name them now so they are familiar when they arrive.*

*Two hundred, okay. Two oh one, created. Two oh four, no content, for a delete. Four hundred, bad request. Four oh one, I do not know who you are. Four oh three, I know you, and no. Four oh four, not found. Four oh five, known path, wrong method. Four oh nine, conflict. Four twenty nine, too many requests. Five hundred, the server broke.*

**CLICK** *You do not need to memorise them today.*

## SLIDE 15 · "Where is req.body?"

*A question. Where is req dot body?*

**ASK** Wait.

**CLICK** *Nowhere.*

**CLICK** *Somebody has to assemble it. Today, that somebody is you.*

---

# 30 to 36 minutes · A server in eight lines

## SLIDE 10 · Eight lines, no framework

*A server in eight lines.*

**VS CODE** Create `src/server.js`.

**TYPE**

```js
import http from "node:http";

const server = http.createServer((req, res) => {
  res.setHeader("Content-Type", "application/json");
  res.end(JSON.stringify({ hello: "world" }));
});

server.listen(3000, () => console.log("http://localhost:3000"));
```

**RUN** in terminal one

```
node src/server.js
```

**YOU SEE** `http://localhost:3000`

**CLICK** *Req is a readable stream. The body arrives in pieces.*

**CLICK** *Res is a writable stream. You can pipe a file straight into it. This is session three again, from the other end.*

## SLIDE 11 · Read the wire with curl -v

**DO:** Open Thunder Client, send `GET http://localhost:3000`, and read every response header aloud.

*Thunder Client shows me the answer. Read the headers with me. Content type, application slash JSON. And so on.*

**RUN** in terminal two (on Windows PowerShell use `curl.exe`)

```
curl -v http://localhost:3000
```

**YOU SEE**

```
> GET / HTTP/1.1
> Host: localhost:3000
...
< HTTP/1.1 200 OK
< Content-Type: application/json
...
{"hello":"world"}
```

**CLICK** *Lines starting with the greater-than sign are the request the client sent. Lines starting with the less-than sign are the response. It is the closest view of the wire you can give.*

**CLICK** *On Windows PowerShell, curl is an alias for something else. Type curl dot exe. Thunder Client does the same job.*

---

# 36 to 44 minutes · Routes by hand

## SLIDE 12 · Routes by hand, on purpose

*Now I grow the same file into routes. On purpose, the hard way.*

**VS CODE** Replace the top of `src/server.js` and the handler.

**TYPE**

```js
import http from "node:http";
import path from "node:path";
import { createStore } from "./store.js";

const store = createStore(path.join(import.meta.dirname, "..", "data", "books.json"));

function send(res, status, body) {
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(body));
}

const server = http.createServer(async (req, res) => {
  if (req.method === "GET" && req.url === "/health") {
    return send(res, 200, { status: "ok" });
  }
  if (req.method === "GET" && req.url === "/books") {
    return send(res, 200, await store.readAll());
  }
  if (req.url === "/health" || req.url === "/books") {
    return send(res, 405, { error: "method not allowed" });
  }
  return send(res, 404, { error: "not found" });
});

server.listen(3000, () => console.log("http://localhost:3000"));
```

*A small helper, send, so I do not repeat myself. An if-chain on method and URL. A 405 for a known path with the wrong method. A 404 for everything else.*

**DO:** Restart the server (Control and C, then `node src/server.js`).

**DO:** In Thunder Client send these four requests, one by one:

```
GET    http://localhost:3000/health     -> 200
GET    http://localhost:3000/books      -> 200, three books
DELETE http://localhost:3000/books      -> 405
GET    http://localhost:3000/nope       -> 404
```

**CLICK** *Let the if-chain get ugly. Point at the ugliness.*

*This is already ugly with two routes. Imagine ten. That is next session's problem.*

---

# 44 to 45 minutes · Pause

*Two minutes. Questions in the text channel.*

**IF NO QUESTIONS:** *Here is one. Which status code means the path exists, but the method is wrong?* (Answer: 405.)

---

# 45 to 49 minutes · A query string

## SLIDE 13 · The URL has parts

*The URL has parts.*

**CLICK** *This is slash books, question mark, limit equals two. The path, and the query string.*

**CLICK** *In Node: new URL of req dot URL, with a base. Then url dot pathname is slash books. And url dot search params dot get limit is the string two. Always text, or null.*

**CLICK** *And what about limit equals abc? Number of abc is NaN. Decide what the server should do. We answer four hundred.*

## SLIDE 14 · A query string

**VS CODE** Change the handler. Parse the URL at the top, and use it.

**TYPE** (at the top of the handler)

```js
const url = new URL(req.url, "http://localhost");
```

**TYPE** (replace each `req.url === "/books"` with `url.pathname === "/books"`, and the same for `/health`)

**TYPE** (the `GET /books` branch becomes)

```js
  if (req.method === "GET" && url.pathname === "/books") {
    let books = await store.readAll();
    const limit = url.searchParams.get("limit");
    if (limit !== null) {
      const n = Number(limit);
      if (!Number.isInteger(n) || n < 0) {
        return send(res, 400, { error: "limit must be a whole number" });
      }
      books = books.slice(0, n);
    }
    return send(res, 200, books);
  }
```

**DO:** Restart. In Thunder Client:

```
GET http://localhost:3000/books?limit=2     -> two books
GET http://localhost:3000/books             -> all of them
GET http://localhost:3000/books?limit=abc   -> 400
```

**CLICK** *Number of abc is NaN, and NaN flows on into the code as if it were a number. That is an unchecked input. It is a preview of session six.*

*Decide out loud what the server should do. Here it answers four hundred.*

---

# 49 to 54 minutes · Reading a JSON body

## SLIDE 16 · Build the body yourself

*Now the body.*

**CLICK** *The body arrives in pieces. Look: three chunks. The first piece is not even valid JSON.*

**CLICK** *You join them.*

**CLICK** *Only now do you parse.*

*One chunk is not valid JSON. That is a common bug.*

## SLIDE 17 · Read a JSON body

**VS CODE** Add a helper above the server.

**TYPE**

```js
async function readJson(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  return JSON.parse(Buffer.concat(chunks).toString());
}
```

*For await over the request, which is a stream. Collect the chunks. Join them. Then parse.*

**TYPE** (a new branch in the handler, before the 405)

```js
  if (req.method === "POST" && url.pathname === "/books") {
    let body;
    try {
      body = await readJson(req);
    } catch {
      return send(res, 400, { error: "body must be valid JSON" });
    }
    const books = await store.readAll();
    const book = { id: books.length + 1, title: body.title, author: body.author };
    books.push(book);
    await store.writeAll(books);
    return send(res, 201, book);
  }
```

*Read the body inside a try and catch. Bad JSON gets a four hundred. Read the list, add the book, write the list, answer two oh one.*

**DO:** In Thunder Client:

```
POST http://localhost:3000/books
Body (JSON): { "title": "Hyperion", "author": "Dan Simmons" }    -> 201
POST http://localhost:3000/books
Body (text):  { not json                                         -> 400
```

**CLICK** *Say how much code that took, for something so basic.*

*And never parse a single chunk. Parse the assembled body.*

---

# 54 to 57 minutes · The scripted failure

## SLIDE 18 · Answer twice

**VS CODE** In the `GET /health` branch, write `send(...)` twice.

**TYPE**

```js
    send(res, 200, { status: "ok" });
    return send(res, 200, { status: "again" });
```

**DO:** Restart. Call `GET /health` in Thunder Client.

**YOU SEE** the client gets `200`, and then the server prints `ERR_HTTP_HEADERS_SENT` and **dies**.

**CLICK** *Read it: Error ERR HTTP HEADERS SENT. Cannot write headers after they are sent to the client.*

**CLICK** *The client got two hundred. The server process died. One answer per request.*

## SLIDE 19 · ERR_HTTP_HEADERS_SENT

*The first send answers the client normally. The second throws, and the server dies. The client saw success while the server is gone.*

**CLICK** *One request, one response. Every path through the handler must answer exactly once. That is what return send is for.*

**DO:** Remove the second `send(...)`. Restart.

---

# 57 to 61 minutes · Stream a file as the response

## SLIDE 23 · Stream a file as the response

**VS CODE** Add imports at the top.

**TYPE**

```js
import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { pipeline } from "node:stream/promises";

const dataFile = path.join(import.meta.dirname, "..", "data", "books.json");
```

**TYPE** (a new branch)

```js
  if (req.method === "GET" && url.pathname === "/export") {
    try {
      await stat(dataFile);
    } catch {
      return send(res, 404, { error: "nothing to export yet" });
    }
    res.writeHead(200, { "Content-Type": "application/json" });
    return pipeline(createReadStream(dataFile), res);
  }
```

**DO:** Restart. `GET http://localhost:3000/export` in Thunder Client.

**YOU SEE** the file.

**CLICK** *Session three's stream, the other end. Res is a writable. Stat first, 404 if missing, set the content type, then pipeline.*

*If you are short on time, say this step instead of showing it.*

---

# 61 to 65 minutes · Pull the routing out

## SLIDE 20 · matchRoute, checked by a table

*Now pull the routing out.*

**CLICK** *The routes: health, books, export. All two hundred.*

**CLICK** *And the failures: delete on books is 405. Post on export is 405. Nope is 404.*

*Add the unknown path and the wrong method. Not only the happy path.*

## SLIDE 21 · Pull the routing out

**VS CODE** Create `src/routes.js`.

**TYPE**

```js
const ROUTES = {
  "/health": ["GET"],
  "/books": ["GET", "POST"],
  "/export": ["GET"],
};

export function matchRoute(method, path) {
  const allowed = ROUTES[path];
  if (!allowed) return { status: 404 };
  if (!allowed.includes(method)) return { status: 405 };
  return { status: 200, route: `${method} ${path}` };
}
```

**CLICK** *A pure function. Method and path in, a result out. Logic separated from the server is logic you can check without starting anything.*

## SLIDE 22 · The table that checks it

**VS CODE** Create `src/routes-table.js`.

**TYPE**

```js
import { matchRoute } from "./routes.js";

const cases = [
  ["GET", "/health"],
  ["GET", "/books"],
  ["POST", "/books"],
  ["DELETE", "/books"],
  ["GET", "/export"],
  ["POST", "/export"],
  ["GET", "/nope"],
  ["PUT", "/health"],
];

console.table(cases.map(([method, path]) => ({ method, path, ...matchRoute(method, path) })));
```

**RUN**

```
node src/routes-table.js
```

**YOU SEE** a table of eight rows, with statuses 200, 405, and 404.

**CLICK** *It includes an unknown path and a wrong method. A table with only happy paths proves little.*

*The server then does const match equals match route of req dot method and url dot pathname, and branches on match dot status and match dot route.*

**CLICK** *In session nine, this printed table becomes a real test.*

**VS CODE** (optional) Refactor the server to use `matchRoute`. The finished file is at `docs/demo/s04/src/server.js`.

---

# 65 to 85 minutes · Classwork

## SLIDE 26 · Classwork

*Twenty minutes. Two exercises.*

*One: a delete route. Return two oh four with no body. Test it in Thunder Client. Done when the response has no body and status two oh four, not two hundred.*

*Two: a limit parameter on your own get items. Limit equals two returns two. No parameter returns all. Limit equals abc returns four hundred, instead of a crash.*

**DO:** Go quiet. Watch the text channel.

---

# 85 to 90 minutes · Wrap-up

## SLIDE 24 · What you wrote by hand

*Look at what you wrote by hand today.*

**CLICK** *Routing: an if on method and path.*

**CLICK** *The body: chunks, join, parse, handle bad JSON.*

**CLICK** *Status codes and headers, on every single answer.*

*Remember this feeling. This is the annoying list, and it is next session's agenda. Express is next.*

## SLIDE 25 · The usual mistakes

*Mistakes for later. The one I will say aloud: do not return two hundred with an error inside the body. Use a real status.*

## SLIDE 27 · One route, three complaints

*Your homework. About an hour.*

*Add one more route to the server. JSON, correct status, correct content type. Add it to the match route table, and check the printed table shows it.*

*In your README, list the three most annoying things you had to write by hand.*

**CLICK** *That list is next session's syllabus.*

*Also: next session the project switches to TypeScript. I will post a message after today. Please install the tools before Tuesday.*

## SLIDE 28 · Homework (the checklist)

**CLICK** five times: one more route, the match route table, the README list, the TypeScript tools, push.

**CLICK** *This is what done looks like: the printed table, and a curl showing two hundred with the right content type.*

## SLIDE 29 · Six myths, busted (skip if short)

**CLICK** six times.

*Req dot body is just there: not with raw http. Content type does not matter: the client gets text. Two hundred with an error is fine: it is not. Parse each chunk: a chunk can cut JSON in half. Number of abc is a number: it is NaN. My table covers it: not if it has only the happy path.*

## SLIDE 30 · Checkpoint

*You made it. Session four is done.*

*Push your server and post it in the homework channel as S4.*

*Next: Express, in TypeScript. Thank you.*

---

# After the session

**RUN**

```
git tag session-04
git push --tags
```

- [ ] Post the recording and the homework spec.
- [ ] Post the TypeScript pre-flight message (install `typescript`, `tsx`).

## If it goes wrong

| Problem | What to do |
|---|---|
| Port 3000 busy | Stop the old server with Control and C. |
| `curl` prints strange errors on Windows | Use `curl.exe`, or Thunder Client. |
| The server did not restart | Restart it by hand after every change, or run `node --watch src/server.js`. |
| You blank | *"Let me read the next point from my notes."* |
