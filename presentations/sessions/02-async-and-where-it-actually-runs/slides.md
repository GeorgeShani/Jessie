---
theme: ../../theme
title: "Session 2 · Async, and Where It Actually Runs"
layout: jessie
mascot: none
clicks: 1
---

<Cover :n="2" title="Async, and Where It Actually Runs" when="Thu 19 Nov · 20:00" pinned="One thread, thousands of users — because nobody waits." />

---
layout: jessie
mascot: "waving|thinking|coding|thinking|startled|happy"
say: "Welcome back!|First: a puzzle.|Then: where async really runs.|Then: what freezes a server.|Then: many tasks at once.|And a script to speed up!"
clicks: 5
transition: jump
---

<div class="s-head"><div class="j-kicker">Today · up to 90 minutes</div><h1 class="j-title">What we'll do</h1></div>
<div class="s-agenda">
  <div v-click class="row"><div class="num">1</div><div class="txt">Predict the output<small>sync, timers and promises, in what order?</small></div></div>
  <div v-click class="row"><div class="num">2</div><div class="txt">The event loop<small>one thread, thousands of users</small></div></div>
  <div v-click class="row"><div class="num">3</div><div class="txt">Blocking the loop<small>how a Node server dies</small></div></div>
  <div v-click class="row"><div class="num">4</div><div class="txt">Together, and failing together<small><code>all</code>, <code>allSettled</code>, <code>race</code></small></div></div>
  <div v-click class="row"><div class="num">5</div><div class="txt">Homework: make it fast<small>five files, one of them missing</small></div></div>
</div>

---
layout: jessie
mascot: "thinking|thinking|laughing"
say: "Does async make code faster?|Nope!|It makes it non-blocking."
clicks: 2
---

<div class="s-question">
  <h1 class="j-title">Does <span class="j-hl">async</span> make code faster?</h1>
  <div v-click class="answer j-glitch">Nope.</div>
  <div v-click class="why">It makes code non-blocking: other work can run while you wait. The work itself takes the same time.</div>
</div>

---
layout: jessie
mascot: "thinking|startled|thinking|laughing|celebrating"
say: "Predict first!|Sync code goes first.|Still sync.|The promise beats the timer!|Written second, printed last."
clicks: 4
---

<div class="s-head"><div class="j-kicker">01 · Predict</div><h1 class="j-title">What prints, <span class="j-hl">in what order</span>?</h1></div>

<OrderPuzzle />

---
layout: jessie
mascot: "thinking|startled|happy"
say: "Why is waiting the problem?|A database call is a million times slower than the CPU.|On a server, one wait must not stop everyone."
clicks: 2
---

<div class="s-head"><div class="j-kicker">02 · The problem</div><h1 class="j-title">I/O is <span class="j-hl">slow</span></h1></div>

<div class="s-note" style="font-size: 31px; color: var(--cream)">
  <p><b>CPU</b> does a step in about a nanosecond.</p>
  <p v-click><b>A database or network call</b> takes milliseconds: roughly <span class="j-hl">a million times longer</span>.</p>
  <p v-click>In a browser, waiting freezes <b>one tab</b>. On a server it freezes <b class="j-hl">every user</b>.</p>
</div>

---
layout: jessie
mascot: "coding|thinking|thinking|thinking|happy|celebrating"
say: "This is the loop.|Timers first.|Then I/O callbacks.|Then setImmediate and close.|Microtasks empty between every step!|One thread, thousands of users."
clicks: 5
---

<div class="s-head"><div class="j-kicker">02 · The event loop</div><h1 class="j-title">One thread, <span class="j-hl">one loop</span></h1></div>

<LoopDiagram />

---
layout: jessie
mascot: "thinking|startled|happy"
say: "Single-threaded is a half-truth.|libuv keeps a thread pool for files and crypto.|Network I/O belongs to the operating system."
clicks: 2
---

<div class="s-head"><div class="j-kicker">02 · The event loop</div><h1 class="j-title">"Single-threaded" is a <span class="j-hl">half-truth</span></h1></div>

<div class="s-note" style="font-size: 31px; color: var(--cream)">
  <p>Your JavaScript runs on <b>one thread</b>.</p>
  <p v-click>But <b>libuv</b> keeps a thread pool for file and crypto work...</p>
  <p v-click>...and network I/O is handled by the <b>operating system</b>, not by threads. <span class="j-hl">Nobody waits for you.</span></p>
</div>

---
layout: jessie
mascot: "thinking|coding|startled|startled"
say: "Two handlers: one waits, one works.|Waiting: both done in 2 seconds.|Working: the second request waits!|This is how a Node server dies."
clicks: 2
transition: jump
---

<div class="s-head"><div class="j-kicker">03 · Blocking</div><h1 class="j-title">Waiting is fine. <span class="j-hl">Working</span> blocks.</h1></div>

<Blocking />

---
layout: jessie
mascot: "thinking|coding|thinking|happy"
say: "Five tasks, one second each.|One after another: 5 seconds.|Together: 1 second.|Independent work should start together!"
clicks: 2
---

<div class="s-head"><div class="j-kicker">04 · Together</div><h1 class="j-title">Sequential <span class="j-hl">by accident</span></h1></div>

<Together />

---
layout: jessie
mascot: "thinking|startled|thinking|happy|celebrating"
say: "And when one fails?|all: everything is lost.|allSettled: every outcome.|race: the first one wins.|Decide what a failure means."
clicks: 3
---

<div class="s-head"><div class="j-kicker">04 · Failing together</div><h1 class="j-title">Pick the tool for the <span class="j-hl">failure</span></h1></div>

<Combinators />

---
layout: jessie
mascot: "thinking|startled|startled"
say: "No catch is not 'ignore it'.|It is 'crash'.|An unhandled rejection kills the process."
clicks: 2
transition: jump
---

<div class="s-question">
  <h1 class="j-title">A promise rejects and <span class="j-hl">nobody</span> catches it...</h1>
  <div v-click class="answer j-glitch" style="color: var(--red)">Crash.</div>
  <div v-click class="why">Not a warning: the process exits with an error. Handle it, or decide what should happen.</div>
</div>

---
layout: jessie
mascot: "coding|coding|coding|coding|coding|happy"
say: "Your homework!|Make it faster.|Survive the missing file.|Report the failure at the end.|Three sentences: why was it slow?|That is what done looks like."
clicks: 5
---

<div class="s-head"><div class="j-kicker">Homework</div><h1 class="j-title">Make it <span class="j-hl">fast</span></h1></div>

<Checklist
  :items="[
    'Process the five files together, not one by one',
    'One file is missing: survive it',
    'Report the failure at the end',
    'README: why was it slow? Name the mechanism',
  ]"
  title="acceptance"
  terminal="console.time: 8 s → about 1.6 s
a.txt: 12 words
b.txt: 9 words
c.txt: 14 words
e.txt: 7 words
FAILED: missing.txt (ENOENT)"
/>

---
layout: jessie
mascot: "thinking|laughing|laughing|laughing|laughing|laughing|celebrating"
say: "Think you know?|Myth one...|Myth two...|Myth three...|Myth four...|Myth five...|Six myths, busted!"
clicks: 6
---

<div class="s-head"><div class="j-kicker">Watch out</div><h1 class="j-title">Six myths, busted</h1></div>

<FlipCards
  :cards="[
    { myth: '“Async makes code faster.”', truth: 'It makes it non-blocking. The work takes the same time.' },
    { myth: '“await in a loop is fine.”', truth: 'For independent work it is sequential by accident. Use Promise.all.' },
    { myth: '“await inside forEach waits.”', truth: 'forEach does not wait for anything. Use for...of or Promise.all with map.' },
    { myth: '“setTimeout(fn, 100) runs at 100 ms.”', truth: 'No earlier than 100 ms. Never exactly.' },
    { myth: '“Promise.all keeps the other results.”', truth: 'It rejects at once. Use allSettled to get every outcome.' },
    { myth: '“A catch that logs is handling it.”', truth: 'Decide what the program does after the failure.' },
  ]"
/>

---
layout: jessie
mascot: none
clicks: 1
transition: jump
---

<Finale>
  <div class="s-finale">
    <div>
      <div class="j-kicker">Checkpoint</div>
      <h1 class="j-title">You made it! <span class="j-hl">Session 2</span> ✓</h1>
      <ul>
        <li>Push your faster script to your repo and post it in <b>#homework</b> as <code>S2</code></li>
        <li>Stuck? Tag me: <code>@Jessie</code></li>
        <li class="j-green">Next: Files and Streams</li>
      </ul>
    </div>
    <Mascot pose="celebrating" :size="440" />
  </div>
</Finale>
