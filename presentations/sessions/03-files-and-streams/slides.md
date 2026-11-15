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
mascot: "coding|thinking|happy|coding"
say: "Paths first.|Gluing strings is a bug.|path.join picks the right separator.|And build paths from the file's own folder."
clicks: 3
---

<div class="s-head"><div class="j-kicker">01 · Files and paths</div><h1 class="j-title">Paths are not <span class="j-hl">strings</span></h1></div>

<PathJoin />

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
mascot: "coding|thinking|thinking|startled|happy"
say: "Four kinds of stream.|Readable: a source.|Writable: a destination.|Duplex: both.|Transform: changes data on the way."
clicks: 4
---

<div class="s-head"><div class="j-kicker">02 · Streams</div><h1 class="j-title">Four kinds, one <span class="j-hl">vocabulary</span></h1></div>

<StreamKinds />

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
mascot: "thinking|startled|happy|coding"
say: "Same missing file, two pipes.|pipe: the process dies.|pipeline: a normal try and catch.|Always pipeline, always await."
clicks: 3
transition: jump
---

<div class="s-head"><div class="j-kicker">03 · pipeline</div><h1 class="j-title"><code class="hwcode">.pipe()</code> or <code class="hwcode">pipeline</code>?</h1></div>

<PipeVsPipeline />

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
mascot: "coding|thinking|happy|celebrating"
say: "Your project's storage.|The path is an argument.|Three cases, checked on a temp file.|Never your real data!"
clicks: 3
---

<div class="s-head"><div class="j-kicker">04 · store.js</div><h1 class="j-title">Build it so it can be <span class="j-hl">checked</span></h1></div>

<StoreCases />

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
