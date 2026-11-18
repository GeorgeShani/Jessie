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
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">Review · 10 minutes</div><h1 class="j-title">Session 1, <span class="j-hl">the common slips</span></h1></div>

<div class="tbl sm">

| You see | Why | Fix |
|---|---|---|
| wrong argument read | `process.argv[0]` is node, `[1]` is the script, `[2]` is your first argument | read `process.argv[2]` |
| crash with no argument | nobody handled the empty case | check, print usage, `process.exit(1)` |
| `Cannot use import statement` | no `"type": "module"` in `package.json` | add it |
| `node_modules` or `.env` in the repo | not in `.gitignore` | ignore both, remove from Git |

</div>

<div v-click class="rule">One anonymised homework goes on screen and we fix it together. Check your own repository for <code>node_modules</code> and <code>.env</code> now.</div>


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
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">Recap · 5 minutes</div><h1 class="j-title">The same job, <span class="j-hl">three ways</span></h1></div>

<div class="tight">

```js
// 1. callback
readFile("package.json", "utf-8", (err, text) => {
  if (err) throw err;
  console.log("callback:", text.length, "characters");
});

// 2. promise
readFileAsync("package.json", "utf-8")
  .then((text) => console.log("promise: ", text.length, "characters"));

// 3. await
const text = await readFileAsync("package.json", "utf-8");
console.log("await:   ", text.length, "characters");
```

</div>

<div v-click class="rule">All three print the same number, but <b>not in the order they are written</b>: on the checked machine it was callback, await, promise. That is a first hint of what today is about. Callbacks, then promises, then <code>async</code>/<code>await</code>: you are confirming this, not learning it.</div>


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
mascot: none
clicks: 2
---

<div class="s-head"><div class="j-kicker">01 · Predict</div><h1 class="j-title">The <span class="j-hl">answer</span>, and why</h1></div>

```js
console.log("1. sync");
setTimeout(() => console.log("2. setTimeout 0"), 0);
Promise.resolve().then(() => console.log("3. promise"));
console.log("4. sync, end of file");
```

<div v-click class="j-term">

```text
1. sync
4. sync, end of file
3. promise
2. setTimeout 0
```

</div>

<div v-click class="rule">Sync code first. Then <b>microtasks</b> (promise callbacks). Then the timer. A timer of 0 ms still waits for the next trip around the loop.</div>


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
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">02 · The event loop</div><h1 class="j-title">Microtasks <span class="j-hl">jump the queue</span></h1></div>

<div class="pts">

- The loop takes callbacks from queues and runs them, forever: **timers**, then **I/O callbacks**, then **`setImmediate`**, then **close handlers**.
- Promise callbacks (**microtasks**) drain *completely* **between every phase**.
- That is why `Promise.resolve().then()` always beats `setTimeout(fn, 0)`, whichever was scheduled first.

</div>

<div v-click class="note">Keep this at a useful level of detail. You need the order of phases to predict output, not to memorise libuv.</div>


---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">02 · The event loop</div><h1 class="j-title"><span class="j-hl">process.nextTick</span>: name it, move on</h1></div>

```js
process.nextTick(() => console.log("5. nextTick"));
```

<div class="pts sm">

- In a **`"type": "module"`** project (every student's), `5. nextTick` prints **after** `3. promise`: the file itself runs inside a promise job.
- In a **CommonJS** file the order is the reverse, which is what most tutorials show.

</div>

<div v-click class="rule"><code>nextTick</code> jumps even further ahead of the queue. You will rarely need it. Do not use it to settle a bet about ordering.</div>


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
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">03 · Blocking</div><h1 class="j-title">Two handlers: <span class="j-hl">wait</span> and <span class="j-hl">work</span></h1></div>

<div class="tight">

```js
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function blockFor(ms) {
  const end = Date.now() + ms;
  while (Date.now() < end) {}        // a busy loop: nothing else can run
}

const server = http.createServer(async (req, res) => {
  if (req.url === "/async") {
    await sleep(2000);               // waiting: the loop is free
    res.end("async done\n");
  } else if (req.url === "/blocking") {
    blockFor(2000);                  // working: the loop is stuck
    res.end("blocking done\n");
  } else {
    res.end("ok\n");
  }
});
```

</div>

<div v-click class="note">Do not explain the server. On Thursday you build one from nothing.</div>


---
layout: jessie
mascot: none
clicks: 2
---

<div class="s-head"><div class="j-kicker">03 · Blocking</div><h1 class="j-title">Two requests, <span class="j-hl">same moment</span></h1></div>

```js
// hit.js: send two requests at once, time both
const path = process.argv[2] ?? "async";
const url = `http://localhost:3000/${path}`;
console.time(`two requests to /${path}`);
await Promise.all([fetch(url).then((r) => r.text()),
                   fetch(url).then((r) => r.text())]);
console.timeEnd(`two requests to /${path}`);
```

<div v-click class="j-term">

```text
$ node hit.js async       two requests to /async: 2.07s
$ node hit.js blocking    two requests to /blocking: 4.05s
```

</div>

<div v-click class="rule">Async: both done in 2 seconds, they interleaved. Blocking: <b>the second request waited for the first</b>.</div>


---
layout: jessie
mascot: none
clicks: 2
---

<div class="s-head"><div class="j-kicker">03 · Blocking</div><h1 class="j-title">One request <span class="j-hl">poisons</span> everyone</h1></div>

```js
// poison.js: start a blocking request, then time one that should be instant
const slow = fetch("http://localhost:3000/blocking").then((r) => r.text());
await sleep(200);
console.time("GET / (should be instant)");
await fetch("http://localhost:3000/").then((r) => r.text());
console.timeEnd("GET / (should be instant)");
await slow;
```

<div v-click class="j-term">

```text
GET / (should be instant): 1.8s
```

</div>

<div v-click class="rule bad">An instant request took almost two seconds, because another user's request was <b>working</b>. This is how a Node server dies in production. <code>await</code> was never the problem. <b>CPU work is.</b></div>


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
mascot: none
clicks: 2
---

<div class="s-head"><div class="j-kicker">04 · Together</div><h1 class="j-title">Five seconds or <span class="j-hl">one</span></h1></div>

<div class="tight">

```js
const task = async (n) => { await sleep(1000); return `task ${n}`; };

console.time("one after another");
for (const n of [1, 2, 3, 4, 5]) {
  await task(n);                                   // waits before starting the next
}
console.timeEnd("one after another");              // about 5 s

console.time("together");
const results = await Promise.all([1, 2, 3, 4, 5].map(task));
console.timeEnd("together");                       // about 1 s
```

</div>

<div v-click class="rule"><code>await</code> in a loop over <b>independent</b> work is sequential by accident: the most common backend performance bug there is.</div>

<div v-click class="note"><code>await</code> inside <code>forEach</code> does not wait at all: <code>forEach</code> ignores the promises. Use <code>for...of</code> or <code>Promise.all</code> with <code>map</code>.</div>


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
mascot: none
clicks: 3
---

<div class="s-head"><div class="j-kicker">04 · Failing together</div><h1 class="j-title">When one of them <span class="j-hl">fails</span></h1></div>

<div class="tighter">

```js
const task = async (n) => {
  await sleep(300 * n);
  if (n === 3) throw new Error(`task ${n} failed`);
  return `task ${n}`;
};

try {
  console.log(await Promise.all([1, 2, 3, 4, 5].map(task)));
} catch (err) {
  console.log("Promise.all rejected:", err.message);
}

const settled = await Promise.allSettled([1, 2, 3, 4, 5].map(task));
console.log(settled.map((s) =>
  s.status === "fulfilled" ? s.value : `FAILED (${s.reason.message})`));
```

</div>

<div v-click class="j-term">

```text
Promise.all rejected: task 3 failed
[ 'task 1', 'task 2', 'FAILED (task 3 failed)', 'task 4', 'task 5' ]
```

</div>

<div v-click class="rule"><code>all</code> loses the other four results. <code>allSettled</code> reports all five. Which do you want? That depends on what a failure should <b>mean</b> for your program.</div>


---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">04 · Failing together</div><h1 class="j-title">A timeout with <span class="j-hl">race</span></h1></div>

```js
const timeout = (ms) =>
  new Promise((_, reject) => setTimeout(() => reject(new Error("timed out")), ms));

try {
  console.log(await Promise.race([
    sleep(2000).then(() => "slow result"),
    timeout(500),
  ]));
} catch (err) {
  console.log(err.message);                 // timed out, after half a second
}
```

<div v-click class="rule"><code>race</code> takes the <b>first to finish</b>, win or lose. Race the real work against a rejecting timer and you have a timeout in about five lines.</div>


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
mascot: none
clicks: 2
---

<div class="s-head"><div class="j-kicker">04 · Failing together</div><h1 class="j-title">The promise <span class="j-hl">nobody catches</span></h1></div>

```js
Promise.reject(new Error("nobody catches me"));
setTimeout(() => console.log("this line never prints"), 1000);
```

<div v-click class="j-term">

```text
Error: nobody catches me
$ echo $?
1
```

</div>

<div v-click class="rule bad">The process exits with an error and <b>exit code 1</b>; the second line never prints. <code>try</code>/<code>catch</code> works around <code>await</code>. No <code>catch</code> is not "ignore it". It is "crash".</div>


---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">Watch out</div><h1 class="j-title">The usual <span class="j-hl">mistakes</span></h1></div>

<div class="tbl sm">

| Mistake | Why it hurts | Fix |
|---|---|---|
| "async makes code faster" | it only makes it non-blocking | say which one you mean |
| `await` in a loop over independent work | sequential by accident | `Promise.all` |
| `await` inside `forEach` | does not wait at all | `for...of`, or `map` + `Promise.all` |
| `setTimeout(fn, 100)` expected at exactly 100 ms | it is *no earlier than* 100 ms | never rely on exact timing |
| `Promise.all` where one failure should not cancel the rest | the other results are lost | `allSettled` |
| a `catch` that only logs | the program carries on as if nothing happened | decide what happens next |

</div>


---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">Classwork · 20 minutes</div><h1 class="j-title">Two <span class="j-hl">exercises</span></h1></div>

<div class="cols">
<div class="pn">

#### In pairs, over voice

Write three lines: a `console.log`, a `setTimeout(fn, 0)`, a `Promise.resolve().then(fn)`.

Predict the order **out loud**, run it, swap the lines, predict again.

*Done when both of you can explain why the microtask beat the timer.*

</div>
<div class="pn">

#### Alone

Take the five-second sequential script and make it take one second with `Promise.all`, timed with `console.time`.

Then make one task fail and switch to `Promise.allSettled`.

*Done when it prints about one second and a failure does not hide the other four.*

</div>
</div>


---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">Homework</div><h1 class="j-title">The <span class="j-hl">starter</span> script</h1></div>

<div class="pts">

- `process-files.js` plus a `data/` folder with four small files.
- It lists **five** files; `missing.txt` does not exist.
- It waits 1.6 seconds per file: five files take about **eight seconds**.
- As provided it **crashes** at the missing file after about five seconds. You see the crash first and the slowness second. Both are the task.

</div>

<div v-click class="rule">In three README sentences, explain <b>why it was slow</b>. "It wasn't async" is not an answer: name the mechanism.</div>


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
