# Session 4 presentation script: HTTP From Scratch

**Thursday 26 November, 20:00 · up to 90 minutes · the deck: `presentations/sessions/04-http-from-scratch`**
**Pinned sentence:** *There is no req.body. Somebody has to build it.*
> **The pivot.** Everything before this was preparation. From today, one project is built continuously to the end of the series. Say so at the start.

**This is Part 1: the presentation.** You only explain. You show the slides, and where a slide has code, you explain what the code does. You type nothing. The live coding demonstrations come later, in Part 2: [session-04-coding.md](session-04-coding.md).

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

**Order of the day.** 1. Present slides 1 to 24. 2. Do the coding session (Part 2). 3. Finish with slides 25 to 29 (homework, checkpoint).

**Time.** The presentation has no fixed length. With the deep dives it takes roughly 45 to 60 minutes. Drop every **IF TIME** block when you are behind.

## Before the presentation

- [ ] Deck open: `cd presentations`, then `node scripts/run.mjs dev 4`, open the address it prints, press **F** for full screen.
- [ ] Discord: voice channel joined, screen share working, text channel open on a second screen.

## The slides in this part

| Slide | Topic |
|---|---|
| 1 | Cover |
| 2 | What we'll do |
| 3 | Session 3, what to look for |
| 4 | Is HTTP some binary mystery? |
| 5 | From here, one project |
| 6 | A request, part by part |
| 7 | Headers describe themselves |
| 8 | The answer has a number |
| 9 | The eleven that matter |
| 10 | Eight lines, no framework |
| 11 | Read the wire with curl -v |
| 12 | Routes by hand, on purpose |
| 13 | The URL has parts |
| 14 | A query string |
| 15 | Where is req.body? |
| 16 | Build the body yourself |
| 17 | Read a JSON body |
| 18 | Answer twice |
| 19 | ERR_HTTP_HEADERS_SENT |
| 20 | matchRoute, checked by a table |
| 21 | Pull the routing out |
| 22 | The table that checks it |
| 23 | Stream a file as the response |
| 24 | What you wrote by hand |
| 25 | The usual mistakes |
| 26 | One route, three complaints |
| 27 | One more route |
| 28 | Six myths, busted |
| 29 | You made it! Session 4 ✓ |

---

## SLIDE 1 · Cover

**ON THE SLIDE**

- Node.js · JavaScript on the server
- Session 4
- HTTP From Scratch
- Thu 26 Nov · 20:00
- CS534 · optional workshop

*Welcome to session four. Today we build a web server with no framework at all, so that you understand what is happening under every framework you will ever use.*

**CLICK**

Appears:

- There is no req.body. Somebody has to build it.

*The sentence for today: there is no request body. Somebody has to build it. By the end you will know exactly who that somebody is, because it will be you.*

## SLIDE 2 · What we'll do

**ON THE SLIDE**

Jessie's speech bubble: “Welcome back!”

*Welcome back! The plan for today.*

**CLICK**

Appears:

- 1
- HTTP is text
- a request, a response, and nothing else

Jessie's speech bubble: “First: HTTP is just text.”

*First, HTTP itself. It is simpler than it looks: a message you can read, and a message you get back.*

**CLICK**

Appears:

- 2
- Methods and status codes
- what each answer tells the client

Jessie's speech bubble: “Then: a server by hand.”

*Then what the answer's number means.*

**CLICK**

Appears:

- 3
- A server by hand
- http.createServer , the URL, the query string

Jessie's speech bubble: “Then: the body, in pieces.”

*Then a real server, from nothing: how it receives a request and how it reads the address.*

**CLICK**

Appears:

- 4
- The body, and routing
- assemble it yourself; pull the routing out

Jessie's speech bubble: “Then: routing, pulled out.”

*Then the body of a request, which arrives in pieces, and how we organise the routing.*

**CLICK**

Appears:

- 5
- Homework: one more route
- and the list of what annoyed you

Jessie's speech bubble: “And your homework!”

*And the homework: one more route, plus a list of what annoyed you.*

## SLIDE 3 · Session 3, what to look for

**ON THE SLIDE**

- Repositories: node_modules or .env committed?
- Path handling errors, and a store check that touched the real data file .
- A linecount.js that reads the whole file .
- Someone who did the whole thing synchronously : a thirty-second recap of why that matters (session 2).

*A short review of session three. In your repositories I looked for four things. Did someone commit the packages folder or the settings file? Did the path handling go wrong, or did the store check touch the real data? Did the line counter read the whole file? And did anyone do everything synchronously? Those are the four lessons from last time, and these are the places they fail.*

**CLICK**

Appears:

- Only a thirty-second recap. Today is a pivot.

*Only thirty seconds of recap, because today is a turning point.*

## SLIDE 4 · Is HTTP some binary mystery?

**ON THE SLIDE**

Jessie's speech bubble: “Is HTTP a binary mystery?”

*A question. Is HTTP a binary mystery that only experts can read?*

**ASK** *Type yes or no in the chat.* Wait.

**CLICK**

Appears:

- Nope.

Jessie's speech bubble: “Nope!”

*No.*

**CLICK**

Appears:

- It is text: a line, some headers, a blank line, a body. You can read all of it.

Jessie's speech bubble: “It is plain text.”

*It is plain text: a first line, some labelled lines, an empty line, and then the content. You can read all of it with your eyes. Today you will do that.*

## SLIDE 5 · From here, one project

**ON THE SLIDE**

- Everything before this was preparation .
- From today, one project is built continuously to the end of the series: your own API, and the back-end of your CS534 project.
- Today you build the server with no framework , so that next session you know exactly what Express does for you.

*This is the pivot of the series. Everything so far was preparation: how Node works, how it waits, how it handles files. From today there is one project, and you build it step by step until the last session. It is your own API, and it can become the back end of your CS five thirty-four project.*

*Today you build the server without any framework. Why the hard way? So that next week, when Express does it for you, you know exactly what it is doing, and you do not treat it as magic.*

**CLICK**

Appears:

- Pinned sentence: there is no req.body . Somebody has to build it.

*Here is the pinned sentence: there is no request body. Somebody has to build it. Keep it, and we will see why in the second half of today.*

## SLIDE 6 · A request, part by part

**ON THE SLIDE**

- what the client sends

```text
POST /books HTTP/1.1
Host: localhost:3000
Content-Type: application/json
Content-Length: 21
 
{"title":"Dune"}
```

- HTTP is just text.

Jessie's speech bubble: “Here is a real request.”

*Here is a real request, and I want you to see that HTTP is just text. What the client sends has a very regular shape, and the slide will highlight each part. Then the server's answer has almost the same shape.*

**CLICK**

Appears:

- the request line: method, path, version

Jessie's speech bubble: “The request line.”

*The first line says what the client wants: an action, a place, and the version of the protocol. Everything else describes or supports it.*

**CLICK**

Appears:

- headers: how the request describes itself

Jessie's speech bubble: “Headers.”

*Then come labelled lines called headers. Each one gives the server information about the request: where it is going, what kind of content is coming, and how long it is.*

**CLICK**

Appears:

- a blank line ends the headers

Jessie's speech bubble: “A blank line.”

*An empty line separates the headers from the content. It is a tiny detail with a big role: it is how the server knows the description has ended.*

**CLICK**

Appears:

- the body: here, JSON

Jessie's speech bubble: “The body.”

*And then the body: the actual data, here a piece of JSON about a book.*

**CLICK**

Appears:

- what the server answers

```text
HTTP/1.1 201 Created
Content-Type: application/json
 
{"id":4,"title":"Dune"}
```

- Status line, headers, blank line, body: the same shape.

Jessie's speech bubble: “And the response has the same shape!”

*The server's answer is built the same way. A first line with a result, headers, an empty line, and a body. Once you see this shape, every request and every response you meet will be readable.*

## SLIDE 7 · Headers describe themselves

**ON THE SLIDE**

| Header | Says |
|---|---|
| Content-Type | what the body is ( application/json ) |
| Content-Length | how many bytes the body has |
| Authorization | who is asking (a preview: session 8) |

*Headers are how a message describes itself. Three are worth remembering. Content-Type tells the receiver how to interpret the body. Content-Length says how big it is, so the receiver knows when it has everything. And Authorization will carry your identity, which we use in session eight.*

**CLICK**

Appears:

- The fetch() you send from the browser in CS534 produces exactly the request now arriving here . Their AJAX lectures meet the other side of the wire.

*You already create such requests. The fetch call that you write in the browser in CS five thirty-four produces exactly this text, and this session is about the machine that receives it.*

## SLIDE 8 · The answer has a number

**ON THE SLIDE**

Jessie's speech bubble: “Status codes say what happened.”

*The first line of the answer holds a number, and it is the first thing any client reads. The number tells the story before any content arrives.*

**CLICK**

Appears:

- 2xx · it worked
- 200 OK
- 201 Created
- 204 No Content

Jessie's speech bubble: “2xx: it worked.”

*Numbers beginning with two mean success. The client asked, and it worked. Different twos mean different kinds of success: something was returned, something was created, or nothing needs to be returned.*

**CLICK**

Appears:

- 4xx · the client's fault
- 400 Bad Request
- 401 Who are you?
- 403 Not allowed
- 404 Not Found
- 405 Wrong method
- 409 Conflict
- 429 Too many

Jessie's speech bubble: “4xx: the client got it wrong.”

*Numbers beginning with four mean the client did something wrong. A malformed request, no permission, a missing thing, a wrong method, a clash with existing data, or too many requests. These are all the client's responsibility, and the number tells them which one.*

**CLICK**

Appears:

- 5xx · the server's fault
- 500 Server error

Jessie's speech bubble: “5xx: the server broke.”

*Numbers beginning with five mean the server failed. It is our problem, not theirs.*

**CLICK**

Appears:

- The most common sin: 200 with an error inside the body.

Jessie's speech bubble: “Never 200 with an error inside!”

*And the most common sin in beginner APIs: answering success, with the error written inside the content. A client that checks the number would think everything worked. Always let the number tell the truth.*

## SLIDE 9 · The eleven that matter

**ON THE SLIDE**

| Code | Means | You use it when |
|---|---|---|
| 200 | OK | a read worked |
| 201 | Created | a POST made something |
| 204 | No Content | a DELETE worked, nothing to send back |
| 400 | Bad Request | the request is malformed |
| 401 | Unauthorized | I do not know who you are |
| 403 | Forbidden | I know you, and no |
| 404 | Not Found | no such thing, or no such route |
| 405 | Method Not Allowed | known path, wrong method |
| 409 | Conflict | it clashes with what exists |
| 429 | Too Many Requests | slow down |
| 500 | Internal Server Error | the server broke |

*This is the reference table for the eleven codes you will use. I will not walk through every row, because they are meant to be looked up. Memorise the three families, and then the few pairs that people confuse. One: four hundred, the request itself is broken, versus four oh four, the thing does not exist. Two: four oh one, I do not know who you are, versus four oh three, I know you, and you may not. Three: two hundred, something was read, versus two oh one, something was created.*

**CLICK**

Appears:

- You will use all of them by session 8. Name them now so they are familiar when they arrive.

*You will use all of them by session eight. Meeting them now means they will be familiar when they arrive.*

## SLIDE 10 · Eight lines, no framework

**ON THE SLIDE**

- src/server.js

```js
import http from "node:http";

const server = http.createServer((req, res) => {
  res.setHeader("Content-Type", "application/json");
  res.end(JSON.stringify({ hello: "world" }));
});

server.listen(3000);
```

Jessie's speech bubble: “A server in eight lines.”

*This is a complete web server, and it is only eight lines. Let me say what each part does, not word by word.*

*It loads the built-in http module. Then it creates a server and gives it a function. That function is called every time someone makes a request, and it receives two objects: one that describes the request, and one that lets you build the answer. Our function sets one header, saying the content is JSON, and then sends one message and ends. And the last line asks the server to start listening on a port.*

*That is the whole idea of a web server: a function that is called for each request.*

**CLICK**

Appears:

- req is a Readable stream: the body arrives in pieces.

Jessie's speech bubble: “req is a Readable stream.”

*The request object is a readable stream. The body of a request arrives in pieces, which is why session three was needed.*

**CLICK**

Appears:

- res is a Writable stream: you can pipe a file straight into it.

Jessie's speech bubble: “res is a Writable stream.”

*And the response object is a writable stream. You can send a file into it exactly as you sent data into a file last time.*

**CLICK**

Appears:

Jessie's speech bubble: “Session 3 again!”

*So streams again. That is why we spent a whole session on them.*

## SLIDE 11 · Read the wire with curl -v

**ON THE SLIDE**

```text
$ curl -v http://localhost:3000
> GET / HTTP/1.1
> Host: localhost:3000
>
< HTTP/1.1 200 OK
< Content-Type: application/json
< Content-Length: 17
<
{"hello":"world"}
```

*Before we write more code, let me show you a tool for looking at what is really sent over the wire. The curl command with the verbose option prints both sides of a conversation, and marks them so you can tell them apart.*

**CLICK**

Appears:

- Lines starting with > are the request the client sent. Lines starting with < are the response. It is the closest view of the wire you can give. Read every response header aloud.

*The lines with a greater-than sign are what the client sent. The lines with a less-than sign are what the server answered. This is the closest you can get to the real wire, so when we make a mistake, we will look here first. Read the response headers aloud once, and you will start to notice them everywhere.*

**CLICK**

Appears:

- On Windows PowerShell, curl is an alias for something else: type curl.exe. Thunder Client does the same job.

*One trap if you are on Windows: in PowerShell, curl is a nickname for a different command, so type curl dot exe. Or use Thunder Client: it sends the same request and shows the same answer, just without the view of the wire.*

## SLIDE 12 · Routes by hand, on purpose

**ON THE SLIDE**

```js
const store = createStore(path.join(import.meta.dirname, "..", "data", "books.json"));

function send(res, status, body) {
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(body));
}

// inside the handler: an if-chain on req.method and req.url
//   GET  /health -> 200 { status: "ok" }
//   GET  /books  -> 200 await store.readAll()
//   a known path, the wrong method -> 405
//   anything else -> 404
```

*Now we add routes by hand, deliberately the hard way, so we feel the pain that frameworks remove. The code has three ingredients. First, a store that reads our data file. Second, a tiny helper that sends a response with a status and JSON, so we do not repeat those two lines everywhere. And third, as comments, the decision structure inside the handler: look at the method and the path, and choose what to answer.*

*Health check, list books, a wrong method on a known path gives four oh five, and anything else gives four oh four.*

**CLICK**

Appears:

- Let the if -chain get ugly. Point at the ugliness. Name it as next session's problem . Check it: GET /health , GET /books , DELETE /books (405), GET /nope (404).

*Let that chain of conditions get ugly, and then point at the ugliness. It will be next session's problem. Then check the four behaviours: health, books, a wrong method, and an unknown path.*

## SLIDE 13 · The URL has parts

**ON THE SLIDE**

- server.js

```js
const url = new URL(req.url, "http://localhost");
```

- /books ?limit=2

Jessie's speech bubble: “The URL has parts.”

*A request address is not just a string: it has parts. To use them, we build an object from the address. The second argument is only a base, because the server receives just the path and the query, not the full address.*

**CLICK**

Appears:

Jessie's speech bubble: “pathname and searchParams.”

*This object gives you two useful things. The path, which tells you which resource, and the search parameters, which hold the extra options after the question mark.*

**CLICK**

Appears:

- url.pathname → "/books"
- url.searchParams.get("limit") → "2" (always text, or null)

Jessie's speech bubble: “Query values are always text.”

*An important fact: values from the query are always text, or null if they are missing. If someone sends limit equals two, you get the text two, not the number two.*

**CLICK**

Appears:

- ?limit=abc : Number("abc") is NaN. Decide: answer 400 .

Jessie's speech bubble: “Decide what abc should do.”

*And that creates a problem. If the text is not a number, converting it gives not a number, which spreads silently into your code. You must decide: our decision is to answer four hundred.*

## SLIDE 14 · A query string

**ON THE SLIDE**

```js
const url = new URL(req.url, "http://localhost");
let books = await store.readAll();
const limit = url.searchParams.get("limit");
if (limit !== null) {
  const n = Number(limit);
  if (!Number.isInteger(n) || n < 0)
    return send(res, 400, { error: "limit must be a whole number" });
  books = books.slice(0, n);
}
```

*Here is the query string feature, and the logic is a small pattern that you will reuse constantly. Take the data. Look for the option. If it is present, convert it, check it, and if it is invalid, answer with a clear four hundred and stop. Otherwise, apply it, here by cutting the list to the first n books.*

*The check has two conditions: it must be a whole number, and it must not be negative. Either one failing is a client mistake.*

**CLICK**

Appears:

```text
GET /books?limit=2     two books
GET /books             all of them
GET /books?limit=abc   400 limit must be a whole number
```

*Three requests show the three outcomes: limit two gives two books, no limit gives all, and a bad limit gives a four hundred with a clear message.*

**CLICK**

Appears:

- Number("abc") is NaN , and NaN flows on into the code as if it were a number. This is the query-string version of an unchecked input, and a preview of session 6. Decide out loud what the server should do.

*The bad one is the important case. A not-a-number value would have flowed into the slice and produced a strange result without any error. This is a preview of session six, validation. Decide aloud what the server should do with bad input.*

## SLIDE 15 · Where is req.body?

**ON THE SLIDE**

Jessie's speech bubble: “Where is req.body?”

*Now the big question of this session. In the browser you write fetch with a JSON body, and the server receives it. So where is the body on the server?*

**CLICK**

Appears:

- Nowhere.

Jessie's speech bubble: “Nowhere!”

*Nowhere.*

**CLICK**

Appears:

- Somebody has to assemble it. Today, that somebody is you.

Jessie's speech bubble: “The body arrives in pieces.”

*There is no ready-made body. Somebody has to assemble it, and today that is you. The reason is that the body arrives in pieces, and the server must wait for all of them.*

## SLIDE 16 · Build the body yourself

**ON THE SLIDE**

- for await (const chunk of req)

Jessie's speech bubble: “Pieces arrive.”

*Here is how the assembly works. The request is a stream, so we read it with a loop. Each turn of the loop gives us one piece, called a chunk.*

**CLICK**

Appears:

- {"ti
- tle":"Du
- ne"}

Jessie's speech bubble: “Join them.”

*The pieces are arbitrary parts of the text. They can cut anywhere, even in the middle of a word. Notice how the example JSON was broken into three odd fragments.*

**CLICK**

Appears:

- readJson

```js
const text = Buffer.concat(chunks).toString();   // {"title":"Dune"}
```

Jessie's speech bubble: “Then parse.”

*So the first step is to join the pieces into one complete text.*

**CLICK**

Appears:

```js
const text = Buffer.concat(chunks).toString();   // {"title":"Dune"}
return JSON.parse(text);                        // { title: "Dune" }
```

- JSON.parse(chunk) on one piece throws. Parse the whole body.

Jessie's speech bubble: “One chunk is not valid JSON!”

*Only then can we parse it into a real object. And this is the trap: if you try to parse one piece alone, it throws, because a fragment of JSON is not valid JSON. Always parse the assembled body.*

## SLIDE 17 · Read a JSON body

**ON THE SLIDE**

```js
async function readJson(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  return JSON.parse(Buffer.concat(chunks).toString());
}
```

*That whole procedure is one small function, and I want you to appreciate its shape: collect the chunks, join them, parse them. You will use something like it only once in this course, because from next session a library does it for you. But you will know what the library does.*

**CLICK**

Appears:

```js
if (match.route === "POST /books") {
  let body;
  try { body = await readJson(req); }
  catch { return send(res, 400, { error: "body must be valid JSON" }); }
  const books = await store.readAll();
  const book = { id: books.length + 1, title: body.title, author: body.author };
  books.push(book);
  await store.writeAll(books);
  return send(res, 201, book);
}
```

*And this is how a route uses it. The creation route tries to read the body, and if the JSON is invalid, it answers with a four hundred, because that is the client's mistake. Otherwise it builds a new book with the next id and the fields from the body, saves the list, and answers with a two oh one and the created book.*

**CLICK**

Appears:

- Say how much code that took for something so basic. JSON.parse on a single chunk is a bug: parse the assembled body.

*Notice how much code it took for something that sounds so basic. That is the real cost of doing everything by hand, and it is the reason frameworks exist.*

## SLIDE 18 · Answer twice

**ON THE SLIDE**

- GET /health

```text
send(res, 200, { status: "ok" });
send(res, 200, { status: "again" });
```

Jessie's speech bubble: “Send a response twice.”

*Now a failure that every server developer meets. The route answers twice. The first answer is fine. The second tries to send again, after the response is already finished.*

**CLICK**

Appears:

```text
send(res, 200, { status: "ok" });
send(res, 200, { status: "again" });

Error [ERR_HTTP_HEADERS_SENT]: Cannot write headers
after they are sent to the client
```

Jessie's speech bubble: “The client sees success…”

*The second attempt throws an error, saying you cannot write headers after they were sent.*

**CLICK**

Appears:

- The client got 200 . The server process died . One answer per request.

Jessie's speech bubble: “…and the server process dies.”

*And look at the damage: the client already got its two hundred, so it thinks all is well, while the server process crashed. Rule: one request, one answer.*

## SLIDE 19 · ERR_HTTP_HEADERS_SENT

**ON THE SLIDE**

```text
Error [ERR_HTTP_HEADERS_SENT]: Cannot write headers after they are sent to the client
```

- The first send(...) answers the client normally.
- The second one throws, and the server process dies .
- The client saw success while the server is gone.

*Let me explain that error in plain words. The first send finished the conversation. The second send tries to speak after it is over, so Node throws. And since nobody caught the error, the process dies. The user saw success while the server vanished.*

**CLICK**

Appears:

- One request, one response. Every path through the handler must answer exactly once : that is what return send(...) is for.

*The cure is a habit: every path through your handler must answer exactly once. That is why you write return before each send: so the function stops there, and cannot accidentally continue to a second answer.*

## SLIDE 20 · matchRoute, checked by a table

**ON THE SLIDE**

- method
- path
- status
- route

Jessie's speech bubble: “Pull the routing out.”

*Now we organise the routing. The idea is a table that answers one question: for this method and this path, what should happen? The table has the method, the path, the status the router returns, and the route name. We pull this logic out of the server, so it becomes a pure function that we can check on its own.*

**CLICK**

Appears:

- GET
- /health
- 200
- GET /health
- GET
- /books
- 200
- GET /books
- POST
- /books
- 200
- POST /books
- GET
- /export
- 200
- GET /export

Jessie's speech bubble: “A pure function: method and path in.”

*The first rows are the happy cases: known paths with the right methods, each giving two hundred and a route name.*

**CLICK**

Appears:

- DELETE
- 405
- 405
- /nope
- 404
- Add the unknown path and the wrong method , not just the happy path.

Jessie's speech bubble: “Print a table to check it.”

*The interesting rows are the failures: a known path with the wrong method gives four oh five, and an unknown path gives four oh four. A good check covers the unhappy paths too, not only the happy ones.*

## SLIDE 21 · Pull the routing out

**ON THE SLIDE**

```js
// src/routes.js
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

*This is the router. A small object lists, for every known path, which methods it allows. The function receives a method and a path and decides: if the path is not listed, it is a four oh four. If the path is listed but the method is not allowed, it is a four oh five. Otherwise it is fine, and it returns a name for the route.*

*Notice how small and simple it is. And notice that it knows nothing about requests, responses, or servers.*

**CLICK**

Appears:

- A pure function: method and path in, a result out. Logic separated from the server is logic you can check without starting anything.

*That is a pure function: inputs in, a result out. Logic separated from the server can be checked without starting any server. This separation is a habit that pays off all the way to session nine.*

## SLIDE 22 · The table that checks it

**ON THE SLIDE**

```js
const cases = [
  ["GET", "/health"], ["GET", "/books"], ["POST", "/books"], ["DELETE", "/books"],
  ["GET", "/export"], ["POST", "/export"], ["GET", "/nope"], ["PUT", "/health"],
];

console.table(cases.map(([method, path]) => ({ method, path, ...matchRoute(method, path) })));
```

*How do we check it? With a table of cases, including the awkward ones. The checking code lists method and path pairs, and prints a table of what the router decides for each. Reading that printed table is a quick way to see that the router behaves.*

**CLICK**

Appears:

- Includes an unknown path and a wrong method . A table with only happy paths proves little. The server then does const match = matchRoute(req.method, url.pathname) and branches on match.status and match.route .

*The list includes an unknown path and a wrong method. A table of only happy paths proves very little. The server then uses the router's answer to choose what to do.*

**CLICK**

Appears:

- In session 9 this printed table becomes a real test.

*In session nine, this printed table becomes a real automated test.*

## SLIDE 23 · Stream a file as the response

**ON THE SLIDE**

```js
if (match.route === "GET /export") {
  try {
    await stat(dataFile);
  } catch {
    return send(res, 404, { error: "nothing to export yet" });
  }
  res.writeHead(200, { "Content-Type": "application/json" });
  return pipeline(createReadStream(dataFile), res);
}
```

*One more route type: sending a file as the response. First check that the file exists, and if not, answer with a four oh four and a message. Then set the status and the content type. And then connect a read stream of the file to the response with pipeline.*

*This works because the response is a writable stream, so the file flows into it in chunks, without ever being fully in memory. It is session three, seen from the other end.*

**CLICK**

Appears:

- Session 3's stream, the other end : res is a Writable. stat first (404 if missing), set Content-Type , then pipeline . Short on time? Say this step instead of showing it.

*If you are short on time, say this step instead of showing it. The idea matters more than the typing.*

## SLIDE 24 · What you wrote by hand

**ON THE SLIDE**

Jessie's speech bubble: “What did you write by hand today?”

*Let us pause and think: what did you write by hand today?*

**CLICK**

Appears:

- 🧭 Routing: if on method and path

Jessie's speech bubble: “Routing…”

*Routing: deciding what to do based on the method and the path.*

**CLICK**

Appears:

- 📦 The body: chunks, join, parse, handle bad JSON

Jessie's speech bubble: “Reading the body…”

*Reading the body: collecting chunks, joining them, parsing them, and handling bad JSON.*

**CLICK**

Appears:

- 🚦 Status codes and headers, on every single answer

Jessie's speech bubble: “Status codes everywhere. Express is next!”

*And status codes and headers, on every single answer. Every one of these is repetitive, and every one is a place to make a small mistake. Express, next session, takes all three off your hands.*

---

# SHOW THE REST AFTER THE CODING SESSION

*Stop here. Go to Part 2, the coding session. When the demonstrations are done, come back and show the slides below.*

---

## SLIDE 25 · The usual mistakes

**ON THE SLIDE**

| Mistake | Why it hurts | Fix |
|---|---|---|
| expecting req.body | there is none in raw http | assemble the chunks |
| no Content-Type: application/json | the client gets a string and blames the server | set it on every JSON answer |
| 200 with an error in the body | the most common REST sin | a real status: 400, 404, 500 |
| JSON.parse on a chunk | a chunk can cut JSON in half | parse the assembled body |
| Number("abc") flowing on as NaN | an unchecked input | check it, answer 400 |
| a route table with only the happy path | misses the real bugs | add the unknown path and the wrong method |

*These are the mistakes to expect. I would like you to notice the pattern: almost all of them are about trusting input or forgetting to be explicit. Expecting a body that was never assembled. Not setting the content type. Hiding errors in a success status. Parsing a fragment. Letting a not-a-number value flow through. And checking only the happy path. The server is not wrong in these cases, you simply forgot that the web is unreliable.*

## SLIDE 26 · One route, three complaints

**ON THE SLIDE**

- Add one more route to the server, returning JSON with the correct status code and Content-Type . Add it to the matchRoute table and check that the printed table shows it.
- In the README, list the three most annoying things you had to write by hand.
- Install the TypeScript tools (the message after today): next session the project switches to TypeScript.

*Your homework has three small parts. Add one more route to your server, one that returns JSON with the correct status and content type, and add it to the routing table so the printed table shows it. Then write, in your README, the three most annoying things you had to do by hand. And install the TypeScript tools, because next session the project switches to TypeScript.*

**CLICK**

Appears:

- That annoying list is next session's syllabus .

*That list of annoying things is the syllabus of next session. Write it honestly, because Express exists to remove exactly those items.*

## SLIDE 27 · One more route

**ON THE SLIDE**

- One more route: JSON, correct status and Content-Type
- Add it to the matchRoute table and print it
- README: the 3 most annoying things you wrote by hand
- Install the TypeScript tools (message after today)
- Push to your repo
- What does "done" look like? →

Jessie's speech bubble: “Your homework!”

*Here is the checklist. One more route with the right headers. Added to the table and printed. The README list. And the TypeScript tools installed from the message I will post. Then push.*

**CLICK**

Appears:

- ✓

Jessie's speech bubble: “One more route.”

*The route.*

**CLICK**

Appears:

Jessie's speech bubble: “Add it to the table.”

*The table.*

**CLICK**

Appears:

Jessie's speech bubble: “List the three most annoying things.”

*The annoying list.*

**CLICK**

Appears:

Jessie's speech bubble: “Install the TypeScript tools.”

*The tools.*

**CLICK**

Appears:

Jessie's speech bubble: “Push it!”

*Push it.*

**CLICK**

Appears:

- acceptance

```text
$ node src/routes-table.js
GET  /ping    200  GET /ping
GET  /nope    404
POST /ping    405
$ curl -i localhost:3000/ping
HTTP/1.1 200 OK
Content-Type: application/json
```

Jessie's speech bubble: “That is what done looks like.”

*This is what done looks like: the table shows your new route with status two hundred, a wrong method gives four oh five, an unknown path gives four oh four, and a real request returns JSON with the right content type.*

## SLIDE 28 · Six myths, busted

**ON THE SLIDE**

- myth
- “req.body is just there.”
- truth
- Not with raw http. The body arrives in chunks you assemble.
- myth
- “Content-Type does not matter.”
- truth
- Without application/json the client gets text and blames you.
- myth
- “200 with an error inside is fine.”
- truth
- Use a real status: 400, 404, 500. 200 means it worked.
- myth
- “JSON.parse each chunk.”
- truth
- A chunk can cut JSON in half. Parse the whole body.
- myth
- “Number(abc) is a number.”
- truth
- It is NaN, and it flows on. Check query values, answer 400.
- myth
- “My table covers it.”
- truth
- Not if it has only the happy path. Add the unknown path and the wrong method.
- Click to flip the myths →

Jessie's speech bubble: “Think you know?”

*Six myths about today. I will give you a moment to think about each before I show the truth.*

**CLICK**

Appears:

Jessie's speech bubble: “Myth one…”

*The body does not exist until you assemble it.*

**CLICK**

Appears:

Jessie's speech bubble: “Myth two…”

*Without the content type header, the client receives text and blames your server.*

**CLICK**

Appears:

Jessie's speech bubble: “Myth three…”

*Success status with an error inside is not fine. Use a real status.*

**CLICK**

Appears:

Jessie's speech bubble: “Myth four…”

*Never parse a single chunk. Parse the whole body.*

**CLICK**

Appears:

Jessie's speech bubble: “Myth five…”

*Not a number is not a number. It silently spreads, so check query values.*

**CLICK**

Appears:

Jessie's speech bubble: “Six myths, busted!”

*A table with only the happy path does not cover your server. Add the unknown and the wrong.*

## SLIDE 29 · You made it! Session 4 ✓

**ON THE SLIDE**

- Push your server and post it in #homework as S4
- Stuck? Tag me: @Jessie
- Next: Express, in TypeScript

*You made it! Push your server and post it in the homework channel with S four. Next time: Express, in TypeScript. Thank you!*


---

# Questions students often ask

**IF A STUDENT ASKS** *"What is the difference between GET and POST?"*

*Get asks for data and should change nothing. Post sends data to create something new. Get puts its parameters in the address. Post puts them in the body. A get request can be repeated safely. A post repeated twice creates two things.*

**IF A STUDENT ASKS** *"What is an API?"*

*Application programming interface: a way for one program to ask another program for things. A web API is a server that answers HTTP requests with data, usually JSON, instead of web pages. What we are building is a web API.*

**IF A STUDENT ASKS** *"What is JSON, and why not XML?"*

*JSON is a text format for data, based on JavaScript objects. XML is an older format with tags. JSON is shorter and maps directly to objects in almost every language, so it became the standard for web APIs.*

**IF A STUDENT ASKS** *"What is localhost?"*

*A special name that always means this same computer. Its numeric address is one twenty-seven point zero point zero point one. Traffic to localhost never leaves your machine.*

**IF A STUDENT ASKS** *"Why does my port say EADDRINUSE?"*

*Another program is already listening on that port. Often it is the old copy of your server that you forgot to stop. Stop it with Control and C, or choose a different port.*

**IF A STUDENT ASKS** *"What does async do in createServer?"*

*It lets the handler use await. Node does not care whether the handler is async. It calls it for each request. But an error inside an async handler without a try and catch becomes an unhandled rejection, which can crash the server. That is one of the things Express fixes for us.*

**IF A STUDENT ASKS** *"What is a header called Content-Length used for, if I never set it?"*

*Node sets it for you when you use res dot end with a body. It tells the client how many bytes to expect. For streamed responses, Node uses a different mechanism, called chunked transfer encoding, where the server sends the body in pieces and a final empty piece.*

**IF A STUDENT ASKS** *"Is a server a program or a computer?"*

*Both words are used. A server is a program that waits for requests and answers them. The computer it runs on is also often called a server. Here, the server is our Node program.*

---

