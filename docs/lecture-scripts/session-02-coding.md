# Session 2 coding session: Async, and Where It Actually Runs

**Part 2 of session 2. You do this after the presentation ([session-02-presentation.md](session-02-presentation.md)).**

**Pinned sentence:** *One thread, thousands of users, because nobody waits.*

---

## What this part is

The presentation already explained the code on the slides (the two handlers, the five tasks, `all` / `allSettled` / `race`, the unhandled rejection). **You do not retype that.** This part is different: small **live demonstrations** that let students *see* how asynchronous code really behaves. Most of them print a timeline, so the idea becomes visible.

**The rule of this part: never type in silence.** Code is typed in small **chunks**. Before each chunk, say what you are about to write and why. While you type, name every piece out loud. The italic text under each chunk is what to say **while your fingers are typing**.

| You see | It means |
|---|---|
| **GOAL** | The one thing this demo proves. Say it before you type. |
| **TYPE chunk N** | Code to type, one small piece at a time. Type it, do not paste it. |
| **SAY WHILE TYPING** | Italic words for that chunk. Say them as the code appears. |
| **RUN** | The command to run. |
| **YOU SEE** | What should appear. Numbers marked "about" will differ a little. |
| **EXPLAIN THE RESULT** | What to say after the output appears. |
| **ASK THE ROOM** | A question that makes students predict before you run. |
| **IF A STUDENT ASKS** | A ready answer. |

**Time.** Each demo takes 5 to 8 minutes. Do the **core** ones. The others are optional.

## Before the coding session

- [ ] VS Code open on a new empty folder called `session-02-demos`, with `package.json` containing `{ "type": "module" }`. Terminal open. Font size large.
- [ ] The finished copies are in `docs/lecture-scripts/labs/session-02` if you get lost.

## The demos

| # | Demo | Proves | Core |
|---|---|---|---|
| 1 | Who goes first? | The order of sync code, `nextTick`, promises, timers, and `setImmediate` | yes |
| 2 | The heartbeat | Waiting keeps the loop alive. Working freezes it | yes |
| 3 | The lag meter | You can measure how long the loop was stuck | yes |
| 4 | The timeline | Sequential versus together, as numbers | yes |
| 5 | The thread pool | Some work really does run on other threads, but only four at a time | yes |
| 6 | The `forEach` trap | `await` inside `forEach` waits for nothing | yes |
| 7 | The four combinators | `all`, `allSettled`, `race`, `any` side by side | optional |
| 8 | The safety net | What `unhandledRejection` is, and why it is not a fix | optional |

---

## Demo 1 · Who goes first?

**GOAL:** *Show the exact order in which Node runs things, so students stop guessing.*

**VS CODE** Create `loop-order.js`.

**THE FINISHED FILE `loop-order.js`.** This is where we are going. Keep it open in your notes. Do not read it aloud: the chunks below build it in order.

```js
console.log("A. start of the file");

setTimeout(() => console.log("E. setTimeout 0"), 0);
setImmediate(() => console.log("F. setImmediate"));
process.nextTick(() => console.log("C. nextTick"));
Promise.resolve().then(() => console.log("D. promise"));

console.log("B. end of the file");
```

**TYPE chunk 1**

```js
console.log("A. start of the file");
```

**SAY WHILE TYPING**

*I label every line with a letter, so we can see the order it runs in. Line A is plain code at the top of the file. I will add more lines in between, and one at the end.*

**TYPE chunk 2**

```js
setTimeout(() => console.log("E. setTimeout 0"), 0);
setImmediate(() => console.log("F. setImmediate"));
```

**SAY WHILE TYPING**

*Two ways to say: run this later. Set timeout with zero means: after zero milliseconds, as soon as the loop gets to the timers. Set immediate means: right after the current I O work is checked. Both take a function, written with an arrow. Neither runs now. They are only registered.*

**TYPE chunk 3**

```js
process.nextTick(() => console.log("C. nextTick"));
Promise.resolve().then(() => console.log("D. promise"));
```

**SAY WHILE TYPING**

*Two more. Process dot next tick is Node's own urgent queue: run this as soon as the current code finishes. And a promise that is already resolved, with a then. Its function goes into the micro task queue, which is also urgent.*

**TYPE chunk 4**

```js
console.log("B. end of the file");
```

**SAY WHILE TYPING**

*And one last plain line at the very end of the file. Now: the letters are not in the order I wrote them. Write in the chat: which letter prints first, and which last?*

**ASK THE ROOM** *Which letter prints first? Last? Write the order in the chat.* Wait.

**RUN**

```
node loop-order.js
```

**YOU SEE**

```
A. start of the file
B. end of the file
D. promise
C. nextTick
E. setTimeout 0
F. setImmediate
```

**EXPLAIN THE RESULT**

*A and B come first. Plain code always runs first, from top to bottom. The four scheduled things were only registered.*

*When the file ends, Node empties the urgent queues first: the promise and next tick. In a module file, the promise goes before next tick. In an old CommonJS file, it is the other way around. I never depend on that order.*

*Only after those do we reach the loop itself. Set timeout of zero runs in the timers phase, and set immediate in the check phase, so E comes before F here.*

*A warning: E and F can swap places from the main file. The order between a timer of zero and set immediate is not guaranteed there. The order of A, B, then the promise and next tick is guaranteed.*

**VS CODE** Create `io-order.js`.

**THE FINISHED FILE `io-order.js`.** This is where we are going. Keep it open in your notes. Do not read it aloud: the chunks below build it in order.

```js
import { readFile } from "node:fs";

readFile("io-order.js", () => {
  console.log("1. the file has been read (we are inside an I/O callback)");
  setTimeout(() => console.log("3. setTimeout 0"), 0);
  setImmediate(() => console.log("2. setImmediate"));
});
```

**TYPE chunk 5**

```js
import { readFile } from "node:fs";

readFile("io-order.js", () => {
```

*This chunk leaves a bracket open on purpose. The next chunk closes it. While you type, say: "I will finish this block in a moment."*

**SAY WHILE TYPING**

*Now the same two ideas from a different place. I import the callback version of read file. I read this very file, which exists for sure. The function I pass runs when the reading is finished. That function is an I O callback.*

**TYPE chunk 6**

```js
  console.log("1. the file has been read (we are inside an I/O callback)");
  setTimeout(() => console.log("3. setTimeout 0"), 0);
  setImmediate(() => console.log("2. setImmediate"));
});
```

**SAY WHILE TYPING**

*Inside the callback I register the same two things as before: a timer of zero, and set immediate. This time I number them in the order I predict they will run. Notice I wrote the timer first. Yet I expect set immediate to win. Let us see.*

**RUN** (three times, to show it never changes)

```
node io-order.js
```

**YOU SEE** every time:

```
1. the file has been read (we are inside an I/O callback)
2. setImmediate
3. setTimeout 0
```

**EXPLAIN THE RESULT**

*The order is always the same: set immediate first, then the timer. Why? We are inside the poll phase, where I O callbacks run. The next phase is check, where set immediate runs. The timers phase only comes after a full turn of the loop. So set immediate wins, every time.*

*The loop is not magic. It is a circle with phases, and where you are in the circle decides what comes next.*

---

## Demo 2 · The heartbeat

**GOAL:** *Make the difference between waiting and working visible: a ticking heartbeat that stops when the loop is stuck.*

**VS CODE** Create `heartbeat.js`.

**THE FINISHED FILE `heartbeat.js`.** This is where we are going. Keep it open in your notes. Do not read it aloud: the chunks below build it in order.

```js
const start = Date.now();
const ticker = setInterval(() => {
  console.log(`  tick at ${Date.now() - start} ms`);
}, 100);

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

console.log("1. WAITING for 500 ms (the loop is free)");
await sleep(500);

console.log("2. WORKING for 500 ms (the loop is stuck)");
const end = Date.now() + 500;
while (Date.now() < end) {}

console.log("3. back to waiting for 300 ms");
await sleep(300);

clearInterval(ticker);
console.log("done");
```

**TYPE chunk 1**

```js
const start = Date.now();
const ticker = setInterval(() => {
  console.log(`  tick at ${Date.now() - start} ms`);
}, 100);
```

**SAY WHILE TYPING**

*First I remember the start time. Date dot now is the current time in milliseconds. Then set interval: a timer that repeats. Every hundred milliseconds it runs my function, which prints how many milliseconds have passed since the start. I keep the timer in a variable called ticker, so I can stop it later. This is my heartbeat.*

**TYPE chunk 2**

```js
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
```

**SAY WHILE TYPING**

*A tiny helper I will use all session. Sleep returns a promise that finishes after the given milliseconds. It works by calling set timeout, and calling resolve when the time is over. With await, it means: pause this function for that long, without blocking anything.*

**TYPE chunk 3**

```js
console.log("1. WAITING for 500 ms (the loop is free)");
await sleep(500);
```

**SAY WHILE TYPING**

*Part one: waiting. I print a label, then await sleep of five hundred. While I am waiting, the thread is free. What do you expect the heartbeat to do?*

**TYPE chunk 4**

```js
console.log("2. WORKING for 500 ms (the loop is stuck)");
const end = Date.now() + 500;
while (Date.now() < end) {}
```

**SAY WHILE TYPING**

*Part two: working. I compute a finish time, half a second from now. Then a while loop with an empty body: it spins and checks the clock, again and again, until the time is over. It does nothing useful. It simulates heavy work, and it never lets go of the thread. Now, will the heartbeat keep ticking?*

**ASK THE ROOM** *During the working part, will the ticker keep printing?* Wait.

**TYPE chunk 5**

```js
console.log("3. back to waiting for 300 ms");
await sleep(300);

clearInterval(ticker);
console.log("done");
```

**SAY WHILE TYPING**

*Part three: wait again for three hundred. Then clear interval stops the ticker, so the program can end. And a final message.*

**RUN**

```
node heartbeat.js
```

**YOU SEE** (times are about)

```
1. WAITING for 500 ms (the loop is free)
  tick at 109 ms
  tick at 219 ms
  tick at 327 ms
  tick at 435 ms
2. WORKING for 500 ms (the loop is stuck)
3. back to waiting for 300 ms
  tick at 1013 ms
  tick at 1120 ms
  tick at 1230 ms
done
```

**EXPLAIN THE RESULT**

*During the waiting part, the ticker ran on time: about a hundred, two hundred, three hundred, four hundred.*

*Then the working part. Look: no ticks between four hundred thirty-five and ten thirteen. For half a second, the timer wanted to run, but the thread was busy, and it could not.*

*And the missed ticks are not made up later. The ticker just resumes after the block.*

*This is exactly what happens to every user of a server when one request does heavy synchronous work. Everybody's timers, responses, and connections freeze together.*

---

## Demo 3 · The lag meter

**GOAL:** *Turn "the loop was stuck" into a number. This is how real tools detect blocked servers.*

**VS CODE** Create `lag-meter.js`.

**THE FINISHED FILE `lag-meter.js`.** This is where we are going. Keep it open in your notes. Do not read it aloud: the chunks below build it in order.

```js
let last = Date.now();

const meter = setInterval(() => {
  const now = Date.now();
  const lag = now - last - 100;
  console.log(`event loop lag: ${lag} ms`);
  last = now;
}, 100);

setTimeout(() => {
  console.log(">>> blocking the loop for 400 ms now");
  const end = Date.now() + 400;
  while (Date.now() < end) {}
}, 350);

setTimeout(() => clearInterval(meter), 1200);
```

**TYPE chunk 1**

```js
let last = Date.now();

const meter = setInterval(() => {
  const now = Date.now();
  const lag = now - last - 100;
  console.log(`event loop lag: ${lag} ms`);
  last = now;
}, 100);
```

**SAY WHILE TYPING**

*I want to measure how late the event loop is. The idea: a timer that should fire every hundred milliseconds. Each time it fires, I check how much time really passed since the last time. That is now minus last. I subtract the hundred I expected. What is left is the lag: how late the loop was. Then I save the current time as the new last.*

*If the loop is healthy, the lag is a few milliseconds. It is never exactly zero, because timers are never exact.*

**TYPE chunk 2**

```js
setTimeout(() => {
  console.log(">>> blocking the loop for 400 ms now");
  const end = Date.now() + 400;
  while (Date.now() < end) {}
}, 350);
```

**SAY WHILE TYPING**

*Now I need something to cause trouble. At three hundred fifty milliseconds, a timer fires and blocks the loop for four hundred milliseconds, with the same spinning while loop as before. I print a line first, so we see exactly when it starts.*

**TYPE chunk 3**

```js
setTimeout(() => clearInterval(meter), 1200);
```

**SAY WHILE TYPING**

*And after one point two seconds, I stop the meter, so the program ends by itself.*

**RUN**

```
node lag-meter.js
```

**YOU SEE** (about)

```
event loop lag: 14 ms
event loop lag: 10 ms
event loop lag: 8 ms
>>> blocking the loop for 400 ms now
event loop lag: 332 ms
event loop lag: 14 ms
event loop lag: 11 ms
event loop lag: 9 ms
event loop lag: 9 ms
```

**EXPLAIN THE RESULT**

*Normally, the lag is a few milliseconds. Then I block the loop at three hundred fifty for four hundred milliseconds. The meter wanted to fire at four hundred, but the thread was busy until seven fifty. So the next reading says: lag, three hundred thirty-two milliseconds.*

*That is a number a monitoring system can watch. If the lag of a production server climbs, something is blocking the loop. It is the same idea as a heartbeat monitor in a hospital.*

---

## Demo 4 · The timeline

**GOAL:** *Show the difference between sequential and together as timestamps, not as a claim.*

**VS CODE** Create `timeline.js`.

**THE FINISHED FILE `timeline.js`.** This is where we are going. Keep it open in your notes. Do not read it aloud: the chunks below build it in order.

```js
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
let t0 = Date.now();

async function task(name, ms) {
  const from = Date.now() - t0;
  await sleep(ms);
  const to = Date.now() - t0;
  console.log(`${name}: started at ${String(from).padStart(4)} ms, finished at ${String(to).padStart(4)} ms`);
}

console.log("--- one after another ---");
await task("A (300 ms)", 300);
await task("B (500 ms)", 500);
await task("C (200 ms)", 200);
console.log(`total: ${Date.now() - t0} ms\n`);

t0 = Date.now();
console.log("--- all together ---");
await Promise.all([task("A (300 ms)", 300), task("B (500 ms)", 500), task("C (200 ms)", 200)]);
console.log(`total: ${Date.now() - t0} ms`);
```

**TYPE chunk 1**

```js
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
let t0 = Date.now();
```

**SAY WHILE TYPING**

*The same sleep helper as before. And t zero: the moment we begin. I use let, not const, because I will reset it for the second experiment.*

**TYPE chunk 2**

```js
async function task(name, ms) {
  const from = Date.now() - t0;
  await sleep(ms);
  const to = Date.now() - t0;
  console.log(`${name}: started at ${String(from).padStart(4)} ms, finished at ${String(to).padStart(4)} ms`);
}
```

**SAY WHILE TYPING**

*A task is a pretend job. It takes a name and a duration. It records when it started, relative to t zero. It sleeps for its duration, which stands for waiting on a database or a network. Then it records when it finished, and prints one line. Padstart pads the numbers with spaces to four characters, so the columns line up.*

**TYPE chunk 3**

```js
console.log("--- one after another ---");
await task("A (300 ms)", 300);
await task("B (500 ms)", 500);
await task("C (200 ms)", 200);
console.log(`total: ${Date.now() - t0} ms\n`);
```

**SAY WHILE TYPING**

*Experiment one: sequential. Three tasks, and I await each one before starting the next. A takes three hundred, B five hundred, C two hundred. I print the total at the end.*

**TYPE chunk 4**

```js
t0 = Date.now();
console.log("--- all together ---");
await Promise.all([task("A (300 ms)", 300), task("B (500 ms)", 500), task("C (200 ms)", 200)]);
console.log(`total: ${Date.now() - t0} ms`);
```

**SAY WHILE TYPING**

*Experiment two: together. I reset t zero. Then the same three tasks, but inside Promise dot all. I call all three tasks without awaiting them one by one: all three start at once, and Promise dot all waits for the last one to finish. Same work. How long will it take in total?*

**ASK THE ROOM** *How long does the first block take in total? And the second?* Wait.

**RUN**

```
node timeline.js
```

**YOU SEE** (about)

```
--- one after another ---
A (300 ms): started at    1 ms, finished at  315 ms
B (500 ms): started at  316 ms, finished at  831 ms
C (200 ms): started at  832 ms, finished at 1033 ms
total: 1033 ms

--- all together ---
C (200 ms): started at    0 ms, finished at  212 ms
A (300 ms): started at    0 ms, finished at  311 ms
B (500 ms): started at    0 ms, finished at  511 ms
total: 512 ms
```

**EXPLAIN THE RESULT**

*In the first block, look at the start times: each one starts exactly when the previous finished. Three hundred plus five hundred plus two hundred is a thousand, and we measured about a thousand thirty.*

*In the second block, all three started at zero. And look at the order of the lines: C finished first, because it is the shortest, then A, then B. The total is not the sum. It is the longest one: about five hundred.*

*Same work, same tasks. Sequential: one second. Together: half a second. And the more tasks, the bigger the difference. This is the picture to remember for your homework.*

---

## Demo 5 · The thread pool

**GOAL:** *Show that some work really does run on other threads, that the pool has a size, and that the size matters.*

**VS CODE** Create `threadpool.js`.

**THE FINISHED FILE `threadpool.js`.** This is where we are going. Keep it open in your notes. Do not read it aloud: the chunks below build it in order.

```js
import { pbkdf2 } from "node:crypto";

const start = Date.now();

function hashOnce(label) {
  pbkdf2("password", "salt", 400_000, 64, "sha512", () => {
    console.log(`${label} finished after ${Date.now() - start} ms`);
  });
}

const count = Number(process.argv[2] ?? 6);
for (let i = 1; i <= count; i++) hashOnce(`hash ${i}`);
```

**TYPE chunk 1**

```js
import { pbkdf2 } from "node:crypto";

const start = Date.now();
```

**SAY WHILE TYPING**

*I need a job that is slow, and that Node sends to helper threads. Hashing a password is perfect. From the crypto module I import pbkdf2, a password hashing function. It is deliberately slow, so that attackers cannot guess passwords quickly. And I remember the start time.*

**TYPE chunk 2**

```js
function hashOnce(label) {
  pbkdf2("password", "salt", 400_000, 64, "sha512", () => {
    console.log(`${label} finished after ${Date.now() - start} ms`);
  });
}
```

**SAY WHILE TYPING**

*A function that starts one hash. The arguments: the password, a salt, the number of rounds, four hundred thousand, the output length in bytes, and the algorithm. The underscore in four hundred underscore thousand is only for reading, JavaScript ignores it. The last argument is a callback: Node calls it when the hash is ready, and I print the label and the time it took.*

*Important: this is the callback version, so Node runs the hashing on a worker thread from the libuv pool. My main thread is free.*

**TYPE chunk 3**

```js
const count = Number(process.argv[2] ?? 6);
for (let i = 1; i <= count; i++) hashOnce(`hash ${i}`);
```

**SAY WHILE TYPING**

*How many hashes to start: from the command line, with six as a default. Remember: arguments are text, so Number. Then a for loop that starts them all, one after another, with no waiting between. So all six begin at almost the same moment. What do you think will happen?*

**ASK THE ROOM** *Six slow hashes start at the same moment. If they all ran on six threads, they would all finish together. Will they?* Wait.

**RUN**

```
node threadpool.js 6
```

**YOU SEE** (about; the exact times depend on your computer)

```
hash 2 finished after 185 ms
hash 4 finished after 218 ms
hash 1 finished after 257 ms
hash 3 finished after 261 ms
hash 5 finished after 354 ms
hash 6 finished after 358 ms
```

**EXPLAIN THE RESULT**

*Four finished at around two hundred to two hundred sixty milliseconds. The last two finished at about three fifty. Two groups.*

*Why? The pool has four threads by default. The first four hashes ran at the same time. The fifth and sixth had to wait for a free thread, then run. That is why they finished about one hash-duration later.*

*Now let us change the pool size.*

**RUN**

macOS and Linux:

```
UV_THREADPOOL_SIZE=8 node threadpool.js 6
```

Windows PowerShell:

```
$env:UV_THREADPOOL_SIZE = 8; node threadpool.js 6
```

**YOU SEE** all six finishing together, about 240 ms.

**EXPLAIN THE RESULT**

*With an environment variable, I made the pool eight threads. Now all six ran together, and finished together.*

*This is the half-truth of single-threaded, made visible. Your JavaScript is on one thread. But Node keeps a pool of helper threads for work like this, file operations, and password hashing, and the default size is four. If your server hashes many passwords at once, the fifth waits.*

*It is also why the number of cores matters. If your computer has only two cores, adding threads will not make it faster.*

**IF A STUDENT ASKS** *"Does a network request use the pool?"*

*No. Network work is handled by the operating system, without helper threads. That is why a Node server can hold thousands of connections.*

---

## Demo 6 · The `forEach` trap

**GOAL:** *Show that `await` inside `forEach` does not wait, and `for...of` does.*

**VS CODE** Create `foreach-trap.js`.

**THE FINISHED FILE `foreach-trap.js`.** This is where we are going. Keep it open in your notes. Do not read it aloud: the chunks below build it in order.

```js
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const ids = [1, 2, 3];

console.log("--- forEach with await ---");
ids.forEach(async (id) => {
  await sleep(100);
  console.log("  forEach finished item", id);
});
console.log("forEach is done (but nothing has finished yet!)");

await sleep(300);

console.log("\n--- for...of with await ---");
for (const id of ids) {
  await sleep(100);
  console.log("  for...of finished item", id);
}
console.log("for...of is done (everything really finished)");
```

**TYPE chunk 1**

```js
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const ids = [1, 2, 3];
```

**SAY WHILE TYPING**

*The sleep helper again, and a list of three ids. Each id stands for one job I want to do, taking a hundred milliseconds.*

**TYPE chunk 2**

```js
console.log("--- forEach with await ---");
ids.forEach(async (id) => {
  await sleep(100);
  console.log("  forEach finished item", id);
});
console.log("forEach is done (but nothing has finished yet!)");
```

**SAY WHILE TYPING**

*The tempting way. For each, with an async function, and an await inside. It looks right: for each id, wait a hundred, then print. After it, a line that says for each is done. Now think: does for each wait for my async function? Look at the output and see.*

**TYPE chunk 3**

```js
await sleep(300);
```

**SAY WHILE TYPING**

*A pause of three hundred milliseconds. This is only so the late lines from the first block have time to show up before I start the second block.*

**TYPE chunk 4**

```js
console.log("\n--- for...of with await ---");
for (const id of ids) {
  await sleep(100);
  console.log("  for...of finished item", id);
}
console.log("for...of is done (everything really finished)");
```

**SAY WHILE TYPING**

*The right way for sequential work: a for of loop. Same await, same print. After the loop, a line that says it is done. In a for of loop, await really pauses the loop.*

**RUN**

```
node foreach-trap.js
```

**YOU SEE**

```
--- forEach with await ---
forEach is done (but nothing has finished yet!)
  forEach finished item 1
  forEach finished item 2
  forEach finished item 3

--- for...of with await ---
  for...of finished item 1
  for...of finished item 2
  for...of finished item 3
for...of is done (everything really finished)
```

**EXPLAIN THE RESULT**

*In the first block, for each ignores the promises its function returns. Each call starts, hits await, and returns. For each finishes immediately, and my next line prints "forEach is done" before any item finished. The three items finish later, while the program is already moving on.*

*In the second block, each item finishes before the next starts, and the "done" line comes last, when everything is finished.*

*So: if you need to wait, use for of, or Promise dot all with map. Never await inside for each.*

---

## Demo 7 · The four combinators (optional)

**GOAL:** *See `all`, `allSettled`, `race`, and `any` side by side, on the same three jobs.*

**VS CODE** Create `combinators.js`.

**THE FINISHED FILE `combinators.js`.** This is where we are going. Keep it open in your notes. Do not read it aloud: the chunks below build it in order.

```js
const wait = (ms, value, fail = false) =>
  new Promise((resolve, reject) => setTimeout(() => (fail ? reject(new Error(value)) : resolve(value)), ms));

const makeJobs = () => [wait(100, "fast"), wait(300, "slow"), wait(200, "broken", true)];

console.log("all:        ", await Promise.all(makeJobs()).catch((e) => "REJECTED: " + e.message));
console.log("allSettled: ", (await Promise.allSettled(makeJobs())).map((r) => r.status));
console.log("race:       ", await Promise.race(makeJobs()).catch((e) => "REJECTED: " + e.message));
console.log("any:        ", await Promise.any(makeJobs()).catch((e) => "REJECTED: " + e.message));
```

**TYPE chunk 1**

```js
const wait = (ms, value, fail = false) =>
  new Promise((resolve, reject) => setTimeout(() => (fail ? reject(new Error(value)) : resolve(value)), ms));
```

**SAY WHILE TYPING**

*A helper that makes a pretend job. Wait takes a duration, a value, and a flag: should it fail? After the time passes, it either resolves with the value, or rejects with an error that has the value as its message. The flag defaults to false.*

**TYPE chunk 2**

```js
const makeJobs = () => [wait(100, "fast"), wait(300, "slow"), wait(200, "broken", true)];
```

**SAY WHILE TYPING**

*Make jobs returns three fresh jobs: a fast one that succeeds at a hundred milliseconds, a slow one that succeeds at three hundred, and a broken one that fails at two hundred. It is a function, because I want fresh jobs for each experiment.*

**TYPE chunk 3**

```js
console.log("all:        ", await Promise.all(makeJobs()).catch((e) => "REJECTED: " + e.message));
console.log("allSettled: ", (await Promise.allSettled(makeJobs())).map((r) => r.status));
console.log("race:       ", await Promise.race(makeJobs()).catch((e) => "REJECTED: " + e.message));
console.log("any:        ", await Promise.any(makeJobs()).catch((e) => "REJECTED: " + e.message));
```

**SAY WHILE TYPING**

*Four lines, four tools, the same three jobs. Promise dot all: needs every job to succeed. Promise dot all settled: waits for every job, and tells me each status. Promise dot race: the first job to finish, success or failure, wins. Promise dot any: the first job to succeed wins.*

*Where a tool can fail, I add a catch that turns the error into a readable message. For all settled I print only the statuses, with map. Before I run it: which one will lose the data of the successful jobs?*

**RUN**

```
node combinators.js
```

**YOU SEE**

```
all:         REJECTED: broken
allSettled:  [ 'fulfilled', 'fulfilled', 'rejected' ]
race:        fast
any:         fast
```

**EXPLAIN THE RESULT**

*All: one job failed, so the whole thing is rejected. The fast and slow results are lost.*

*All settled: waits for every job and reports each status. Nothing is lost.*

*Race: the first job to finish wins. The fast one finished first. Any: the first success. Fast again. Any only fails if every job fails.*

*The choice is a decision about what a failure means.*

---

## Demo 8 · The safety net (optional)

**GOAL:** *Show that a global handler can stop the crash, and explain why it is a last resort, not a fix.*

**VS CODE** Create `unhandled.js`.

**THE FINISHED FILE `unhandled.js`.** This is where we are going. Keep it open in your notes. Do not read it aloud: the chunks below build it in order.

```js
process.on("unhandledRejection", (reason) => {
  console.log("Safety net caught an unhandled rejection:", reason.message);
});

Promise.reject(new Error("nobody caught me"));

setTimeout(() => console.log("The program is still alive after 500 ms"), 500);
```

**TYPE chunk 1**

```js
process.on("unhandledRejection", (reason) => {
  console.log("Safety net caught an unhandled rejection:", reason.message);
});
```

**SAY WHILE TYPING**

*The safety net. Process dot on lets me listen to events of the whole process. The event unhandled rejection fires when a promise fails and nobody caught it. My function receives the reason, the error, and prints its message. Because somebody handles the event, Node will not crash.*

**TYPE chunk 2**

```js
Promise.reject(new Error("nobody caught me"));
```

**SAY WHILE TYPING**

*Now I create the problem on purpose: a promise that is rejected, with no catch and no await. Nobody handles this error. In the slides, this crashed the process.*

**TYPE chunk 3**

```js
setTimeout(() => console.log("The program is still alive after 500 ms"), 500);
```

**SAY WHILE TYPING**

*And a timer, to prove the program survives: after half a second it prints that it is still alive.*

**RUN**

```
node unhandled.js
```

**YOU SEE**

```
Safety net caught an unhandled rejection: nobody caught me
The program is still alive after 500 ms
```

**EXPLAIN THE RESULT**

*The program kept running, and the timer printed its line.*

*Is this the solution? No. It is a last resort. By the time it runs, the error is far from the place that caused it, and you do not know what state the program is in. Real servers use this event to log the error, and then they usually shut down in a controlled way, and a supervisor restarts them.*

*The real fix is to handle errors where they happen, with try and catch. The safety net is only for the ones you forgot.*

---

## After the demos

- [ ] Go back to the deck and show the homework and checkpoint slides (slides 24 to 28). The words are at the end of the presentation script.
- [ ] Push the homework starter script to the shared repository.

## If it goes wrong

| Problem | What to do |
|---|---|
| The thread pool demo shows all six finishing together | Your computer may have many cores and a fast disk. Raise the count: `node threadpool.js 12`. |
| `E` and `F` swap in demo 1 | That is allowed. Say *"this exact pair is not guaranteed from the main file"* and run it again. |
| Numbers are off by a few milliseconds | *"Timers are never exact. The shape is what matters."* |
| `UV_THREADPOOL_SIZE` has no effect on Windows | Use the PowerShell form shown above, in the same terminal. |
| You blank | *"Let me read the next point from my notes."* |
