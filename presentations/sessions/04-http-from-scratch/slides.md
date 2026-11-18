---
theme: ../../theme
title: "Session 4 · HTTP From Scratch"
layout: jessie
mascot: none
clicks: 1
---

<Cover :n="4" title="HTTP From Scratch" when="Thu 26 Nov · 20:00" pinned="There is no req.body. Somebody has to build it." />

---
layout: jessie
mascot: "waving|thinking|coding|thinking|coding|happy"
say: "Welcome back!|First: HTTP is just text.|Then: a server by hand.|Then: the body, in pieces.|Then: routing, pulled out.|And your homework!"
clicks: 5
transition: jump
---

<div class="s-head"><div class="j-kicker">Today · up to 90 minutes</div><h1 class="j-title">What we'll do</h1></div>
<div class="s-agenda">
  <div v-click class="row"><div class="num">1</div><div class="txt">HTTP is text<small>a request, a response, and nothing else</small></div></div>
  <div v-click class="row"><div class="num">2</div><div class="txt">Methods and status codes<small>what each answer tells the client</small></div></div>
  <div v-click class="row"><div class="num">3</div><div class="txt">A server by hand<small><code>http.createServer</code>, the URL, the query string</small></div></div>
  <div v-click class="row"><div class="num">4</div><div class="txt">The body, and routing<small>assemble it yourself; pull the routing out</small></div></div>
  <div v-click class="row"><div class="num">5</div><div class="txt">Homework: one more route<small>and the list of what annoyed you</small></div></div>
</div>

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">Review · 10 minutes</div><h1 class="j-title">Session 3, <span class="j-hl">what to look for</span></h1></div>

<div class="pts">

- Repositories: `node_modules` or `.env` committed?
- **Path handling** errors, and a store check that touched the **real data file**.
- A `linecount.js` that **reads the whole file**.
- Someone who did the whole thing **synchronously**: a thirty-second recap of why that matters (session 2).

</div>

<div v-click class="rule">Only a thirty-second recap. Today is a pivot.</div>


---
layout: jessie
mascot: "thinking|thinking|laughing"
say: "Is HTTP a binary mystery?|Nope!|It is plain text."
clicks: 2
---

<div class="s-question">
  <h1 class="j-title">Is <span class="j-hl">HTTP</span> some binary mystery?</h1>
  <div v-click class="answer j-glitch">Nope.</div>
  <div v-click class="why">It is text: a line, some headers, a blank line, a body. You can read all of it.</div>
</div>

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">The pivot</div><h1 class="j-title">From here, <span class="j-hl">one project</span></h1></div>

<div class="pts">

- Everything before this was **preparation**.
- From today, **one project** is built continuously to the end of the series: your own API, and the back-end of your CS534 project.
- Today you build the server with **no framework**, so that next session you know exactly what Express does for you.

</div>

<div v-click class="rule">Pinned sentence: <b>there is no <code>req.body</code>. Somebody has to build it.</b></div>


---
layout: jessie
mascot: "coding|thinking|thinking|thinking|startled|celebrating"
say: "Here is a real request.|The request line.|Headers.|A blank line.|The body.|And the response has the same shape!"
clicks: 5
---

<div class="s-head"><div class="j-kicker">01 · HTTP is text</div><h1 class="j-title">A request, <span class="j-hl">part by part</span></h1></div>

<RawHttp />

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">01 · HTTP is text</div><h1 class="j-title">Headers describe <span class="j-hl">themselves</span></h1></div>

<div class="tbl">

| Header | Says |
|---|---|
| `Content-Type` | what the body is (`application/json`) |
| `Content-Length` | how many bytes the body has |
| `Authorization` | who is asking (a preview: session 8) |

</div>

<div v-click class="rule">The <code>fetch()</code> you send from the browser in CS534 produces <b>exactly the request now arriving here</b>. Their AJAX lectures meet the other side of the wire.</div>


---
layout: jessie
mascot: "thinking|happy|thinking|startled|laughing"
say: "Status codes say what happened.|2xx: it worked.|4xx: the client got it wrong.|5xx: the server broke.|Never 200 with an error inside!"
clicks: 4
---

<div class="s-head"><div class="j-kicker">02 · Status codes</div><h1 class="j-title">The answer has a <span class="j-hl">number</span></h1></div>

<StatusCodes />

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">02 · Status codes</div><h1 class="j-title">The eleven that <span class="j-hl">matter</span></h1></div>

<div class="tbl sm">

| Code | Means | You use it when |
|---|---|---|
| **200** | OK | a read worked |
| **201** | Created | a POST made something |
| **204** | No Content | a DELETE worked, nothing to send back |
| **400** | Bad Request | the request is malformed |
| **401** | Unauthorized | I do not know who you are |
| **403** | Forbidden | I know you, and no |
| **404** | Not Found | no such thing, or no such route |
| **405** | Method Not Allowed | known path, wrong method |
| **409** | Conflict | it clashes with what exists |
| **429** | Too Many Requests | slow down |
| **500** | Internal Server Error | the server broke |

</div>

<div v-click class="note">You will use all of them by session 8. Name them now so they are familiar when they arrive.</div>


---
layout: jessie
mascot: "coding|thinking|happy|startled"
say: "A server in eight lines.|req is a Readable stream.|res is a Writable stream.|Session 3 again!"
clicks: 3
---

<div class="s-head"><div class="j-kicker">03 · A server by hand</div><h1 class="j-title">Eight lines, <span class="j-hl">no framework</span></h1></div>

<Snippet preset="server" />

<div class="s-note" style="font-size: 28px; color: var(--cream)">
  <p v-click><code>req</code> is a <b>Readable</b> stream: the body arrives in pieces.</p>
  <p v-click><code>res</code> is a <b>Writable</b> stream: you can pipe a file straight into it.</p>
</div>

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">Live build · 1</div><h1 class="j-title">Read the wire with <span class="j-hl">curl -v</span></h1></div>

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

<div v-click class="rule">Lines starting with <code>&gt;</code> are the request the client sent. Lines starting with <code>&lt;</code> are the response. It is the closest view of the wire you can give. <b>Read every response header aloud.</b></div>

<div v-click class="note">On Windows PowerShell, <code>curl</code> is an alias for something else: type <code>curl.exe</code>. Thunder Client does the same job.</div>


---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">Live build · 2</div><h1 class="j-title">Routes by hand, <span class="j-hl">on purpose</span></h1></div>

<div class="tight">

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

</div>

<div v-click class="rule">Let the <code>if</code>-chain get ugly. Point at the ugliness. Name it as <b>next session's problem</b>. Check it: <code>GET /health</code>, <code>GET /books</code>, <code>DELETE /books</code> (405), <code>GET /nope</code> (404).</div>

---
layout: jessie
mascot: "coding|thinking|thinking|startled"
say: "The URL has parts.|pathname and searchParams.|Query values are always text.|Decide what abc should do."
clicks: 3
transition: jump
---

<div class="s-head"><div class="j-kicker">03 · A server by hand</div><h1 class="j-title">The URL has <span class="j-hl">parts</span></h1></div>

<UrlParts />

---
layout: jessie
mascot: none
clicks: 2
---

<div class="s-head"><div class="j-kicker">Live build · 3</div><h1 class="j-title">A <span class="j-hl">query string</span></h1></div>

<div class="tighter">

```js
const url = new URL(req.url, "http://localhost");
// ...
const limit = url.searchParams.get("limit");
if (limit !== null) {
  const n = Number(limit);
  if (!Number.isInteger(n) || n < 0)
    return send(res, 400, { error: "limit must be a whole number" });
  books = books.slice(0, n);
}
```

</div>

<div v-click class="j-term">

```text
GET /books?limit=2     two books
GET /books             all of them
GET /books?limit=abc   400 limit must be a whole number
```

</div>

<div v-click class="rule bad"><code>Number("abc")</code> is <code>NaN</code>, and <code>NaN</code> flows on into the code as if it were a number. This is the query-string version of an unchecked input, and a preview of session 6. Decide out loud what the server should do.</div>


---
layout: jessie
mascot: "thinking|startled|laughing"
say: "Where is req.body?|Nowhere!|The body arrives in pieces."
clicks: 2
---

<div class="s-question">
  <h1 class="j-title">Where is <span class="j-hl">req.body</span>?</h1>
  <div v-click class="answer j-glitch" style="color: var(--red)">Nowhere.</div>
  <div v-click class="why">Somebody has to assemble it. Today, that somebody is you.</div>
</div>

---
layout: jessie
mascot: "coding|startled|thinking|happy"
say: "Pieces arrive.|Join them.|Then parse.|One chunk is not valid JSON!"
clicks: 3
---

<div class="s-head"><div class="j-kicker">04 · The body</div><h1 class="j-title">Build the body <span class="j-hl">yourself</span></h1></div>

<BodyChunks />

---
layout: jessie
mascot: none
clicks: 2
---

<div class="s-head"><div class="j-kicker">Live build · 4</div><h1 class="j-title">Read a JSON <span class="j-hl">body</span></h1></div>

<div class="tighter">

```js
async function readJson(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  return JSON.parse(Buffer.concat(chunks).toString());
}
```

</div>

<div v-click class="tighter">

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

</div>

<div v-click class="rule">Say how much code that took for something so basic. <code>JSON.parse</code> on a single chunk is a bug: parse the <b>assembled</b> body.</div>


---
layout: jessie
mascot: "thinking|startled|startled"
say: "Send a response twice.|The client sees success…|…and the server process dies."
clicks: 2
transition: jump
---

<div class="s-head"><div class="j-kicker">04 · The failure</div><h1 class="j-title">Answer <span class="j-hl">twice</span></h1></div>

<HeadersSent />

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">Live build · 5</div><h1 class="j-title"><span class="j-hl">ERR_HTTP_HEADERS_SENT</span></h1></div>

```text
Error [ERR_HTTP_HEADERS_SENT]: Cannot write headers after they are sent to the client
```

<div class="pts sm">

- The first `send(...)` answers the client normally.
- The second one throws, and the **server process dies**.
- The client saw **success** while the server is gone.

</div>

<div v-click class="rule">One request, one response. Every path through the handler must answer <b>exactly once</b>: that is what <code>return send(...)</code> is for.</div>


---
layout: jessie
mascot: "coding|thinking|happy|startled"
say: "Pull the routing out.|A pure function: method and path in.|Print a table to check it.|Unknown path, wrong method: add them!"
clicks: 2
---

<div class="s-head"><div class="j-kicker">04 · Routing</div><h1 class="j-title"><code class="hwcode">matchRoute</code>, checked by a table</h1></div>

<RouteTable />

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">Live build · 7</div><h1 class="j-title">Pull the routing <span class="j-hl">out</span></h1></div>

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

<div v-click class="note">A pure function: method and path in, a result out. <b>Logic separated from the server is logic you can check without starting anything.</b></div>
---
layout: jessie
mascot: none
clicks: 2
---

<div class="s-head"><div class="j-kicker">Live build · 7</div><h1 class="j-title">The table that <span class="j-hl">checks it</span></h1></div>

```js
const cases = [
  ["GET", "/health"], ["GET", "/books"], ["POST", "/books"], ["DELETE", "/books"],
  ["GET", "/export"], ["POST", "/export"], ["GET", "/nope"], ["PUT", "/health"],
];

console.table(cases.map(([method, path]) => ({ method, path, ...matchRoute(method, path) })));
```

<div v-click class="note">Includes an <b>unknown path</b> and a <b>wrong method</b>. A table with only happy paths proves little. The server then does <code>const match = matchRoute(req.method, url.pathname)</code> and branches on <code>match.status</code> and <code>match.route</code>.</div>

<div v-click class="rule">In session 9 this printed table becomes a real test.</div>

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">Live build · 6</div><h1 class="j-title">Stream a file as the <span class="j-hl">response</span></h1></div>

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

<div v-click class="rule">Session 3's stream, <b>the other end</b>: <code>res</code> is a Writable. <code>stat</code> first (404 if missing), set <code>Content-Type</code>, then <code>pipeline</code>. Short on time? Say this step instead of showing it.</div>


---
layout: jessie
mascot: "thinking|startled|thinking|happy"
say: "What did you write by hand today?|Routing…|Reading the body…|Status codes everywhere. Express is next!"
clicks: 3
---

<div class="s-head"><div class="j-kicker">The pattern</div><h1 class="j-title">What you wrote <span class="j-hl">by hand</span></h1></div>

<div class="s-note" style="font-size: 34px; color: var(--cream); line-height: 1.8">
  <p v-click>🧭 Routing: <code>if</code> on method and path</p>
  <p v-click>📦 The body: chunks, join, parse, handle bad JSON</p>
  <p v-click>🚦 Status codes and headers, on every single answer</p>
</div>

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">Watch out</div><h1 class="j-title">The usual <span class="j-hl">mistakes</span></h1></div>

<div class="tbl sm">

| Mistake | Why it hurts | Fix |
|---|---|---|
| expecting `req.body` | there is none in raw `http` | assemble the chunks |
| no `Content-Type: application/json` | the client gets a string and blames the server | set it on every JSON answer |
| **200 with an error in the body** | the most common REST sin | a real status: 400, 404, 500 |
| `JSON.parse` on a chunk | a chunk can cut JSON in half | parse the assembled body |
| `Number("abc")` flowing on as `NaN` | an unchecked input | check it, answer 400 |
| a route table with only the happy path | misses the real bugs | add the unknown path and the wrong method |

</div>


---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">Classwork · 20 minutes</div><h1 class="j-title">Two <span class="j-hl">exercises</span></h1></div>

<div class="cols">
<div class="pn">

#### A DELETE route

Return **204 with no body**. Test it in Thunder Client (`curl -X DELETE` is the terminal variant).

*Done when the response has no body and status 204, not 200.*

</div>
<div class="pn">

#### A limit parameter

On your `GET /items`: `?limit=2` returns two, no parameter returns all, `?limit=abc` returns **400** instead of a crash.

*Done when all three behave.*

</div>
</div>


---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">Homework · about an hour</div><h1 class="j-title">One route, <span class="j-hl">three complaints</span></h1></div>

<div class="pts">

- Add **one more route** to the server, returning JSON with the correct status code and `Content-Type`. Add it to the `matchRoute` table and check that the printed table shows it.
- In the README, list the **three most annoying things** you had to write by hand.
- Install the **TypeScript tools** (the message after today): next session the project switches to TypeScript.

</div>

<div v-click class="rule">That annoying list is <b>next session's syllabus</b>.</div>


---
layout: jessie
mascot: "coding|coding|coding|coding|coding|coding|happy"
say: "Your homework!|One more route.|Add it to the table.|List the three most annoying things.|Install the TypeScript tools.|Push it!|That is what done looks like."
clicks: 6
---

<div class="s-head"><div class="j-kicker">Homework</div><h1 class="j-title">One more <span class="j-hl">route</span></h1></div>

<Checklist
  :items="[
    'One more route: JSON, correct status and Content-Type',
    'Add it to the matchRoute table and print it',
    'README: the 3 most annoying things you wrote by hand',
    'Install the TypeScript tools (message after today)',
    'Push to your repo',
  ]"
  title="acceptance"
  terminal="$ node src/routes-table.js
GET  /ping    200  GET /ping
GET  /nope    404
POST /ping    405
$ curl -i localhost:3000/ping
HTTP/1.1 200 OK
Content-Type: application/json"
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
    { myth: '“req.body is just there.”', truth: 'Not with raw http. The body arrives in chunks you assemble.' },
    { myth: '“Content-Type does not matter.”', truth: 'Without application/json the client gets text and blames you.' },
    { myth: '“200 with an error inside is fine.”', truth: 'Use a real status: 400, 404, 500. 200 means it worked.' },
    { myth: '“JSON.parse each chunk.”', truth: 'A chunk can cut JSON in half. Parse the whole body.' },
    { myth: '“Number(abc) is a number.”', truth: 'It is NaN, and it flows on. Check query values, answer 400.' },
    { myth: '“My table covers it.”', truth: 'Not if it has only the happy path. Add the unknown path and the wrong method.' },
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
      <h1 class="j-title">You made it! <span class="j-hl">Session 4</span> ✓</h1>
      <ul>
        <li>Push your server and post it in <b>#homework</b> as <code>S4</code></li>
        <li>Stuck? Tag me: <code>@Jessie</code></li>
        <li class="j-green">Next: Express, in TypeScript</li>
      </ul>
    </div>
    <Mascot pose="celebrating" :size="440" />
  </div>
</Finale>
