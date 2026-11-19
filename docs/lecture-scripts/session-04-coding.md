# Session 4 coding session: HTTP From Scratch

**Part 2 of session 4. You do this after the presentation ([session-04-presentation.md](session-04-presentation.md)).**

**Pinned sentence:** *There is no req.body. Somebody has to build it.*

---

## What this part is

The presentation already explained the code on the slides (the eight-line server, the routes, the query string, `readJson`, the double answer, the file export, `matchRoute`). **You do not retype that.** This part is different: a few **live demonstrations** that let students *see* HTTP. They talk to a server by hand, look at the raw text, watch status codes, and see a response arrive in pieces.

**The rule of this part: never type in silence.** Code is typed in small **chunks**. Before each chunk, say what you are about to write and why. While you type, name every piece out loud. The italic text under each chunk is what to say **while your fingers are typing**.

| You see | It means |
|---|---|
| **GOAL** | The one thing this demo proves. Say it before you type. |
| **TYPE chunk N** | Code to type, one small piece at a time. Type it, do not paste it. |
| **SAY WHILE TYPING** | Italic words for that chunk. Say them as the code appears. |
| **RUN** | The command to run. |
| **YOU SEE** | What should appear. Dates, times, and numbers will differ. |
| **EXPLAIN THE RESULT** | What to say after the output appears. |
| **ASK THE ROOM** | A question that makes students predict before you run. |
| **IF A STUDENT ASKS** | A ready answer. |

**Time.** Each demo takes 5 to 9 minutes. Do the **core** ones. The others are optional.

## Before the coding session

- [ ] VS Code open on a new empty folder called `session-04-demos`, with `package.json` containing `{ "type": "module" }`. **Two terminals** side by side: one for the server, one for requests. Font size large.
- [ ] Thunder Client open. On Windows PowerShell, type `curl.exe`, not `curl`.
- [ ] Nothing running on port 3000.
- [ ] The finished copies are in `docs/lecture-scripts/labs/session-04` if you get lost.

## The demos

| # | Demo | Proves | Core |
|---|---|---|---|
| 1 | HTTP by hand | HTTP is just text. We speak it over a plain socket | yes |
| 2 | The lab server | One small server we use for the next demos | yes |
| 2a | Echo: what did the client send? | The method, path, query, headers, and body of a real request | yes |
| 2b | Status codes | The client reads the number first | yes |
| 2c | Redirect | A status code plus a header changes where the browser goes | optional |
| 2d | Content types | The same server shows different things depending on `Content-Type` | yes |
| 2e | A response in pieces | A server can send a response slowly, in chunks | yes |
| 3 | A client in code | `fetch` shows status, headers, timeouts, and connection errors | yes |
| 4 | The query string lab | `get`, `getAll`, decoding, and building a query string | optional |

---

## Demo 1 · HTTP by hand

**GOAL:** *Prove that HTTP is plain text. We will write the request ourselves, character by character, over a raw socket, with no HTTP library on the client side.*

**VS CODE** Create `raw-http.js`.

**THE FINISHED FILE `raw-http.js`.** This is where we are going. Keep it open in your notes. Do not read it aloud: the chunks below build it in order.

```js
import http from "node:http";
import net from "node:net";

const server = http.createServer((req, res) => {
  res.setHeader("Content-Type", "text/plain");
  res.end("hello from the server\n");
});

server.listen(3000, () => {
  const socket = net.connect(3000, "localhost");

  socket.write("GET /hello HTTP/1.1\r\n");
  socket.write("Host: localhost\r\n");
  socket.write("Connection: close\r\n");
  socket.write("\r\n");

  let raw = "";
  socket.on("data", (chunk) => (raw += chunk));
  socket.on("end", () => {
    console.log(raw.replaceAll("\r\n", "<CRLF>\n"));
    server.close();
  });
});
```

**TYPE chunk 1**

```js
import http from "node:http";
import net from "node:net";
```

**SAY WHILE TYPING**

*Two built-in modules. Http, for the server side: I will use it to make a normal server. And net, which is much lower level: it gives me a raw connection, a plain pipe between two programs, with no knowledge of HTTP at all. That is how I will play the client.*

**TYPE chunk 2**

```js
const server = http.createServer((req, res) => {
  res.setHeader("Content-Type", "text/plain");
  res.end("hello from the server\n");
});
```

**SAY WHILE TYPING**

*First the server, small, like the one from the slides. For every request, it sets one header, content type text plain, and ends the response with a short text. I do not care about the path or the method. This server answers everything with the same sentence.*

**TYPE chunk 3**

```js
server.listen(3000, () => {
  const socket = net.connect(3000, "localhost");
```

*This chunk leaves a bracket open on purpose. The next chunk closes it. While you type, say: "I will finish this block in a moment."*

**SAY WHILE TYPING**

*I start the server on port three thousand. When it is ready, this function runs. And now the client: net dot connect opens a raw connection to localhost, port three thousand. Notice: this is not fetch, and not a browser. Just a pipe where I can write bytes.*

**TYPE chunk 4**

```js
  socket.write("GET /hello HTTP/1.1\r\n");
  socket.write("Host: localhost\r\n");
  socket.write("Connection: close\r\n");
  socket.write("\r\n");
```

**SAY WHILE TYPING**

*Now I write the request myself. Four writes. The first one is the request line: the method GET, the path slash hello, and the protocol version, HTTP one point one. The second is the Host header: which website do I want, because one computer can host many. The third is a Connection close header, which says: please hang up when you are finished, so my script ends.*

*Each line ends with backslash r backslash n, two special characters: carriage return and line feed. That is the line ending of HTTP. And the fourth write is an empty line: just the line ending. That empty line is the signal: the headers are finished. That is the entire request.*

**TYPE chunk 5**

```js
  let raw = "";
  socket.on("data", (chunk) => (raw += chunk));
  socket.on("end", () => {
    console.log(raw.replaceAll("\r\n", "<CRLF>\n"));
    server.close();
  });
});
```

**SAY WHILE TYPING**

*Now I listen for the answer. Every time data arrives, I add it to a text called raw. When the server closes the connection, the end event fires, and I print everything. But first I replace each line ending, backslash r backslash n, with the word CRLF and a normal new line. That way you can see exactly where each line ends. Then I close my server, so the program finishes.*

**ASK THE ROOM** *I am about to send three lines of text to a web server, by hand. What do you think the answer looks like?* Wait.

**RUN**

```
node raw-http.js
```

**YOU SEE** (the date will differ)

```
HTTP/1.1 200 OK<CRLF>
Content-Type: text/plain<CRLF>
Date: Thu, 19 Nov 2026 14:42:15 GMT<CRLF>
Connection: close<CRLF>
Content-Length: 22<CRLF>
<CRLF>
hello from the server
```

**EXPLAIN THE RESULT**

*The answer has the same shape as the request. The status line: HTTP one point one, two hundred, OK. Headers, each ending with CRLF. An empty line. Then the body, hello from the server.*

*The server added headers I did not set: the date, the connection, the content length of twenty-two bytes. Node did it for me.*

*Remember: HTTP is text. A browser, curl, and Thunder Client all send exactly this kind of text, just nicer.*

**IF A STUDENT ASKS** *"Why does the server need the Host header?"*

*One server computer can host many websites on the same address. The Host header says which one the client wants. HTTP one point one requires it.*

---

## Demo 2 · The lab server

**GOAL:** *One small server with a few endpoints, so the next demos can look at different parts of HTTP. You type it once and leave it running.*

**VS CODE** Create `lab-server.js`.

**THE FINISHED FILE `lab-server.js`.** This is where we are going. Keep it open in your notes. Do not read it aloud: the chunks below build it in order.

```js
import http from "node:http";

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");
  const [, first, second] = url.pathname.split("/");

  if (first === "echo") {
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    res.setHeader("Content-Type", "application/json");
    return res.end(
      JSON.stringify(
        {
          method: req.method,
          path: url.pathname,
          query: Object.fromEntries(url.searchParams),
          headers: req.headers,
          body: Buffer.concat(chunks).toString(),
        },
        null,
        2,
      ),
    );
  }

  if (first === "status") {
    res.writeHead(Number(second) || 200, { "Content-Type": "text/plain" });
    return res.end(`you asked for status ${second}\n`);
  }

  if (first === "delay") {
    await sleep(Number(second) || 1000);
    return res.end(`answered after ${second} ms\n`);
  }

  if (first === "redirect") {
    res.writeHead(302, { Location: "/status/200" });
    return res.end();
  }

  if (first === "html") {
    res.setHeader("Content-Type", "text/html");
    return res.end("<h1>Hello</h1><p>This is <b>HTML</b>.</p>");
  }

  if (first === "chunks") {
    res.setHeader("Content-Type", "text/plain");
    for (let i = 1; i <= 5; i++) {
      res.write(`chunk ${i} at ${new Date().toISOString()}\n`);
      await sleep(500);
    }
    return res.end("the end\n");
  }

  res.writeHead(404, { "Content-Type": "text/plain" });
  res.end("try /echo, /status/404, /delay/2000, /redirect, /html, /chunks\n");
});

server.listen(3000, () => console.log("lab server on http://localhost:3000"));
```

**TYPE chunk 1**

```js
import http from "node:http";

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
```

**SAY WHILE TYPING**

*The http module again, and the sleep helper from session two: a promise that finishes after some milliseconds. I will use it to make slow responses.*

**TYPE chunk 2**

```js
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");
  const [, first, second] = url.pathname.split("/");
```

*This chunk leaves a bracket open on purpose. The next chunk closes it. While you type, say: "I will finish this block in a moment."*

**SAY WHILE TYPING**

*The server, with an async function, so I can use await inside. I build a URL object from req dot url. Remember from the slides: req dot url is only the path and query, so I give a base address as the second argument.*

*Then I split the path on the slash characters. For slash echo slash something, the pieces are: an empty text, then echo, then something. In the destructuring, I leave the first slot empty with a comma, so first is echo, and second is something. That is my router: the first piece chooses the door.*

**TYPE chunk 3**

```js
  if (first === "echo") {
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    res.setHeader("Content-Type", "application/json");
    return res.end(
      JSON.stringify(
        {
          method: req.method,
          path: url.pathname,
          query: Object.fromEntries(url.searchParams),
          headers: req.headers,
          body: Buffer.concat(chunks).toString(),
        },
        null,
        2,
      ),
    );
  }
```

**SAY WHILE TYPING**

*The first door: echo. A mirror of the request. I read the whole body, the same way as the read JSON helper in the slides: the request is a stream, so I loop with for await, collect the chunks, and later join them with Buffer dot concat and make text.*

*Then I answer with JSON, so I set the content type. I send back an object with five things: the method, the path, the query turned into an object with Object dot from entries, all the headers, and the body. The two extra arguments of stringify, null and two, only make it pretty with two spaces of indentation.*

**TYPE chunk 4**

```js
  if (first === "status") {
    res.writeHead(Number(second) || 200, { "Content-Type": "text/plain" });
    return res.end(`you asked for status ${second}\n`);
  }
```

**SAY WHILE TYPING**

*Second door: status. It answers with whatever status code I ask for in the path. Number of second converts the text to a number, and if that gives not a number, or zero, the two vertical bars give two hundred instead. Write head sets the status code and headers together. Then a short text.*

**TYPE chunk 5**

```js
  if (first === "delay") {
    await sleep(Number(second) || 1000);
    return res.end(`answered after ${second} ms\n`);
  }

  if (first === "redirect") {
    res.writeHead(302, { Location: "/status/200" });
    return res.end();
  }
```

**SAY WHILE TYPING**

*Third door: delay. It waits as many milliseconds as the path says, then answers. We will use it to test timeouts.*

*Fourth door: redirect. It answers with status three oh two, found, and a Location header that points to slash status slash two hundred. No body at all.*

**TYPE chunk 6**

```js
  if (first === "html") {
    res.setHeader("Content-Type", "text/html");
    return res.end("<h1>Hello</h1><p>This is <b>HTML</b>.</p>");
  }
```

**SAY WHILE TYPING**

*Fifth door: html. The same kind of answer, but the content type says text slash html, and the body has HTML tags: a heading, a paragraph, and a bold word.*

**TYPE chunk 7**

```js
  if (first === "chunks") {
    res.setHeader("Content-Type", "text/plain");
    for (let i = 1; i <= 5; i++) {
      res.write(`chunk ${i} at ${new Date().toISOString()}\n`);
      await sleep(500);
    }
    return res.end("the end\n");
  }
```

**SAY WHILE TYPING**

*Sixth door: chunks. A response that arrives slowly. I loop five times. Each time, res dot write sends a piece to the client, and keeps the response open, with a timestamp. Then I wait half a second. Only res dot end finishes the response. Normally we call end once. Here, I send five pieces first.*

**TYPE chunk 8**

```js
  res.writeHead(404, { "Content-Type": "text/plain" });
  res.end("try /echo, /status/404, /delay/2000, /redirect, /html, /chunks\n");
});

server.listen(3000, () => console.log("lab server on http://localhost:3000"));
```

**SAY WHILE TYPING**

*If none of the doors matched, the code reaches the bottom: a four oh four with a hint that lists the doors. Then I close the server function, and start listening on port three thousand with a message. Leave this running in terminal one.*

**RUN** in terminal one

```
node lab-server.js
```

**YOU SEE** `lab server on http://localhost:3000`

---

### Demo 2a · Echo: what did the client send?

**GOAL:** *See exactly what a real client sends.*

**SAY BEFORE YOU RUN**

*Now in terminal two, I will use curl, a command line HTTP client, to send a request to the echo door. Watch what I type.*

**RUN** in terminal two (on Windows PowerShell use `curl.exe`)

```
curl -s "http://localhost:3000/echo?limit=2&limit=3" -H "X-Demo: yes" -H "Content-Type: application/json" -d '{"title":"Dune"}'
```

**SAY WHILE TYPING**

*Curl dash s means silent: no progress bar. Then the address, with a query, and I write limit twice on purpose, two and three. Dash H adds a header. I add my own, X dash Demo, and the content type. And dash d sends a body. When there is a body, curl switches to POST by itself.*

**YOU SEE**

```
{
  "method": "POST",
  "path": "/echo",
  "query": {
    "limit": "3"
  },
  "headers": {
    "host": "localhost:3000",
    "user-agent": "curl/8.19.0",
    "accept": "*/*",
    "x-demo": "yes",
    "content-type": "application/json",
    "content-length": "16"
  },
  "body": "{\"title\":\"Dune\"}"
}
```

**EXPLAIN THE RESULT**

*The method is POST. The path is slash echo. The query: I wrote limit twice, two and three, but Object dot from entries keeps only the last one: three. Remember that: repeated names in a query can get lost. The query string demo, later, shows get all.*

*The headers: the host, which I did not write. The user agent, which says curl. Accept, star slash star, meaning: I accept anything. My own X demo header, in lower case: Node lowercases all incoming header names. The content type, and the content length: sixteen, the number of bytes in my JSON body. And the body, exactly as sent.*

**DO:** Now do the same in Thunder Client: a POST to `http://localhost:3000/echo` with a JSON body. Say while you click: *Same protocol, a nicer tool.* Compare the user agent line: it tells the server which program sent the request.

---

### Demo 2b · Status codes

**GOAL:** *Show that the status code is the first thing a client reads.*

**RUN**

```
curl -i http://localhost:3000/status/404
curl -i http://localhost:3000/status/201
curl -i http://localhost:3000/status/418
curl -i http://localhost:3000/status/500
```

**SAY WHILE TYPING**

*Curl dash i prints the status line and the headers, together with the body. I ask the status door for four codes: not found, created, a strange one, and internal server error. Look at the first line of each answer.*

**YOU SEE** each answer starts with `HTTP/1.1 404 Not Found`, `201 Created`, `418 I'm a Teapot`, `500 Internal Server Error`.

**EXPLAIN THE RESULT**

*My server did nothing special. It just wrote the status number I asked for. Node knows the standard phrase for every code: not found, created, internal server error.*

*Four eighteen, I am a teapot, is a joke code from an April Fools' document in nineteen ninety-eight. It exists in the standard list. Clients do not need the words. They read the number.*

---

### Demo 2c · Redirect (optional)

**RUN**

```
curl -i http://localhost:3000/redirect
curl -iL http://localhost:3000/redirect
```

**SAY WHILE TYPING**

*First without following, then with dash L, which means: follow redirects.*

**YOU SEE** the first prints `302 Found` and `Location: /status/200`, with no body. The second ends with `you asked for status 200`.

**EXPLAIN THE RESULT**

*A redirect is only a status code and a header. Three oh two means: the thing is somewhere else. The Location header says where. There is no body at all. A browser follows it automatically, and you never see it. Curl does not, unless you add dash L, which makes a second request to the new place.*

---

### Demo 2d · Content types

**GOAL:** *Show that the same server can send different kinds of content, and the `Content-Type` header tells the client how to read it.*

**DO:** In the browser, open `http://localhost:3000/html`. Then open `http://localhost:3000/status/200`.

**SAY WHILE OPENING**

*First the html door. Then the status door. Look at what the browser does with each.*

**YOU SEE** the first as a formatted page, with a big "Hello" and a bold word. The second as plain text.

**RUN**

```
curl -i http://localhost:3000/html
```

**YOU SEE** `Content-Type: text/html` and the raw `<h1>` tags.

**EXPLAIN THE RESULT**

*The html door sends angle-bracket text. The content type is text slash html. The browser reads that header, and decides: this is a web page, so I will draw it. The status door sends plain text, with the content type text slash plain, and the browser shows it as it is. Curl does not draw anything: it shows the raw text.*

*The bytes were similar. The header changed what the client did. This is why we must always set content type application slash JSON when we send JSON.*

---

### Demo 2e · A response in pieces

**GOAL:** *Show that a response does not have to arrive all at once.*

**RUN** (the dash N turns off curl's buffering, so you see pieces as they come)

```
curl -N http://localhost:3000/chunks
```

**SAY WHILE TYPING**

*Dash N is for no buffering. It tells curl to print every piece the moment it arrives. Watch the screen, and the timestamps.*

**YOU SEE** one line every half a second:

```
chunk 1 at 2026-11-19T14:41:54.141Z
chunk 2 at 2026-11-19T14:41:54.653Z
chunk 3 at 2026-11-19T14:41:55.159Z
chunk 4 at 2026-11-19T14:41:55.668Z
chunk 5 at 2026-11-19T14:41:56.175Z
the end
```

**RUN** (look at the headers)

```
curl -i http://localhost:3000/chunks
```

**YOU SEE** a `Transfer-Encoding: chunked` header and no `Content-Length`.

**EXPLAIN THE RESULT**

*The lines appeared one by one, half a second apart. The client received pieces while the server was still working. Without dash N, curl would wait and print everything at once.*

*Look at the headers: transfer encoding chunked. Because the server does not know the total size in advance, it cannot send a content length. Instead it sends the body in pieces, each with its own size, and a final empty piece to say: finished.*

*Where do we see this in real life? Large downloads. Live logs. And streamed answers, like the file export in the slides, where res is a writable stream. Sessions three and four meet here: a response is a stream.*

---

## Demo 3 · A client in code

**GOAL:** *Write the client side with `fetch`: look at the status, the headers, and the time, and handle a timeout and an unreachable server.*

**VS CODE** Create `client.js`.

**THE FINISHED FILE `client.js`.** This is where we are going. Keep it open in your notes. Do not read it aloud: the chunks below build it in order.

```js
const base = "http://localhost:3000";

async function look(path, options) {
  const started = Date.now();
  const res = await fetch(base + path, options);
  const text = await res.text();
  console.log(`${options?.method ?? "GET"} ${path} -> ${res.status} ${res.statusText} in ${Date.now() - started} ms`);
  console.log("   content-type:", res.headers.get("content-type"));
  console.log("   body:", JSON.stringify(text.slice(0, 40)));
}

await look("/status/404");
await look("/html");
await look("/echo", { method: "POST", body: "hi" });

try {
  await fetch(base + "/delay/3000", { signal: AbortSignal.timeout(500) });
} catch (err) {
  console.log("gave up after 500 ms:", err.name);
}

try {
  await fetch("http://localhost:3999/nothing-here");
} catch (err) {
  console.log("nobody is listening:", err.cause?.code);
}
```

**TYPE chunk 1**

```js
const base = "http://localhost:3000";

async function look(path, options) {
  const started = Date.now();
  const res = await fetch(base + path, options);
  const text = await res.text();
```

*This chunk leaves a bracket open on purpose. The next chunk closes it. While you type, say: "I will finish this block in a moment."*

**SAY WHILE TYPING**

*Fetch is the same function your browser has, and Node has it too. It is the client side of everything we do. I write a helper, look, that takes a path and optional options, such as a method and a body. I remember the start time. I call fetch with the base address plus the path. Fetch gives me a response object as soon as the headers arrive. Then I read the body as text, with await res dot text.*

**TYPE chunk 2**

```js
  console.log(`${options?.method ?? "GET"} ${path} -> ${res.status} ${res.statusText} in ${Date.now() - started} ms`);
  console.log("   content-type:", res.headers.get("content-type"));
  console.log("   body:", JSON.stringify(text.slice(0, 40)));
}
```

**SAY WHILE TYPING**

*Then I print a summary: the method, the path, the status code and its words, and how long it took. Notice the question mark and dot after options: it says, only if options exists. If I give no options, the method is GET, by the two question marks. Next the content type header, with res dot headers dot get. And the first forty characters of the body, with slice, wrapped in stringify so I can see hidden characters.*

**TYPE chunk 3**

```js
await look("/status/404");
await look("/html");
await look("/echo", { method: "POST", body: "hi" });
```

**SAY WHILE TYPING**

*Three requests, one after another. A four oh four. An HTML page. And a POST with a short body.*

**TYPE chunk 4**

```js
try {
  await fetch(base + "/delay/3000", { signal: AbortSignal.timeout(500) });
} catch (err) {
  console.log("gave up after 500 ms:", err.name);
}
```

**SAY WHILE TYPING**

*Now two failures. First, slowness. I call the delay door with three thousand: the server will answer after three seconds. But I pass a signal, with Abort Signal dot timeout of five hundred. That means: if there is no answer in half a second, give up. When fetch gives up it throws, and I catch the error and print its name.*

**TYPE chunk 5**

```js
try {
  await fetch("http://localhost:3999/nothing-here");
} catch (err) {
  console.log("nobody is listening:", err.cause?.code);
}
```

*This chunk leaves a bracket open on purpose. The next chunk closes it. While you type, say: "I will finish this block in a moment."*

**SAY WHILE TYPING**

*Second failure: a request to a port where nobody listens, port three thousand nine hundred ninety-nine. The connection will be refused. Fetch throws a general error, and the real reason is hidden inside its cause, so I print err dot cause dot code, with a question mark in case there is no cause.*

**RUN** (the lab server must still be running in terminal one)

```
node client.js
```

**YOU SEE** (times will differ)

```
GET /status/404 -> 404 Not Found in 68 ms
   content-type: text/plain
   body: "you asked for status 404\n"
GET /html -> 200 OK in 5 ms
   content-type: text/html
   body: "<h1>Hello</h1><p>This is <b>HTML</b>.</p"
POST /echo -> 200 OK in 8 ms
   content-type: application/json
   body: "{\n  \"method\": \"POST\",\n  \"path\": \"/echo\","
gave up after 500 ms: TimeoutError
nobody is listening: ECONNREFUSED
```

**EXPLAIN THE RESULT**

*The four oh four did not throw. A four oh four is still a successful conversation: the server answered. Fetch only throws when it cannot talk at all. So check res dot status or res dot ok yourself.*

*The timeout gave a TimeoutError after half a second: that is how a client protects itself from a slow server. And the refused connection gave E CONN REFUSED: the error you meet when your server is not running.*

---

## Demo 4 · The query string lab (optional)

**GOAL:** *See everything `URLSearchParams` can do, including the repeated-name case.*

**VS CODE** Create `query-lab.js`.

**THE FINISHED FILE `query-lab.js`.** This is where we are going. Keep it open in your notes. Do not read it aloud: the chunks below build it in order.

```js
const url = new URL("http://localhost:3000/books?limit=2&tag=scifi&tag=classic&q=dune%20messiah");

console.log("pathname:       ", url.pathname);
console.log("limit:          ", url.searchParams.get("limit"));
console.log("missing:        ", url.searchParams.get("author"));
console.log("tag (first):    ", url.searchParams.get("tag"));
console.log("tag (all):      ", url.searchParams.getAll("tag"));
console.log("q (decoded):    ", url.searchParams.get("q"));
console.log("has limit:      ", url.searchParams.has("limit"));
console.log("all as an object:", Object.fromEntries(url.searchParams));

const params = new URLSearchParams({ q: "dune & messiah", page: "2" });
console.log("\nbuilt query string:", params.toString());
```

**TYPE chunk 1**

```js
const url = new URL("http://localhost:3000/books?limit=2&tag=scifi&tag=classic&q=dune%20messiah");
```

*This chunk leaves a bracket open on purpose. The next chunk closes it. While you type, say: "I will finish this block in a moment."*

**SAY WHILE TYPING**

*One address, with a query that has four things in it: limit equals two, the tag twice, and a q with percent twenty, which is how a space is written inside an address. I build a URL object from it.*

**TYPE chunk 2**

```js
console.log("pathname:       ", url.pathname);
console.log("limit:          ", url.searchParams.get("limit"));
console.log("missing:        ", url.searchParams.get("author"));
console.log("tag (first):    ", url.searchParams.get("tag"));
console.log("tag (all):      ", url.searchParams.getAll("tag"));
console.log("q (decoded):    ", url.searchParams.get("q"));
console.log("has limit:      ", url.searchParams.has("limit"));
console.log("all as an object:", Object.fromEntries(url.searchParams));
```

**SAY WHILE TYPING**

*Eight prints, each asking the object a different question. Pathname is only the path. Get of limit returns the value, always as text. Get of author asks for something that is not there. Get of tag, when it appears twice. Get all of tag. Get of q, which has the percent sign. Has, which answers true or false. And the whole query turned into an object.*

*Before I run: what will get of author return? And what will get of tag return, when there are two?*

**TYPE chunk 3**

```js
const params = new URLSearchParams({ q: "dune & messiah", page: "2" });
console.log("\nbuilt query string:", params.toString());
```

**SAY WHILE TYPING**

*And the opposite direction: I build a query string from an object, with a space and an ampersand inside a value. To string turns it into text.*

**RUN**

```
node query-lab.js
```

**YOU SEE**

```
pathname:        /books
limit:           2
missing:         null
tag (first):     scifi
tag (all):       [ 'scifi', 'classic' ]
q (decoded):     dune messiah
has limit:       true
all as an object: { limit: '2', tag: 'classic', q: 'dune messiah' }

built query string: q=dune+%26+messiah&page=2
```

**EXPLAIN THE RESULT**

*Get of limit gives the text two, a string. Get of author gives null, because it is not there: that is how I know a parameter was missing.*

*The tag appears twice. Get returns only the first one, scifi. Get all returns both, in a list. If your API accepts repeated names, use get all. The object line shows the trap from the echo demo: turning the whole query into an object keeps only the last tag, classic. One was lost.*

*The percent twenty was decoded into a real space. The library does that for you. And in the other direction, the space became a plus, and the ampersand became percent twenty-six. Without that encoding, the ampersand would look like the separator between two parameters, and break the query.*

---

## After the demos

- [ ] Stop the lab server (Control and C).
- [ ] Go back to the deck and show the homework and checkpoint slides (slides 25 to 29). The words are at the end of the presentation script.
- [ ] Post the TypeScript pre-flight message (install `typescript` and `tsx`) after the session.

## If it goes wrong

| Problem | What to do |
|---|---|
| `EADDRINUSE` | Another server is on port 3000. Stop it with Control and C, or find it and close it. |
| `curl` prints errors on Windows | Use `curl.exe`, or run the same request in Thunder Client. |
| `curl -N` shows everything at once | Use `curl.exe -N`, or open the chunks address in the browser. |
| The quote characters break the `curl -d` command on PowerShell | Use Thunder Client for the echo demo, or use Git Bash. |
| You blank | *"Let me read the next point from my notes."* |
