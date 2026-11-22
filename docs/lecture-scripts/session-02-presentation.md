# Session 2 presentation script: Async, and Where It Actually Runs

**Thursday 19 November, 20:00 · up to 90 minutes · the deck: `presentations/sessions/02-async-and-where-it-actually-runs`**
**Pinned sentence:** _One thread, thousands of users, because nobody waits._

> **This is the session that justifies the whole series.** CS534 teaches how to write async and await. Almost nothing teaches where it runs. Take your time here, and use the deep dives.

**This is Part 1: the presentation.** You only explain. You show the slides, and where a slide has code, you explain what the code does. You type nothing. The live coding demonstrations come later, in Part 2: [session-02-coding.md](session-02-coding.md).

---

## How to read this script

| You see               | It means                                                                                                                                                   |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| _Text in italics_     | **Say this out loud**, word for word. Everything else is an instruction to you.                                                                            |
| **SLIDE 5**           | Go to that slide. The number is in the bottom right of the deck.                                                                                           |
| **ON THE SLIDE**      | What is on the screen right now, copied exactly: the text, the tables, and the code. It is there so you can see what the students see. Do not read it out. |
| **CLICK**             | Press the right arrow once. The lines under it are what appears.                                                                                           |
| **ASK**               | Ask the room, then count to five in your head.                                                                                                             |
| **IF A STUDENT ASKS** | A ready answer to a common question. Read it only if somebody asks.                                                                                        |

**Every code block in this script is a copy of a code block on a slide.** Nothing is shown here that is not on the screen, and nothing on the screen is missing here.

**Rules for nerves.** Speak slowly. Every italic paragraph is short on purpose: one paragraph is one breath. You may read. If you lose your place, say _"let me look at my notes for a second"_ and look.

**Order of the day.** 1. Present slides 1 to 23. 2. Do the coding session (Part 2). 3. Finish with slides 24 to 28 (homework, checkpoint).

**Time.** The presentation has no fixed length. With the deep dives it takes roughly 45 to 60 minutes. Drop every **IF TIME** block when you are behind.

## Before the presentation

- [ ] Deck open: `cd presentations`, then `node scripts/run.mjs dev 2`, open the address it prints, press **F** for full screen.
- [ ] Discord: voice channel joined, screen share working, text channel open on a second screen.

## The slides in this part

| Slide | Topic                                      |
| ----- | ------------------------------------------ |
| 1     | Cover                                      |
| 2     | What we'll do                              |
| 3     | Session 1, the common slips                |
| 4     | Does async make code faster?               |
| 5     | The same job, three ways                   |
| 6     | What prints, in what order?                |
| 7     | The answer, and why                        |
| 8     | I/O is slow                                |
| 9     | One thread, one loop                       |
| 10    | Microtasks jump the queue                  |
| 11    | process.nextTick: name it, move on         |
| 12    | "Single-threaded" is a half-truth          |
| 13    | Waiting is fine. Working blocks.           |
| 14    | Two handlers: wait and work                |
| 15    | Two requests, same moment                  |
| 16    | One request poisons everyone               |
| 17    | Sequential by accident                     |
| 18    | Five seconds or one                        |
| 19    | Pick the tool for the failure              |
| 20    | When one of them fails                     |
| 21    | A timeout with race                        |
| 22    | A promise rejects and nobody catches it... |
| 23    | The promise nobody catches                 |
| 24    | The usual mistakes                         |
| 25    | The starter script                         |
| 26    | Make it fast                               |
| 27    | Six myths, busted                          |
| 28    | You made it! Session 2 ✓                   |

---

## SLIDE 1 · Cover

**ON THE SLIDE**

- Node.js · JavaScript on the server
- Session 2
- Async, and Where It Actually Runs
- Thu 19 Nov · 20:00
- CS534 · optional workshop

_Welcome to session two. Last time we learned what Node is. Today we learn how it waits, and why that one skill is what lets Node serve many people at the same time._

**CLICK**

Appears:

- One thread, thousands of users — because nobody waits.

_Keep this sentence in your head: one thread, thousands of users, because nobody waits. By the end, you will be able to explain it, and show it with a few lines of code._

## SLIDE 2 · What we'll do

**ON THE SLIDE**

Jessie's speech bubble: “Welcome back!”

_Welcome back! Let me tell you the shape of today before we start._

**CLICK**

Appears:

- 1
- Predict the output
- sync, timers and promises, in what order?

Jessie's speech bubble: “First: a puzzle.”

_We begin with a puzzle: in what order does code actually run? Most people guess wrong, and that is the point._

**CLICK**

Appears:

- 2
- The event loop
- one thread, thousands of users

Jessie's speech bubble: “Then: where async really runs.”

_Then the event loop: the machine that decides what runs next._

**CLICK**

Appears:

- 3
- Blocking the loop
- how a Node server dies

Jessie's speech bubble: “Then: what freezes a server.”

_Then blocking: the one mistake that kills a Node server, and I will show you how to cause it on purpose._

**CLICK**

Appears:

- 4
- Together, and failing together
- all , allSettled , race

Jessie's speech bubble: “Then: many tasks at once.”

_Then doing many things together, and what happens when some of them fail._

**CLICK**

Appears:

- 5
- Homework: make it fast
- five files, one of them missing

Jessie's speech bubble: “And a script to speed up!”

_And the homework: a slow script that you will make fast._

## SLIDE 3 · Session 1, the common slips

**ON THE SLIDE**

| You see                          | Why                                                                    | Fix                                 |
| -------------------------------- | ---------------------------------------------------------------------- | ----------------------------------- |
| wrong argument read              | process.argv[0] is node, [1] is the script, [2] is your first argument | read process.argv[2]                |
| crash with no argument           | nobody handled the empty case                                          | check, print usage, process.exit(1) |
| Cannot use import statement      | no "type": "module" in package.json                                    | add it                              |
| node_modules or .env in the repo | not in .gitignore                                                      | ignore both, remove from Git        |

_Before we start, a review of session one. This table is made from your real homework. Do not read it as a list of rules. Read it as a list of symptoms. Each row starts with something you saw on the screen, then the cause, then the fix._

_The one I want you to remember is the first. Argv index zero is Node itself, so your own first argument is index two. Everyone makes that mistake once. The rest follow the same pattern: an error message, a cause, a one-line fix._

**CLICK**

Appears:

- One anonymised homework goes on screen and we fix it together. Check your own repository for node_modules and .env now.

_I will put one anonymised homework on the screen and we fix it together. And please, right now, check your own repository for node modules and dot env. A secret in Git is hard to take back._

## SLIDE 4 · Does async make code faster?

**ON THE SLIDE**

Jessie's speech bubble: “Does async make code faster?”

_A question I want a quick answer to. If I make my code asynchronous, does it run faster?_

**ASK** _Type yes or no in the chat._ Wait.

**CLICK**

Appears:

- Nope.

Jessie's speech bubble: “Nope!”

_No. And many of you guessed yes, so let me explain why._

**CLICK**

Appears:

- It makes code non-blocking: other work can run while you wait. The work itself takes the same time.

Jessie's speech bubble: “It makes it non-blocking.”

_If a job takes two seconds, it takes two seconds, with or without async. What async changes is what the program does during those two seconds: instead of standing still, it can do other work. So async does not make anything faster. It stops one slow thing from blocking everything else. This is the sentence the whole session rests on._

## SLIDE 5 · The same job, three ways

**ON THE SLIDE**

```js
// 1. callback
readFile("package.json", "utf-8", (err, text) => {
  if (err) throw err;
  console.log("callback:", text.length, "characters");
});

// 2. promise
readFileAsync("package.json", "utf-8").then((text) =>
  console.log("promise: ", text.length, "characters"),
);

// 3. await
const text = await readFileAsync("package.json", "utf-8");
console.log("await:   ", text.length, "characters");
```

_A recap of what you know from CS five thirty-four. Here is one job, reading a file, written three ways. Do not study the syntax. Look at how the style changes._

_In the first, you hand Node a function and say: call this when you are done. That is a callback. In the second, the same call gives you a promise, an object that stands for a result that has not arrived yet, and you attach what to do next with dot then. In the third, await lets you write it as if it were normal top to bottom code, while Node still does not block._

_These are three ways of saying the same thing: do this slow job, and continue with the result later. Today we care about what happens in the meantime._

**CLICK**

Appears:

- All three print the same number, but not in the order they are written : on the checked machine it was callback, await, promise. That is a first hint of what today is about. Callbacks, then promises, then async / await : you are confirming this, not learning it.

_Here is the surprise. All three print the same number, but not in the order they were written. On the machine where I checked, the callback came first, then await, then the promise. Why is the order not the order of the code? That is exactly today's question._

## SLIDE 6 · What prints, in what order?

**ON THE SLIDE**

- order.js

```js
console.log("1. sync");

setTimeout(() => {
  console.log("2. setTimeout 0");
}, 0);

Promise.resolve().then(() => {
  console.log("3. promise");
});

console.log("4. sync, end of file");
```

- node order.js
- Predict the order first →

Jessie's speech bubble: “Predict first!”

_Now a puzzle, and I want you to commit to a guess before we run anything. The code has four prints: two plain, one inside a timer with a delay of zero, and one inside a promise._

_Think about it: a delay of zero sounds like run right now. And a promise that is already finished sounds like run right now too. So which one is first, the timer or the promise?_

**ASK** _In what order do the four lines print? Write your guess in the chat._ Wait. Count to five in your head.

**CLICK**

Appears:

- 1. sync
- the file runs top to bottom first

Jessie's speech bubble: “Sync code goes first.”

_The plain code goes first, from top to bottom, because nothing else can run until the file has finished running. Everything scheduled is only registered at this point, not executed._

**CLICK**

Appears:

- 4. sync, end of file
- still the same synchronous run

Jessie's speech bubble: “Still sync.”

_Next, the last plain line. Same reason: we are still inside the original run of the file._

**CLICK**

Appears:

- 3. promise
- a microtask: runs before the next phase

Jessie's speech bubble: “The promise beats the timer!”

_Now the first scheduled thing: the promise callback. Promise callbacks are called microtasks, and Node empties that queue as soon as the current code finishes, before it looks at anything else._

**CLICK**

Appears:

- 2. setTimeout 0
- a timer: waits for the next loop turn
- Written second , printed last . Promise callbacks jump the queue.

Jessie's speech bubble: “Written second, printed last.”

_And last, the timer. A delay of zero does not mean right now. It means: as soon as the loop gets to the timers step, which comes after the microtasks. Written second, printed last._

## SLIDE 7 · The answer, and why

**ON THE SLIDE**

```js
console.log("1. sync");
setTimeout(() => console.log("2. setTimeout 0"), 0);
Promise.resolve().then(() => console.log("3. promise"));
console.log("4. sync, end of file");
```

_Same program, written compactly. I show it again so you can see that the order does not depend on the formatting, only on what kind of thing each line schedules._

**CLICK**

Appears:

```text
1. sync
4. sync, end of file
3. promise
2. setTimeout 0
```

_The answer. If you got it wrong, good. It means you are one of the many people for whom this is not obvious._

**CLICK**

Appears:

- Sync code first. Then microtasks (promise callbacks). Then the timer. A timer of 0 ms still waits for the next trip around the loop.

_The rule in one sentence: plain code, then promise callbacks, then timers. A timer of zero is a request for the next trip around the loop, not for this one. Keep it, we will use it all session._

## SLIDE 8 · I/O is slow

**ON THE SLIDE**

- CPU does a step in about a nanosecond.

Jessie's speech bubble: “Why is waiting the problem?”

_Why does Node work this way at all? Think about speed. A processor does one step in about a nanosecond._

**CLICK**

Appears:

- A database or network call takes milliseconds: roughly a million times longer .

Jessie's speech bubble: “A database call is a million times slower than the CPU.”

_Now compare. A database call or a network call takes milliseconds. A millisecond is a million nanoseconds. So while we wait for a database, the processor could have done a million steps. Waiting is expensive._

**CLICK**

Appears:

- In a browser, waiting freezes one tab . On a server it freezes every user .

Jessie's speech bubble: “On a server, one wait must not stop everyone.”

_In a browser, waiting freezes one tab and one person is annoyed. On a server, if we wait the wrong way, we freeze every user at once. So a server must be able to wait for one person without making everybody else wait. That is the problem Node's design solves._

## SLIDE 9 · One thread, one loop

**ON THE SLIDE**

- 1
- timers
- 2
- I/O callbacks
- 3
- setImmediate
- 4
- close handlers
- ↻ ...and round again, forever
- microtasks
- Promise callbacks. The whole queue empties between every step above .

Jessie's speech bubble: “This is the loop.”

_This is the event loop. Think of it as a very organised waiter in a restaurant with one waiter. He walks the same circle all day: check timers, check finished I O, and so on. He never stands at the kitchen door waiting for one dish. If a dish is not ready, he goes to the next table._

**CLICK**

Appears:

Jessie's speech bubble: “Timers first.”

_First stop: timers. If a timer's time has come, run its function._

**CLICK**

Appears:

Jessie's speech bubble: “Then I/O callbacks.”

_Second stop: I O callbacks. These are the results that came back from the outside world: a file was read, a network answer arrived._

**CLICK**

Appears:

Jessie's speech bubble: “Then setImmediate and close.”

_Third and fourth: set immediate, and close handlers. Rarely important, but now you know the circle exists. And then the arrow says: round again, forever._

**CLICK**

Appears:

Jessie's speech bubble: “Microtasks empty between every step!”

_The special part is at the bottom. Microtasks, which means promise callbacks, are not a stop on the circle. They are emptied between every single step. That is why a promise always beats a timer._

**CLICK**

Appears:

Jessie's speech bubble: “One thread, thousands of users.”

_And here is the one thread, thousands of users idea. One waiter, one circle, and no waiting at any table._

## SLIDE 10 · Microtasks jump the queue

**ON THE SLIDE**

- The loop takes callbacks from queues and runs them, forever: timers , then I/O callbacks , then setImmediate , then close handlers .
- Promise callbacks ( microtasks ) drain completely between every phase .
- That is why Promise.resolve().then() always beats setTimeout(fn, 0) , whichever was scheduled first.

_This slide is the explanation in words, so I will not read it. I will give you the reason it is useful. To predict the order of any piece of async code, you do not need to know how Node is built. You need to know three things: plain code first, promises next, timers after. The phases on the previous slide are just the proof._

**CLICK**

Appears:

- Keep this at a useful level of detail. You need the order of phases to predict output, not to memorise libuv.

_Keep it at that level. You need the order of the phases to predict your output. You do not need to memorise how libuv is implemented._

## SLIDE 11 · process.nextTick: name it, move on

**ON THE SLIDE**

```js
process.nextTick(() => console.log("5. nextTick"));
```

- In a "type": "module" project (every student’s), 5. nextTick prints after 3. promise : the file itself runs inside a promise job.
- In a CommonJS file the order is the reverse, which is what most tutorials show.

_One more tool, and I only mention it so you will recognise it. Process dot next tick is a way to jump the queue even more than a promise does._

_The two notes explain a trap: in a project like yours, with type module, a next tick prints after the promise. In an old CommonJS file it prints before. Same code, opposite order, depending on the file type. That is a good reason never to rely on this order._

**CLICK**

Appears:

- nextTick jumps even further ahead of the queue. You will rarely need it. Do not use it to settle a bet about ordering.

_So: name it, recognise it, and do not use it to win arguments about ordering. In real code you will almost never need it._

## SLIDE 12 · "Single-threaded" is a half-truth

**ON THE SLIDE**

- Your JavaScript runs on one thread .

Jessie's speech bubble: “Single-threaded is a half-truth.”

_People say Node is single-threaded. That is a half-truth, and it matters to get it right. Your own JavaScript really does run on one thread. Only one function of yours runs at any moment._

**CLICK**

Appears:

- But libuv keeps a thread pool for file and crypto work...

Jessie's speech bubble: “libuv keeps a thread pool for files and crypto.”

_But Node does not do everything on that thread. For work like reading files and hashing passwords, there is a pool of helper threads that you never see. Your thread hands the job over and goes back to the loop._

**CLICK**

Appears:

- ...and network I/O is handled by the operating system , not by threads. Nobody waits for you.

Jessie's speech bubble: “Network I/O belongs to the operating system.”

_And for network traffic, not even helper threads are used: the operating system tells Node when data arrives. This is why one Node process can hold thousands of connections. In the coding session we will see the thread pool with our own eyes._

## SLIDE 13 · Waiting is fine. Working blocks.

**ON THE SLIDE**

- /async: waiting
- /blocking: working

Jessie's speech bubble: “Two handlers: one waits, one works.”

_Now the dangerous part. We have a server with two kinds of request: one that waits, and one that works. Waiting means the thread is free. Working means the thread is busy doing calculations. I will show the result first, and the code on the next slide._

**CLICK**

Appears:

- Both answered after 2 s

Jessie's speech bubble: “Waiting: both done in 2 seconds.”

_Two users ask for the waiting one at the same time. Both are answered after two seconds. The server overlapped them: while the first was waiting, it started the second._

**CLICK**

Appears:

- The second one waited: 4 s
- Blocking one request froze everyone .

Jessie's speech bubble: “Working: the second request waits!”

_Now two users ask for the working one. The second user's answer takes four seconds, not two. Why? The first request kept the only thread busy for two full seconds, so the second request could not even start until the first was done. One user's work blocked another user._

## SLIDE 14 · Two handlers: wait and work

**ON THE SLIDE**

```js
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function blockFor(ms) {
  const end = Date.now() + ms;
  while (Date.now() < end) {} // a busy loop: nothing else can run
}

const server = http.createServer(async (req, res) => {
  if (req.url === "/async") {
    await sleep(2000); // waiting: the loop is free
    res.end("async done\n");
  } else if (req.url === "/blocking") {
    blockFor(2000); // working: the loop is stuck
    res.end("blocking done\n");
  } else {
    res.end("ok\n");
  }
});
```

_Here is the server that produced those numbers. Let me tell you what it does, not what each word says._

_It has two helpers. One is a sleep, a pause that does not block anything. The other is a loop that does nothing useful but keeps running until the clock says time is up. That loop is a stand-in for real heavy work, like compressing an image or looping over a million records._

_Then the server decides by the URL. For the async path it awaits the pause, which is waiting: the thread is free during that time. For the blocking path it runs the busy loop, which is working: the thread is stuck. The comments in the code say exactly that. Same two seconds of duration, completely different effect on everybody else._

**CLICK**

Appears:

- Do not explain the server. On Thursday you build one from nothing.

_Do not worry about how to build a server yet. On Thursday you will build one from nothing. Today only the two behaviours matter._

## SLIDE 15 · Two requests, same moment

**ON THE SLIDE**

```js
// hit.js: send two requests at once, time both
const path = process.argv[2] ?? "async";
const url = `http://localhost:3000/${path}`;
console.time(`two requests to /${path}`);
await Promise.all([
  fetch(url).then((r) => r.text()),
  fetch(url).then((r) => r.text()),
]);
console.timeEnd(`two requests to /${path}`);
```

_This is the tool that measures the difference. It sends the same request twice at once, then prints how long both took._

_The interesting part is the middle. We start two fetches without awaiting them one by one, put them in a Promise dot all, and wait for both. That way the two requests really are sent at the same moment, exactly like two users arriving together. Console dot time and time end are just a stopwatch. And the first line lets us choose which path to hit from the command line, with async as the default._

**CLICK**

Appears:

```text
$ node hit.js async       two requests to /async: 2.07s
$ node hit.js blocking    two requests to /blocking: 4.05s
```

_Here are the measurements. About two seconds for the async path, and about four for the blocking one._

**CLICK**

Appears:

- Async: both done in 2 seconds, they interleaved. Blocking: the second request waited for the first .

_The numbers say what we predicted. With waiting, requests overlap. With working, they queue up behind each other._

## SLIDE 16 · One request poisons everyone

**ON THE SLIDE**

```js
// poison.js: start a blocking request, then time one that should be instant
const slow = fetch("http://localhost:3000/blocking").then((r) => r.text());
await sleep(200);
console.time("GET / (should be instant)");
await fetch("http://localhost:3000/").then((r) => r.text());
console.timeEnd("GET / (should be instant)");
await slow;
```

_It gets worse. This script is a poison test. It starts a request that blocks the server, then, a moment later, asks for something that should be instant, and times it._

_The trick is the order. We start the slow request without awaiting it, so it is running in the background. We pause briefly, to be sure the server has started working on it. Then we time a plain, trivial request. If the server were healthy, that would take a few milliseconds._

**CLICK**

Appears:

```text
GET / (should be instant): 1.8s
```

_It took almost two seconds._

**CLICK**

Appears:

- An instant request took almost two seconds, because another user's request was working . This is how a Node server dies in production. await was never the problem. CPU work is.

_A trivial request waited almost two seconds because a different user's request was hogging the thread. This is exactly how Node servers die in production, and it is not the fault of await. It is the fault of heavy work running on the one thread. Remember this picture, because in session six we will meet a regular expression that does the same thing by accident._

## SLIDE 17 · Sequential by accident

**ON THE SLIDE**

- for (...) await task()
- await Promise.all(tasks)

Jessie's speech bubble: “Five tasks, one second each.”

_Now the second half of the day: doing several things together. Imagine five tasks that each need one second of waiting, like five database calls. The slide shows two ways of organising them._

**CLICK**

Appears:

- 5 seconds

Jessie's speech bubble: “One after another: 5 seconds.”

_In the first, each task starts only after the previous one is done, because an await sits inside a loop. The waits add up to five seconds. Nothing here is slow in the processor sense. We are simply standing in a queue for no reason._

**CLICK**

Appears:

- 1 second
- Independent work should start together .

Jessie's speech bubble: “Together: 1 second.”

_In the second, we start all five first and then wait for all of them. The waits overlap, like five people boiling water on five stoves instead of one person boiling on one stove five times. The total is the longest single task: one second. The rule: if the tasks do not depend on each other, start them together._

## SLIDE 18 · Five seconds or one

**ON THE SLIDE**

```js
const task = async (n) => {
  await sleep(1000);
  return `task ${n}`;
};

console.time("one after another");
for (const n of [1, 2, 3, 4, 5]) {
  await task(n); // waits before starting the next
}
console.timeEnd("one after another"); // about 5 s

console.time("together");
const results = await Promise.all([1, 2, 3, 4, 5].map(task));
console.timeEnd("together"); // about 1 s
```

_Here is the code behind that picture. The task is a stand-in for a one-second wait. The only real difference between the two blocks is where the await is._

_In the first block, the await is inside the loop, so the loop cannot move to the next number until the current task is completely finished. In the second block, map calls the task for every number immediately. Each call returns a promise, so we get five promises, all already running, and Promise dot all is simply the place where we wait for the last of them._

_The comments give the timings: about five seconds and about one._

**CLICK**

Appears:

- await in a loop over independent work is sequential by accident: the most common backend performance bug there is.

_This mistake has a name: sequential by accident. It looks perfectly correct, it gives the right answer, and it is five times slower than necessary. It is the most common performance bug in backend code._

**CLICK**

Appears:

- await inside forEach does not wait at all: forEach ignores the promises. Use for...of or Promise.all with map .

_And its cousin, which is even sneakier. Await inside for each looks like it waits, but for each throws away the promises its function returns, so it does not wait at all. The code after it runs too early. Use for of if you need the order, or map with Promise dot all if you want everything together._

## SLIDE 19 · Pick the tool for the failure

**ON THE SLIDE**

Jessie's speech bubble: “And when one fails?”

_Next question. We start five things together, and one of them fails. What happens to the other four? There are three tools, and which one you choose is a decision about what a failure means in your program._

**CLICK**

Appears:

- Promise.all
- one fails
- rejects at once. The other results are lost.

Jessie's speech bubble: “all: everything is lost.”

_Promise dot all is all or nothing. The moment one fails, it fails, and you lose the results of the others even if they succeeded. Right for a case like: I need all five parts to build one page._

**CLICK**

Appears:

- Promise.allSettled
- waits for all and reports every outcome.

Jessie's speech bubble: “allSettled: every outcome.”

_All settled never fails. It waits for everything and gives you a report of what succeeded and what failed. Right for independent jobs, like sending five emails: one failure should not cancel the other four._

**CLICK**

Appears:

- Promise.race
- first to finish
- wins. This is how a timeout is built.
- The choice is a decision about what a failure means .

Jessie's speech bubble: “race: the first one wins.”

_Race is a competition: the first to finish, win or lose, decides the result. Its best use is a timeout, which we see in a moment. Choose the tool by asking: what should happen if one of them fails?_

## SLIDE 20 · When one of them fails

**ON THE SLIDE**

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
console.log(
  settled.map((s) =>
    s.status === "fulfilled" ? s.value : `FAILED (${s.reason.message})`,
  ),
);
```

_Let me show all and all settled on the same tasks, so you can see the difference in the output. The tasks take longer the bigger their number, and number three is rigged to fail._

_The first block uses Promise dot all inside a try, so we catch the failure. The second block uses all settled on the very same tasks and prints one line per task, saying either its value or that it failed._

**CLICK**

Appears:

```text
Promise.all rejected: task 3 failed
[ 'task 1', 'task 2', 'FAILED (task 3 failed)', 'task 4', 'task 5' ]
```

_All rejected with the message from task three, and nothing else. All settled returned five entries, four good and one marked as failed._

**CLICK**

Appears:

- all loses the other four results. allSettled reports all five. Which do you want? That depends on what a failure should mean for your program.

_Notice what all threw away: four perfectly good results, because of one failure. Whether that is acceptable depends on your program. There is no right answer, only a right answer for your case._

## SLIDE 21 · A timeout with race

**ON THE SLIDE**

```js
const timeout = (ms) =>
  new Promise((_, reject) =>
    setTimeout(() => reject(new Error("timed out")), ms),
  );

try {
  console.log(
    await Promise.race([sleep(2000).then(() => "slow result"), timeout(500)]),
  );
} catch (err) {
  console.log(err.message); // timed out, after half a second
}
```

_Race is how you build a timeout. The idea is a competition between the real work and a clock that is built to lose. The timeout helper is a promise that never succeeds. It only fails, after some milliseconds, with the message timed out._

_We race a slow job, two seconds, against a timeout of half a second. The timeout finishes first, by failing, so race fails, and our catch prints timed out. Change the numbers and the real work wins instead._

**CLICK**

Appears:

- race takes the first to finish , win or lose. Race the real work against a rejecting timer and you have a timeout in about five lines.

_Remember the rule: race gives the first result, whether good or bad. Real work against a failing timer is a timeout in about five lines, with no special library._

## SLIDE 22 · A promise rejects and nobody catches it...

**ON THE SLIDE**

Jessie's speech bubble: “No catch is not 'ignore it'.”

_A question about a dangerous silence. A promise fails, and nobody wrote a catch for it. What happens?_

**CLICK**

Appears:

- Crash.

Jessie's speech bubble: “It is 'crash'.”

_The process crashes._

**CLICK**

Appears:

- Not a warning: the process exits with an error. Handle it, or decide what should happen.

Jessie's speech bubble: “An unhandled rejection kills the process.”

_Many people expect a quiet warning and the program continuing. It does not. Node treats a failure that nobody handled as a serious bug and stops the whole process. Not having a catch is not the same as ignoring the error. It means crash._

## SLIDE 23 · The promise nobody catches

**ON THE SLIDE**

```js
Promise.reject(new Error("nobody catches me"));
setTimeout(() => console.log("this line never prints"), 1000);
```

_Two lines to prove it. The first creates a failed promise that nobody handles. The second is a timer that would print a message after one second, if the program were still alive._

**CLICK**

Appears:

```text
Error: nobody catches me
$ echo $?
1
```

_Here is what happens: the error, and an exit code of one. Remember exit codes from session one: nonzero means failure._

**CLICK**

Appears:

- The process exits with an error and exit code 1 ; the second line never prints. try / catch works around await . No catch is not "ignore it". It is "crash".

_The second line never prints, because the process was already dead. So in real programs, decide where each promise's errors are handled. Try and catch works with await, and a catch on the chain works without it._

---

# SHOW THE REST AFTER THE CODING SESSION

_Stop here. Go to Part 2, the coding session. When the demonstrations are done, come back and show the slides below._

---

## SLIDE 24 · The usual mistakes

**ON THE SLIDE**

| Mistake                                                  | Why it hurts                                  | Fix                             |
| -------------------------------------------------------- | --------------------------------------------- | ------------------------------- |
| "async makes code faster"                                | it only makes it non-blocking                 | say which one you mean          |
| await in a loop over independent work                    | sequential by accident                        | Promise.all                     |
| await inside forEach                                     | does not wait at all                          | for...of , or map + Promise.all |
| setTimeout(fn, 100) expected at exactly 100 ms           | it is no earlier than 100 ms                  | never rely on exact timing      |
| Promise.all where one failure should not cancel the rest | the other results are lost                    | allSettled                      |
| a catch that only logs                                   | the program carries on as if nothing happened | decide what happens next        |

_These are the mistakes you will meet in your own code. I will not read the table. I will tell you the three that cost the most._

_Await in a loop over independent work. It gives right answers slowly, so nobody notices. Await inside for each. It gives wrong answers, sometimes only on busy days. And a catch that only logs. The program carries on as if nothing happened, with a half-finished result. Everything else in the table is a variation of those three._

## SLIDE 25 · The starter script

**ON THE SLIDE**

- process-files.js plus a data/ folder with four small files.
- It lists five files; missing.txt does not exist.
- It waits 1.6 seconds per file: five files take about eight seconds .
- As provided it crashes at the missing file after about five seconds. You see the crash first and the slowness second. Both are the task.

_Now your homework, and I want you to see it as a story. I give you a starter script that lists five files, and one of them does not exist. It waits one point six seconds per file, so five files take eight seconds. And because of the missing file, it crashes after about five._

_So you will see two problems in that order: first the crash, then the slowness. Both are your task._

**CLICK**

Appears:

- In three README sentences, explain why it was slow . "It wasn't async" is not an answer: name the mechanism.

_And one thing is required in writing. In three sentences in your README, explain why it was slow, and name the mechanism. "It was not async" is not enough, because it does not say what was actually waiting for what. If you can explain it, you understood today._

## SLIDE 26 · Make it fast

**ON THE SLIDE**

- Process the five files together, not one by one
- One file is missing: survive it
- Report the failure at the end
- README: why was it slow? Name the mechanism
- What does "done" look like? →

Jessie's speech bubble: “Your homework!”

_Here is the homework as a checklist. There are four items. Make it process the files together, make it survive the missing file, report that failure at the end instead of crashing, and write the three README sentences. Do them in that order, and run the script after each step, so you can see what each change does._

**CLICK**

Appears:

- ✓

Jessie's speech bubble: “Make it faster.”

_Step one is the speed-up. Remember this morning's rule: independent work should start together._

**CLICK**

Appears:

Jessie's speech bubble: “Survive the missing file.”

_Step two: survive the missing file. Think about which of the three tools from today you want._

**CLICK**

Appears:

Jessie's speech bubble: “Report the failure at the end.”

_Step three: the report. The failure should not disappear. It should be printed at the end._

**CLICK**

Appears:

Jessie's speech bubble: “Three sentences: why was it slow?”

_And the explanation. Write it after the code works, because then you will know what you actually fixed._

**CLICK**

Appears:

- acceptance

```js
console.time: 8 s → about 1.6 s
a.txt: 12 words
b.txt: 9 words
c.txt: 14 words
e.txt: 7 words
FAILED: missing.txt (ENOENT)
```

Jessie's speech bubble: “That is what done looks like.”

_This is what done looks like: the time goes from about eight seconds to about one point six, and the output has one line per good file, plus one line for the failure at the end. Compare your output to this._

## SLIDE 27 · Six myths, busted

**ON THE SLIDE**

- myth
- “Async makes code faster.”
- truth
- It makes it non-blocking. The work takes the same time.
- myth
- “await in a loop is fine.”
- truth
- For independent work it is sequential by accident. Use Promise.all.
- myth
- “await inside forEach waits.”
- truth
- forEach does not wait for anything. Use for...of or Promise.all with map.
- myth
- “setTimeout(fn, 100) runs at 100 ms.”
- truth
- No earlier than 100 ms. Never exactly.
- myth
- “Promise.all keeps the other results.”
- truth
- It rejects at once. Use allSettled to get every outcome.
- myth
- “A catch that logs is handling it.”
- truth
- Decide what the program does after the failure.
- Click to flip the myths →

Jessie's speech bubble: “Think you know?”

_Six myths. Before I flip each card, try to say in your head whether it is true. Most of the cards sum up today in one sentence._

**CLICK**

Appears:

Jessie's speech bubble: “Myth one...”

_The first myth is the one we started with: async does not make code faster, only non-blocking._

**CLICK**

Appears:

Jessie's speech bubble: “Myth two...”

_Await in a loop is correct code that is accidentally slow when the work is independent._

**CLICK**

Appears:

Jessie's speech bubble: “Myth three...”

_Await inside for each does not wait at all, because for each ignores the promises._

**CLICK**

Appears:

Jessie's speech bubble: “Myth four...”

_Set timeout of a hundred means no earlier than a hundred, never exactly a hundred. The loop is busy with other work._

**CLICK**

Appears:

Jessie's speech bubble: “Myth five...”

_Promise dot all loses the successful results when one fails. All settled keeps everything._

**CLICK**

Appears:

Jessie's speech bubble: “Six myths, busted!”

_And a catch that only logs does not handle the problem. Decide what the program does next._

## SLIDE 28 · You made it! Session 2 ✓

**ON THE SLIDE**

- Push your faster script to your repo and post it in #homework as S2
- Stuck? Tag me: @Jessie
- Next: Files and Streams

_You made it! Push your faster script and post it in the homework channel with S two. If you are stuck, tag me. Next time: files and streams. Thank you!_

---

# Questions students often ask

**IF A STUDENT ASKS** _"Is JavaScript asynchronous or synchronous?"_

_The language runs your code synchronously, one line at a time. But the environment, the runtime, lets you schedule things for later: timers, network, files. The asynchronous behaviour comes from the runtime and the event loop, not from the language itself._

**IF A STUDENT ASKS** _"Is async the same as parallel?"_

_No. Async means: do not wait, work on something else meanwhile. Parallel means: do two things at the same instant, on different processors. Node runs your JavaScript on one thread, so it is concurrent, not parallel. The waiting happens in parallel, in the operating system, but your code runs one piece at a time._

**IF A STUDENT ASKS** _"What does await actually do?"_

_It pauses the current async function, and gives control back to the event loop. When the promise is ready, the function continues from the same place. The rest of the program is not paused._

**IF A STUDENT ASKS** _"What happens if I forget await?"_

_You get the promise itself, not its value. Printing it shows "Promise pending". And if it fails, nobody catches the error, which can crash the process. Forgetting await is one of the most common mistakes._

**IF A STUDENT ASKS** _"What is a callback, in plain words?"_

_A function you give to someone else, to call later, when something is finished. "Call me back when you are done." Callbacks are how asynchronous code worked before promises._

**IF A STUDENT ASKS** _"What is callback hell?"_

_When you have callbacks inside callbacks inside callbacks, going deeper each time, the code drifts to the right and becomes hard to read and handle errors. Promises and await were created to fix that._

**IF A STUDENT ASKS** _"Should I use set immediate or set timeout zero?"_

_Rarely either. If you need to run something right after the current work, a promise is clearer. Set immediate runs in the check phase, after the I O phase. Inside an I O callback it is always before a timer of zero. Outside, the order between them can vary._

**IF A STUDENT ASKS** _"How do I run heavy calculations without blocking?"_

_Worker threads, a separate process, or a separate service. It is beyond this series, but it is on the where-to-go-next list._

---
