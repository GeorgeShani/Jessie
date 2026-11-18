---
theme: ../../theme
title: "Session 3 · Files and Streams"
layout: jessie
mascot: none
clicks: 1
---

<Cover :n="3" title="Files and Streams" when="Tue 24 Nov · 20:00" pinned="A stream's memory does not depend on the file's size." />

---
layout: jessie
mascot: "waving|thinking|coding|thinking|happy|coding"
say: "Welcome back!|First: files and paths.|Then: why big files need streams.|Then: pipeline, safely.|Then: your project's storage.|And your homework!"
clicks: 5
transition: jump
---

<div class="s-head"><div class="j-kicker">Today · up to 90 minutes</div><h1 class="j-title">What we'll do</h1></div>
<div class="s-agenda">
  <div v-click class="row"><div class="num">1</div><div class="txt">Files and paths<small><code>fs/promises</code>, <code>path</code>, JSON</small></div></div>
  <div v-click class="row"><div class="num">2</div><div class="txt">Big files and streams<small>memory that stays flat</small></div></div>
  <div v-click class="row"><div class="num">3</div><div class="txt">Four kinds, and <code>pipeline</code><small>backpressure, and errors that close everything</small></div></div>
  <div v-click class="row"><div class="num">4</div><div class="txt"><code>store.js</code><small>your project's storage until session 7</small></div></div>
  <div v-click class="row"><div class="num">5</div><div class="txt">Homework: store, line counter, brief<small>a stream, a store and a project idea</small></div></div>
</div>

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">Review · 10 minutes</div><h1 class="j-title">Session 2, <span class="j-hl">ask why</span></h1></div>

<div class="pts">

- Expect the fix to be **`Promise.all`** and **`allSettled`**. Ask *why* it works before accepting it: some found it by searching, not by reasoning.
- Expect one person who parallelised something that **genuinely had to be sequential**. That is a good discussion: the order mattered, so the speed-up was a bug.

</div>

<div v-click class="rule">If you cannot say what the event loop was doing during the eight seconds, you copied the fix. Say it in one sentence.</div>


---
layout: jessie
mascot: "thinking|thinking|laughing"
say: "Is readFile fine for any file?|Nope!|It holds the whole file in memory."
clicks: 2
---

<div class="s-question">
  <h1 class="j-title">Is <span class="j-hl">readFile</span> fine for any file?</h1>
  <div v-click class="answer j-glitch">Nope.</div>
  <div v-click class="why">It hands you the whole file as one value. Memory grows with the file.</div>
</div>

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">01 · Files and paths</div><h1 class="j-title"><span class="j-hl">fs/promises</span>: the five you need</h1></div>

<div class="tbl">

| Call | Does |
|---|---|
| `readFile(path, "utf-8")` | the whole file as a string |
| `writeFile(path, data)` | create or replace a file |
| `readdir(dir)` | the names inside a folder |
| `stat(path)` | size, type, dates |
| `mkdir(dir, { recursive: true })` | create a folder, and its parents |

</div>

<div v-click class="note">The promise version is the default. <code>readFileSync</code> belongs only in startup scripts: session 2 explained why, a synchronous call blocks the loop for everyone.</div>


---
layout: jessie
mascot: "coding|thinking|happy|coding"
say: "Paths first.|Gluing strings is a bug.|path.join picks the right separator.|And build paths from the file's own folder."
clicks: 3
---

<div class="s-head"><div class="j-kicker">01 · Files and paths</div><h1 class="j-title">Paths are not <span class="j-hl">strings</span></h1></div>

<PathJoin />

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">01 · Files and paths</div><h1 class="j-title"><span class="j-hl">path</span>: join, resolve, extname</h1></div>

```js
path.join("data", "books.json")        // data/books.json (data\books.json on Windows)
path.resolve("data", "books.json")     // an absolute path, from where you ran it
path.extname("report.final.pdf")       // ".pdf"
```

<div v-click class="rule bad">Concatenating path strings is a <b>Windows bug</b> and a <b>security hole</b>: a user-supplied name like <code>../../secrets</code> walks out of your folder. Let <code>path</code> build it, and never trust a name you did not make.</div>


---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">Live build · 1</div><h1 class="j-title">A <span class="j-hl">directory scanner</span></h1></div>

<div class="tight">

```js
import { readdir, stat } from "node:fs/promises";
import path from "node:path";

const dir = process.argv[2] ?? ".";
const names = await readdir(dir);

const rows = await Promise.all(
  names.map(async (name) => {
    const info = await stat(path.join(dir, name));
    return { name, type: info.isDirectory() ? "folder" : "file", bytes: info.size };
  }),
);

rows.sort((a, b) => a.name.localeCompare(b.name));
console.table(rows);
```

</div>

<div v-click class="note">Twenty lines, fully async, and session 2's <code>Promise.all</code> reading every <code>stat</code> at once. Scripted failure: swap <code>path.join(dir, name)</code> for <code>dir + "/" + name</code>. It works on your machine today, and it is a Windows bug waiting for someone else.</div>

---
layout: jessie
mascot: "thinking|coding|happy"
say: "JSON is the whole storage layer.|readFile and JSON.parse to load.|JSON.stringify and writeFile to save."
clicks: 2
---

<div class="s-head"><div class="j-kicker">01 · Files and paths</div><h1 class="j-title">A file store is <span class="j-hl">JSON</span> in, JSON out</h1></div>

<div class="s-note" style="font-size: 31px; color: var(--cream)">
  <p>Load: <code>JSON.parse(await readFile(path, "utf-8"))</code></p>
  <p v-click>Save: <code>await writeFile(path, JSON.stringify(items, null, 2))</code></p>
  <p v-click>Forget <code>JSON.stringify</code> and the file says <span class="j-hl">[object Object]</span>.</p>
</div>

---
layout: jessie
mascot: "thinking|startled|happy|celebrating"
say: "The same big file, counted two ways.|The file is 165 megabytes.|readFile holds all of it, and more.|A stream stays small!"
clicks: 3
transition: jump
---

<div class="s-head"><div class="j-kicker">02 · Streams</div><h1 class="j-title">Same file, two ways</h1></div>

<MemoryBars />

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">Live build · 2</div><h1 class="j-title">A big file, <span class="j-hl">written by a stream</span></h1></div>

```js
async function* lines() {
  for (let i = 1; i <= 3_000_000; i++) {
    yield `line ${i}: the quick brown fox jumps over the lazy dog\n`;
  }
}

await pipeline(Readable.from(lines()), createWriteStream("big.txt"));
console.log("written");
```

<div v-click class="rule">About <b>165 MB</b> on disk in a couple of seconds, and the script never holds it: it makes <b>one line at a time</b>. Add <code>big.txt</code> to <code>.gitignore</code> now, before anyone commits it.</div>


---
layout: jessie
mascot: none
clicks: 2
---

<div class="s-head"><div class="j-kicker">Live build · 3</div><h1 class="j-title">Count its lines <span class="j-hl">two ways</span></h1></div>

<div class="tight">

```js
const mb = () => `${Math.round(process.memoryUsage().rss / 1024 / 1024)} MB in memory`;

if (mode === "whole") {
  const text = await readFile("big.txt", "utf-8");
  console.log(`${text.split("\n").length - 1} lines, ${mb()}`);
} else if (mode === "stream") {
  let lines = 0;
  for await (const chunk of createReadStream("big.txt")) {
    for (const byte of chunk) if (byte === 10) lines++;      // count newline bytes
  }
  console.log(`${lines} lines, ${mb()}`);
}
```

</div>

<div v-click class="j-term">

```text
$ node count.js whole     3000000 lines, ~520 MB in memory
$ node count.js stream    3000000 lines, ~60 MB in memory
```

</div>

<div v-click class="rule">Two separate processes, so the numbers are clean. Your numbers will differ; the shape will not. <b>A stream's memory does not depend on the file's size.</b></div>


---
layout: jessie
mascot: "coding|thinking|thinking|startled|happy"
say: "Four kinds of stream.|Readable: a source.|Writable: a destination.|Duplex: both.|Transform: changes data on the way."
clicks: 4
---

<div class="s-head"><div class="j-kicker">02 · Streams</div><h1 class="j-title">Four kinds, one <span class="j-hl">vocabulary</span></h1></div>

<StreamKinds />

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">02 · Streams</div><h1 class="j-title">A great deal of Node <span class="j-hl">is a stream</span></h1></div>

<div class="pts">

- **Files:** `createReadStream`, `createWriteStream`.
- **`process.stdin` and `process.stdout`**: your terminal is a pair of streams.
- **Compression**, and **sockets**.
- **Next session: the HTTP request and the response.**

</div>

<div v-click class="rule">Two standard ways to consume a readable: <code>await pipeline(...)</code> and <code>for await (const chunk of readable)</code>. Both respect backpressure.</div>


---
layout: jessie
mascot: "thinking|startled|startled|happy"
say: "What if the reader is faster?|Data piles up in memory.|write() says full: the reader pauses.|Drain, and it resumes!"
clicks: 3
---

<div class="s-head"><div class="j-kicker">03 · Backpressure</div><h1 class="j-title">A slow writer says <span class="j-hl">wait</span></h1></div>

<Backpressure />

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">03 · Backpressure</div><h1 class="j-title">The idea, <span class="j-hl">not the code</span></h1></div>

<div class="pts">

- A **writable has a buffer**: 16 KiB by default (`highWaterMark`).
- `write()` returns **`false`** when the buffer is full.
- The source must **pause** until the writable emits **`drain`**.

</div>

<div v-click class="rule">Say that it exists and why. <b>Do not implement it</b>: <code>pipeline</code> does it for you. If you pipe by hand, you own it.</div>


---
layout: jessie
mascot: "thinking|startled|happy|coding"
say: "Same missing file, two pipes.|pipe: the process dies.|pipeline: a normal try and catch.|Always pipeline, always await."
clicks: 3
transition: jump
---

<div class="s-head"><div class="j-kicker">03 · pipeline</div><h1 class="j-title"><code class="hwcode">.pipe()</code> or <code class="hwcode">pipeline</code>?</h1></div>

<PipeVsPipeline />

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">Live build · 4</div><h1 class="j-title">A <span class="j-hl">Transform</span></h1></div>

```js
const upper = new Transform({
  transform(chunk, _encoding, callback) {
    callback(null, chunk.toString().toUpperCase());
  },
});

try {
  await pipeline(createReadStream(source), upper, createWriteStream("big-upper.txt"));
  console.log("done");
} catch (err) {
  console.log(`pipeline failed: ${err.code}`);
}
```

<div v-click class="note"><code>chunk.toString()</code> is fine for this ASCII file. A real Transform over text must care about characters split across chunks. Look at the first lines of <code>big-upper.txt</code>.</div>


---
layout: jessie
mascot: none
clicks: 2
---

<div class="s-head"><div class="j-kicker">Live build · 5</div><h1 class="j-title">A stream that <span class="j-hl">errors</span></h1></div>

<div class="j-term">

```text
$ node upper.js nope.txt
pipeline failed: ENOENT
```

</div>

<div v-click>

```js
// pipe-crash.js: no error handler anywhere
createReadStream("nope.txt").pipe(createWriteStream("out.txt"));
```

</div>

<div v-click class="rule bad"><code>node pipe-crash.js</code> dies with <code>Unhandled 'error' event</code>. <code>pipeline</code> caught the same error with an ordinary <code>try</code>/<code>catch</code> and closed every stream. That is the whole argument for <code>pipeline</code>.</div>


---
layout: jessie
mascot: "thinking|startled|laughing"
say: "So stream everything?|Nope!|Small JSON needs all of it."
clicks: 2
---

<div class="s-question">
  <h1 class="j-title">Should the JSON store <span class="j-hl">stream</span>?</h1>
  <div v-click class="answer j-glitch">Nope.</div>
  <div v-click class="why">The file is small and JSON.parse needs all of it. Streams are for data that is large or never ends.</div>
</div>

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">03 · When not to stream</div><h1 class="j-title">Saying <span class="j-hl">no</span> is half of teaching it</h1></div>

<div class="cols">
<div class="pn good">

#### Stream it

Data that is **large** or has **no known end**: logs, exports, uploads, proxies.

</div>
<div class="pn">

#### Read it whole

The project's **JSON store**: small, and `JSON.parse` needs all of it.

</div>
</div>

<div v-click class="rule">Ask one question before you choose: <b>how big could this get?</b></div>


---
layout: jessie
mascot: "coding|thinking|happy|celebrating"
say: "Your project's storage.|The path is an argument.|Three cases, checked on a temp file.|Never your real data!"
clicks: 3
---

<div class="s-head"><div class="j-kicker">04 · store.js</div><h1 class="j-title">Build it so it can be <span class="j-hl">checked</span></h1></div>

<StoreCases />

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">Live build · 6</div><h1 class="j-title">store.js, <span class="j-hl">whole-file on purpose</span></h1></div>

<div class="tight">

```js
export function createStore(filePath) {
  return {
    async readAll() {
      try {
        return JSON.parse(await readFile(filePath, "utf-8"));
      } catch (err) {
        if (err.code === "ENOENT") return [];
        if (err instanceof SyntaxError)
          throw new Error(`${filePath} does not contain valid JSON`);
        throw err;
      }
    },
    async writeAll(items) {
      await mkdir(path.dirname(filePath), { recursive: true });
      await writeFile(filePath, JSON.stringify(items, null, 2));
    },
  };
}
```

</div>

<div v-click class="note">Three things: the <b>path comes in as an argument</b>, a <b>missing file is an empty list</b>, broken JSON becomes a <b>readable message</b>. This file is your project's storage until session 7. Both files live in <code>src/</code> so session 5 can convert the folder at once.</div>


---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">Live build · 7</div><h1 class="j-title">Check it <span class="j-hl">by hand</span></h1></div>

<div class="tight">

```js
const dir = await mkdtemp(path.join(tmpdir(), "try-store-"));

// 1. A round trip.
const store = createStore(path.join(dir, "books.json"));
await store.writeAll([{ id: 1, title: "Dune" }]);
console.log("round trip:", await store.readAll());

// 2. A file that does not exist yet.
console.log("missing file:", await createStore(path.join(dir, "nope.json")).readAll());

// 3. A file with broken JSON.
await writeFile(path.join(dir, "broken.json"), "{ not json");
try { await createStore(path.join(dir, "broken.json")).readAll(); }
catch (err) { console.log("broken JSON:", err.message); }
```

</div>

<div v-click class="rule">Everything lives in a <b>temporary folder</b> (<code>os.tmpdir()</code>), so running it twice gives the same answer. This is the manual version of what session 9 automates.</div>


---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">Homework utility</div><h1 class="j-title">linecount.js, <span class="j-hl">for your reference</span></h1></div>

<div class="tight">

```js
const [file, word] = process.argv.slice(2);
if (!file) { console.error("usage: node linecount.js <file> [word]"); process.exit(1); }

try {
  const lines = readline.createInterface({
    input: createReadStream(file), crlfDelay: Infinity,
  });
  let total = 0, matching = 0;
  for await (const line of lines) {
    total++;
    if (word && line.includes(word)) matching++;
  }
  console.log(word ? `${total} lines, ${matching} contain "${word}"` : `${total} lines`);
} catch (err) {
  console.error(`cannot read ${file}: ${err.code ?? err.message}`);
  process.exit(1);
}
```

</div>

<div v-click class="note">A chunk can end in the middle of a line, which is exactly why you use <code>readline</code> and never split on <code>\n</code> by hand. A missing path prints <code>cannot read nope.txt: ENOENT</code> and exits with code 1.</div>


---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">Watch out</div><h1 class="j-title">The usual <span class="j-hl">mistakes</span></h1></div>

<div class="tbl sm">

| Mistake | Why it hurts | Fix |
|---|---|---|
| `try`/`catch` around an async call, no `await` | the catch never fires | `await` it |
| assuming the working directory is the script's folder | it is where you ran the command | `import.meta.dirname` |
| writing an object without `JSON.stringify` | the file says `[object Object]` | stringify first |
| checking the store against the real data file | the second run differs | a temporary path |
| a `pipeline(...)` that is not awaited | returns early, failure is unhandled | `await` it |
| `readFile` on a file of unknown size | memory grows with the file | stream it |
| `.pipe()` with no error handler | dies on the first missing file | `pipeline` |
| splitting a chunk on `\n` by hand | a chunk is bytes, not lines | `node:readline` |

</div>


---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">Classwork · 20 minutes</div><h1 class="j-title">Two <span class="j-hl">exercises</span></h1></div>

<div class="cols">
<div class="pn">

#### Your own store, checked by hand

Your own `src/try-store.js` for your own `store.js`.

*Done when it prints the array it wrote, an empty array for a missing file, a readable error for broken JSON, on a temporary path and not in `data/`.*

</div>
<div class="pn">

#### A Transform of your own

Upper-case, reverse or number the input; run it with `pipeline` from the big file.

Then point it at a missing file: one readable line, not a stack trace.

*Done when the first output line is transformed.*

</div>
</div>

<div v-click class="note">Finished early? Check what <code>store.js</code> does when the folder it writes into does not exist, then help a neighbour in the collaboration room.</div>


---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">Homework · about an hour</div><h1 class="j-title">Three <span class="j-hl">parts</span></h1></div>

<div class="tbl">

| Time | What |
|---|---|
| 25 min | `store.js` for **your** subject over `data/<subject>.json`, and `src/try-store.js` with the three cases on a temporary path |
| 30 min | `src/linecount.js`: a file and an optional word, read as a stream (`readline` or `for await`) |
| 5 min | a project brief in your `#homework` thread, starting `S3`: which CS534 project, **two** resources (nouns), the main one's fields |

</div>

<div v-click class="rule">Post the brief <b>before Thursday</b>: session 4 builds on it. The demo subject is a book tracker (and from session 7, authors, so a <code>JOIN</code> has something real to join).</div>


---
layout: jessie
mascot: "coding|coding|coding|coding|coding|happy"
say: "Your homework!|store.js and try-store.js.|linecount.js, as a stream.|A missing file: one line, exit code 1.|Post your project brief!|That is what done looks like."
clicks: 5
---

<div class="s-head"><div class="j-kicker">Homework</div><h1 class="j-title">Store, <span class="j-hl">stream</span>, brief</h1></div>

<Checklist
  :items="[
    'store.js + try-store.js: three cases, on a temp path',
    'linecount.js: read as a stream, never readFile',
    'Missing path: one readable line, exit code 1',
    'Post a brief as S3: two resources, the main one\'s fields',
  ]"
  title="acceptance"
  terminal="$ node linecount.js notes.txt fox
42 lines, 7 contain &quot;fox&quot;
$ node linecount.js nope.txt
cannot read nope.txt: ENOENT
$ echo $?
1"
/>

---
layout: jessie
mascot: "thinking|laughing|laughing|laughing|laughing|laughing|celebrating"
say: "Think you know?|Myth one...|Myth two...|Myth three...|Myth four...|Myth five...|Six myths, busted!"
clicks: 6
transition: jump
---

<div class="s-head"><div class="j-kicker">Watch out</div><h1 class="j-title">Six myths, busted</h1></div>

<FlipCards
  :cards="[
    { myth: '“try/catch catches my async call.”', truth: 'Only with await. Without it the catch never fires.' },
    { myth: '“cwd is where my script lives.”', truth: 'It is where you ran the command. Use import.meta.dirname.' },
    { myth: '“I can write an object to a file.”', truth: 'You get [object Object]. JSON.stringify first.' },
    { myth: '“.pipe() is fine.”', truth: 'It leaves the other streams open on error. Use pipeline.' },
    { myth: '“I will split chunks on a newline.”', truth: 'A chunk is bytes, not lines. Use node:readline.' },
    { myth: '“pipeline needs no await.”', truth: 'It returns early, and a failure becomes an unhandled rejection.' },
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
      <h1 class="j-title">You made it! <span class="j-hl">Session 3</span> ✓</h1>
      <ul>
        <li>Push your store and <code>linecount.js</code>; post your brief in <b>#homework</b> as <code>S3</code></li>
        <li>Stuck? Tag me: <code>@Jessie</code></li>
        <li class="j-green">Next: HTTP from scratch</li>
      </ul>
    </div>
    <Mascot pose="celebrating" :size="440" />
  </div>
</Finale>
