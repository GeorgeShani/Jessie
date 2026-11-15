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
mascot: "coding|thinking|thinking|thinking|startled|celebrating"
say: "Here is a real request.|The request line.|Headers.|A blank line.|The body.|And the response has the same shape!"
clicks: 5
---

<div class="s-head"><div class="j-kicker">01 · HTTP is text</div><h1 class="j-title">A request, <span class="j-hl">part by part</span></h1></div>

<RawHttp />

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
mascot: "coding|thinking|thinking|startled"
say: "The URL has parts.|pathname and searchParams.|Query values are always text.|Decide what abc should do."
clicks: 3
transition: jump
---

<div class="s-head"><div class="j-kicker">03 · A server by hand</div><h1 class="j-title">The URL has <span class="j-hl">parts</span></h1></div>

<UrlParts />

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
mascot: "thinking|startled|startled"
say: "Send a response twice.|The client sees success…|…and the server process dies."
clicks: 2
transition: jump
---

<div class="s-head"><div class="j-kicker">04 · The failure</div><h1 class="j-title">Answer <span class="j-hl">twice</span></h1></div>

<HeadersSent />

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
