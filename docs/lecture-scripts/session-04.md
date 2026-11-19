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
| **WALK THROUGH THE CODE** | After you type code, explain it line by line. The explanation is in italics. **Never skip this.** |
| **DEEP DIVE · CORE** | A deeper explanation of the topic. Say it. |
| **DEEP DIVE · IF TIME** | An even deeper layer. Say it only if you are on schedule. |
| **IF A STUDENT ASKS** | A ready answer to a common question. |
| **ASK** | Ask the room, then count to five in your head. |

**Time warning.** With the deep dives this fills the whole 90 minutes. Drop the **IF TIME** blocks when you are behind.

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

If you fall behind: drop every **IF TIME** block, then say the file export instead of showing it.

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

**DEEP DIVE · CORE** *Let me explain what HTTP is, from the beginning.*

*Two programs on different computers need to talk. One asks for something, and the other answers. The asking program is called the client. The answering program is called the server. Your browser is a client. Your Node program is a server.*

*HTTP is the agreement about how to ask and how to answer. It stands for hypertext transfer protocol. A protocol is just an agreed way of speaking, like a language, with grammar rules.*

*It runs on top of another layer called TCP, which delivers bytes reliably between two computers. The client connects to a computer by its address, and to a program on that computer by a port number. A port is like an apartment number in a building: the address finds the building, the port finds the apartment. HTTP normally uses port eighty, and its secure version, HTTPS, uses port four hundred forty-three. In development we use a port like three thousand.*

*The name localhost means: this same computer. When your browser opens localhost, colon, three thousand, it connects to a program on your own computer, listening on port three thousand.*

*One more important property: HTTP is stateless. Every request stands alone. The server does not remember the previous request. If you want it to remember who you are, the client has to send something each time, like a token. We do that in session eight.*

## SLIDE 6 · A request, part by part

*Here is a real request.*

**CLICK** *The first line is the request line. The method, the path, and the version. Post, slash books, HTTP one point one.*

**CLICK** *Then headers. How the request describes itself. The host. The content type. The content length.*

**CLICK** *A blank line ends the headers.*

**CLICK** *And then the body. Here it is JSON. Title, Dune.*

**CLICK** *And the response has the same shape. A status line, headers, a blank line, a body.*

*This demystifies more than any diagram.*

**DEEP DIVE · CORE** *Let us read the request word by word.*

*Post. This is the method. It says what the client wants to do. Get means read. Post means create. We will list them soon.*

*Slash books. This is the path: which resource the client is talking about. It is the part of the address after the host name.*

*HTTP one point one. The version of the protocol. One point one is the classic text version, and it is what we use.*

*Host, localhost three thousand. A header that says which server the client thinks it is talking to. One computer can host many websites, and this header tells it which one.*

*Content type, application slash JSON. A header that describes the body: it is JSON text.*

*Content length, twenty-one. A header with the size of the body in bytes. The server knows how many bytes to expect.*

*Then a blank line. This is how the protocol marks the end of the headers and the start of the body. Every line in the header part ends with two special characters, a carriage return and a line feed, and the blank line is just two of them in a row.*

*Then the body: the actual data. Here it is a small JSON object.*

*The response has the same shape. The first line is the status line: the version, a status code like two hundred one, and a short phrase, created. Then headers. Then a blank line. Then the body.*

## SLIDE 7 · Headers describe themselves

*Headers describe the request and the response.*

*Content type says what the body is. For us, application slash JSON. Content length says how many bytes. And authorization says who is asking. That is a preview. We use it in session eight.*

**CLICK** *And this is where your CS534 lectures meet this one. The fetch call you write in the browser produces exactly the request that is about to arrive here. Their AJAX lectures meet the other side of the wire.*

**DEEP DIVE · CORE** *Headers are a list of names and values. There are dozens of standard ones. The few you will meet most:*

*Content type tells the receiver how to read the body. If a server sends JSON but forgets to say so, the client may treat it as plain text and fail to parse it. That is a very common beginner bug.*

*Content length lets the receiver know when the body is complete.*

*Authorization carries credentials, for example a token. We will use it in session eight.*

*Accept tells the server which formats the client can read. User agent says which program is the client, like a browser name. And Set cookie and cookie are how browsers keep small pieces of state, which we mention but do not build.*

*Header names are not case sensitive. Content dash Type and content dash type are the same header. Node gives you the incoming names in lower case.*

## SLIDE 8 · The answer has a number

*Status codes. The answer has a number.*

**CLICK** *Two hundreds: it worked. Two hundred, created, no content.*

**CLICK** *Four hundreds: the client's fault. Bad request. Who are you. Not allowed. Not found. Wrong method. Conflict. Too many.*

**CLICK** *Five hundreds: the server's fault.*

**CLICK** *And the most common sin: a two hundred with an error inside the body. Do not do this.*

**DEEP DIVE · CORE** *The first digit is the family. One hundreds are informational, and you almost never meet them. Two hundreds mean success. Three hundreds mean redirection: go somewhere else. Four hundreds mean the client made a mistake. Five hundreds mean the server made a mistake.*

*Why does the number matter so much? Because clients read the number before anything else. A browser, a mobile app, a monitoring tool: they all use the status code to decide what to do. If you send two hundred with an error message in the body, every tool thinks it worked. If something breaks, nobody finds out. That is why putting an error inside a two hundred is the most common REST sin.*

## SLIDE 9 · The eleven that matter

*Here are the eleven, in a table. You will use all of them by session eight. I name them now so they are familiar when they arrive.*

*Two hundred, okay. Two oh one, created. Two oh four, no content, for a delete. Four hundred, bad request. Four oh one, I do not know who you are. Four oh three, I know you, and no. Four oh four, not found. Four oh five, known path, wrong method. Four oh nine, conflict. Four twenty nine, too many requests. Five hundred, the server broke.*

**CLICK** *You do not need to memorise them today.*

**DEEP DIVE · IF TIME** *A few extra details.*

*Two oh one usually comes with a header called Location, which tells the client the address of the new thing. Two oh four means success with no body at all. Four oh five usually comes with an Allow header, listing the methods that are allowed. Four twenty-nine often comes with a Retry after header. Four oh nine means the request conflicts with the current state, for example creating something that already exists.*

*And remember the pair that confuses everyone. Four oh one means: I do not know who you are. It is about identity. Four oh three means: I know who you are, and you are not allowed. It is about permission.*

## SLIDE 15 · "Where is req.body?"

*A question. Where is req dot body?*

**ASK** Wait.

**CLICK** *Nowhere.*

**CLICK** *Somebody has to assemble it. Today, that somebody is you.*

**DEEP DIVE · CORE** *Why is there no req dot body?*

*Because the body is not one piece. It travels over the network in chunks. When the server receives the request, it may only have the first line and the headers. The body might still be arriving. Node does not wait for it, because that would block everything. It gives you the request as a stream, which you learned about last time, and you read the chunks as they come.*

*Req is a readable stream. So you can use for await to read the chunks, join them into one block of bytes, turn that into text, and then parse the text. That is what we do today. Next session, a library does it for us, and gives us a ready req dot body.*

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

**WALK THROUGH THE CODE**

*Line one imports the http module from Node. It is built in. You do not install it.*

*Line three. Http dot create server creates a server object. I give it a function, called the request listener. Node calls this function once for every request that arrives. It gives the function two objects.*

*Req is the incoming request. It is a readable stream, and it has properties like method, which is the word get or post, url, which is the path and query, and headers, an object with all the headers.*

*Res is the response that I will send back. It is a writable stream. I build the answer by calling methods on it.*

*Line four. Res dot set header sets one header. I say the content type is application slash JSON, so the client knows to read the body as JSON.*

*Line five. Res dot end finishes the response, and sends the given text as the body. JSON dot stringify turns the object, hello world, into the text of JSON. Remember: the network carries text, so I must convert my object to text myself.*

*Line eight. Server dot listen starts the server. It tells the operating system: this program wants to receive connections on port three thousand. The second argument runs when the server is ready, and prints the address.*

*Eight lines, and you have a real web server. And every request, from any program, runs the same function.*

**RUN** in terminal one

```
node src/server.js
```

**YOU SEE** `http://localhost:3000`

**CLICK** *Req is a readable stream. The body arrives in pieces.*

**CLICK** *Res is a writable stream. You can pipe a file straight into it. This is session three again, from the other end.*

**DEEP DIVE · IF TIME** *Why does the server keep running?*

*Because it is waiting for connections, and as we learned in session two, a program ends only when there is nothing left to wait for. Listening is something to wait for, so the process stays alive. The event loop sits idle, using no processor, until a request arrives.*

## SLIDE 11 · Read the wire with curl -v

**DO:** Open Thunder Client, send `GET http://localhost:3000`, and read every response header aloud.

*Thunder Client shows me the answer. Read the headers with me. Content type, application slash JSON. And so on.*

*You will see headers I did not set: a date, a connection header, and maybe a keep alive and a content length or transfer encoding. Node adds some sensible ones automatically.*

**RUN** in terminal two (on Windows PowerShell use `curl.exe`)

```
curl -v http://localhost:3000
```

**WALK THROUGH THE CODE**

*Curl is a command line program that sends HTTP requests. The dash v flag means verbose: show me everything that happens, including the request itself.*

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

*Look at the first line: get, slash, HTTP one point one. That is the request line we saw. The last line is the body.*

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

**WALK THROUGH THE CODE**

*The imports. Http and path, and my own store from session three, with its full file name.*

*Line five creates the store. It points at data slash books dot json, built from the folder of this file, with two dots to go one level up out of src, as we learned about paths. This is exactly the store.js we built last time, and it reads and writes a JSON file.*

*The send helper. Instead of repeating three lines in every route, I write them once. Send takes the response, a status number, and a body. Res dot write head sets the status code and the headers in one go. Then res dot end sends the body, converted to JSON text.*

*Now the handler. It is async, because I will use await. Each if is a route.*

*First route: if the method is get, and the url is slash health, answer two hundred with an object saying status ok. Notice the word return. Return ends the handler function right there, so no later code can answer again. This is important, and we will see why in a few minutes.*

*Second route: get slash books. I await store dot read all, which gives the array of books, and I send it with two hundred.*

*Third: if the url is a known path, but we got here, it means the method was wrong. For example delete on slash books. The or operator, two vertical bars, means "either of these". So I answer four oh five, method not allowed.*

*Last: anything else is a path I do not know. Four oh four, not found.*

*So the order matters: specific routes first, then the wrong-method case, then the catch-all.*

**DO:** Restart the server (Control and C, then `node src/server.js`).

*Why restart? Node reads the file once at the start. If I change the file, the running server still has the old code. I must stop and start it. Later we will use watch mode.*

**DO:** In Thunder Client send these four requests, one by one:

```
GET    http://localhost:3000/health     -> 200
GET    http://localhost:3000/books      -> 200, three books
DELETE http://localhost:3000/books      -> 405
GET    http://localhost:3000/nope       -> 404
```

**CLICK** *Let the if-chain get ugly. Point at the ugliness.*

*This is already ugly with two routes. Imagine ten. Imagine each one needing to check the body, the headers, and the user. That is next session's problem.*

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

**DEEP DIVE · CORE** *A full web address has several parts. For example, http colon slash slash localhost colon three thousand slash books question mark limit equals two.*

*Http is the protocol, also called the scheme. Localhost is the host. Three thousand is the port. Slash books is the path. And the part after the question mark is the query string: a list of name and value pairs, separated by an ampersand. Limit equals two says: name limit, value two. Two pairs would look like limit equals two ampersand sort equals title.*

*The query string is how a client narrows or modifies a request without changing which resource it asks for. Slash books is the resource, and limit equals two is a refinement.*

*Now an important detail about Node. Req dot url does not contain the whole address. It contains only the path and the query, for example slash books question mark limit equals two. The host is in the Host header. So when we build a URL object, we have to give a base, any base, like http colon slash slash localhost. The base is only needed to make the URL class happy. We only use the parts after it.*

## SLIDE 14 · A query string

**VS CODE** Change the handler. Parse the URL at the top, and use it.

**TYPE** (at the top of the handler)

```js
const url = new URL(req.url, "http://localhost");
```

**WALK THROUGH THE CODE**

*New URL is a built-in class, available everywhere, also in the browser. It takes the text of the address and a base. It gives back an object with ready-made parts.*

*Url dot pathname is only the path, without the query. Slash books. Url dot search params is an object for the query, with methods like get.*

*Why not just compare req dot url? Because req dot url includes the query. If the client asks slash books question mark limit equals two, req dot url is not equal to slash books, and my route would not match. The pathname is clean.*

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

**WALK THROUGH THE CODE**

*I read all the books into a variable, with let, because I may change it.*

*Url dot search params dot get limit returns the value of the limit parameter as a string, or null if the parameter is not there. Always text, never a number.*

*If limit is not null, the client gave one. I convert it to a number with Number. Now I must check it. Number dot is integer returns true only for whole numbers. So the condition says: if it is not a whole number, or it is negative, answer four hundred with a clear message and stop with return.*

*If it is valid, I cut the array. Slice of zero and n returns the first n elements, as a new array.*

*Then I send the books. If no limit was given, I send all of them.*

**DO:** Restart. In Thunder Client:

```
GET http://localhost:3000/books?limit=2     -> two books
GET http://localhost:3000/books             -> all of them
GET http://localhost:3000/books?limit=abc   -> 400
```

**CLICK** *Number of abc is NaN, and NaN flows on into the code as if it were a number. That is an unchecked input. It is a preview of session six.*

*Decide out loud what the server should do. Here it answers four hundred.*

**DEEP DIVE · CORE** *Why is NaN dangerous?*

*NaN means "not a number", and it is a special value of the number type. It is contagious: any calculation with NaN gives NaN. And NaN is not equal to anything, not even itself. If you slice an array with NaN, JavaScript silently treats it as zero. The bug does not crash. It quietly returns the wrong answer.*

*The lesson is bigger than this example. Everything that comes from the outside, a query, a header, a body, is text that a stranger wrote. Convert it, check it, and answer with a clear four hundred when it is wrong. In session six we do this properly with a schema.*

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

**WALK THROUGH THE CODE**

*Read JSON is an async function that takes the request. It returns the parsed body.*

*Line one: an empty array called chunks, where I will collect the pieces.*

*Line two: for await over req. Req is a readable stream, so for await gives me one chunk at a time, waiting for each to arrive. Each chunk is a Buffer, a block of bytes. I push each one into my array.*

*When the loop ends, the whole body has arrived.*

*Line three: Buffer dot concat joins an array of buffers into one big buffer. To string turns those bytes into text, in utf-8. And JSON dot parse turns the text into an object.*

*Note that if the text is not valid JSON, parse throws a syntax error. We must handle that.*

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

**WALK THROUGH THE CODE**

*Let body, with no value yet. Then a try block. I await read JSON, and store the result. If it fails, because the body was broken JSON, the catch block runs. A catch without a variable is allowed when I do not need the error. I answer four hundred, with a clear message, and return.*

*After that, I know the body is valid JSON. I read all the books. I create a new book object. The id is the number of books plus one. The title and the author come from the body. I push the new book into the array, I write the whole array back to the file, and I answer two oh one, created, with the new book as the body.*

*Be honest with the class: this code has problems. It does not check that title and author exist. And the id calculation breaks if you delete a book. We fix those in the next sessions. Today the point is the mechanics.*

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

**WALK THROUGH THE CODE**

*I answer twice. The first send answers the client. The second send tries to answer again, to the same request. That is impossible, because a response has already been sent.*

**DO:** Restart. Call `GET /health` in Thunder Client.

**YOU SEE** the client gets `200`, and then the server prints `ERR_HTTP_HEADERS_SENT` and **dies**.

**CLICK** *Read it: Error ERR HTTP HEADERS SENT. Cannot write headers after they are sent to the client.*

**CLICK** *The client got two hundred. The server process died. One answer per request.*

## SLIDE 19 · ERR_HTTP_HEADERS_SENT

*The first send answers the client normally. The second throws, and the server dies. The client saw success while the server is gone.*

**CLICK** *One request, one response. Every path through the handler must answer exactly once. That is what return send is for.*

**DEEP DIVE · CORE** *Why can you not write headers twice?*

*Remember the shape of a response: status line, headers, blank line, body. Once the headers have been sent over the network, they are gone. You cannot take them back and change them. Calling write head or set header after that is an error, and Node reports it with this code. The error was thrown inside an async handler without anything to catch it, and the process crashed.*

*The practical rule: every path through a handler must end with exactly one response, and the word return in front of the call guarantees that the function stops there. A missing return is the most common cause of this bug.*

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

**WALK THROUGH THE CODE**

*New imports: the stream tools from last session. And a constant with the path of the data file.*

*The new route, get slash export, sends the whole data file to the client.*

*First, I check that the file exists, with stat. If stat throws, because there is no file, the catch answers four oh four with a clear message, and returns.*

*Then I write the head: status two hundred and the content type. Notice I do not use send here, because send also ends the response with a body, and here the body will come from the stream.*

*Finally, pipeline connects a read stream of the file to res. Res is a writable stream. Pipeline reads the file in chunks, writes them to the client, handles backpressure, and ends the response when the file ends. I return it so the handler waits.*

*If the file were two gigabytes, this route would use almost no memory, because of everything we learned last session.*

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

**WALK THROUGH THE CODE**

*Routes is an object that works like a table. Each key is a path, and each value is a list of methods that are allowed there. Slash books allows get and post. Slash health allows only get. The name is in capitals, a convention for a constant table.*

*Match route is a function. It takes a method and a path, and returns a small object that describes the result. It is exported, so other files can use it.*

*Line one inside: look up the path in the table. If the path is not in the table, the value is undefined. The exclamation mark, not allowed, is true, so I return status four oh four.*

*Line two: the path exists. Does the list of allowed methods include this method? Array dot includes answers true or false. If not, return status four oh five.*

*Line three: everything is fine. Return status two hundred, and a route name, made from the method and the path, like "get slash books".*

*Notice: this function never touches the network, a file, or the request object. Same input, always the same output. That is called a pure function. It is easy to understand, and easy to check.*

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

**WALK THROUGH THE CODE**

*I import match route. Then a list of cases, each one a small array of a method and a path. I include the happy ones, and also a wrong method, and an unknown path.*

*Then the interesting line. Cases dot map goes through each case. The function receives the case as an array, and I take it apart right in the parameter list: open bracket, method, comma, path, close bracket. That is called destructuring: it takes the first element and calls it method, and the second and calls it path.*

*For each case I return a new object. Method and path are written once each: when the name of the property is the same as the variable, JavaScript lets you write it only once. Then three dots, and match route of method and path. The three dots are called the spread operator: it copies all the properties of that object into this new object. So each row has the method, the path, and the status and route from match route.*

*Console dot table prints it as a table.*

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

*Hint for the delete route: for status two oh four, call res dot write head with two oh four, then res dot end with no argument. A two oh four response must not have a body.*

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

*Remember: your university courses come first. The homework is extra. If you have a deadline, message me.*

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

## If it goes wrong

| Problem | What to do |
|---|---|
| Port 3000 busy | Stop the old server with Control and C. |
| `curl` prints strange errors on Windows | Use `curl.exe`, or Thunder Client. |
| The server did not restart | Restart it by hand after every change, or run `node --watch src/server.js`. |
| `Cannot find module './store.js'` | Copy `store.js` into `src/` and check the import path. |
| You blank | *"Let me read the next point from my notes."* |
