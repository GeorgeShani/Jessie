# Session 2 presentation script: Async, and Where It Actually Runs

**Thursday 19 November, 20:00 · up to 90 minutes · the deck: `presentations/sessions/02-async-and-where-it-actually-runs`**
**Pinned sentence:** *One thread, thousands of users, because nobody waits.*
> **This is the session that justifies the whole series.** CS534 teaches how to write async and await. Almost nothing teaches where it runs. Take your time here, and use the deep dives.

**This is Part 1: the presentation.** You only explain. You show the slides, and where a slide has code, you explain what the code does. You type nothing. The live coding demonstrations come later, in Part 2: [session-02-coding.md](session-02-coding.md).

---

## How to read this script

| You see | It means |
|---|---|
| *Text in italics* | **Say this out loud**, word for word. Everything else is an instruction to you. |
| **SLIDE 5** | Go to that slide. The number is in the bottom right of the deck. |
| **CLICK** | Press the right arrow once. The next item appears. |
| **EXPLAIN THE CODE** | The code is on the slide (or in the finished file). Explain it line by line from the italic text. The code is repeated here so you can read along. |
| **DEEP DIVE · CORE** | A deeper explanation of the topic. Say it. |
| **DEEP DIVE · IF TIME** | An even deeper layer. Say it only if you are on schedule. |
| **IF A STUDENT ASKS** | A ready answer to a common question. Read it only if somebody asks. |
| **ASK** | Ask the room, then count to five in your head. |

**Rules for nerves.** Speak slowly. Every italic paragraph is short on purpose: one paragraph is one breath. You may read. If you lose your place, say *"let me look at my notes for a second"* and look.

**Order of the day.** 1. Present slides 1 to 23. 2. Do the coding session (Part 2). 3. Finish with slides 24 to 28 (homework, checkpoint).

**Time.** The presentation has no fixed length. With the deep dives it takes roughly 45 to 60 minutes. Drop every **IF TIME** block when you are behind.

## Before the presentation

- [ ] Deck open: `cd presentations`, then `node scripts/run.mjs dev 2`, open the address it prints, press **F** for full screen.
- [ ] Discord: voice channel joined, screen share working, text channel open on a second screen.

## The slides in this part

| Slide | Topic |
|---|---|
| 1 | Cover |
| 2 | What we'll do |
| 3 | Session 1, the common slips |
| 4 | "Does async make code faster?" |
| 5 | The same job, three ways |
| 6 | What prints, in what order? |
| 8 | I/O is slow |
| 9 | One thread, one loop |
| 10 | Microtasks jump the queue |
| 11 | process.nextTick |
| 12 | "Single-threaded" is a half-truth |
| 13 | Waiting is fine. Working blocks. |
| 16 | One request poisons everyone |
| 17 | Sequential by accident |
| 18 | Five seconds or one |
| 19 | Pick the tool for the failure |
| 20 | When one of them fails |
| 21 | A timeout with race |
| 22 | "A promise rejects and nobody catches it" |
| 23 | The promise nobody catches |
| 24 | The usual mistakes |
| 25 | The starter script |
| 26 | Make it fast |
| 27 | Six myths, busted |
| 28 | Checkpoint |

---

## SLIDE 1 · Cover

*Welcome back, everyone. This is session two. Today is the session I care about most.*

*The pinned sentence: one thread, thousands of users, because nobody waits. By the end you will know exactly what that means.*

## SLIDE 2 · What we'll do

**CLICK** five times, one row each.

**CLICK** *One: predict the output of some mixed code. Sync, timers, and promises.*

**CLICK** *Two: the event loop. One thread, thousands of users.*

**CLICK** *Three: blocking the loop. This is how a Node server dies.*

**CLICK** *Four: running many things together, and what happens when one fails.*

**CLICK** *Five: your homework. A script to make fast, with five files, one of them missing.*

## SLIDE 3 · Session 1, the common slips

*First, a quick review of last session. Ten minutes.*

*Here are the four slips I see most.*

*One: reading the wrong argument. Process dot argv index zero is the Node binary, one is the script, two is your first argument.*

*Two: a crash when there is no argument. A good program checks for it, prints how to use it, and exits with code one.*

*Three: the error "cannot use import statement". It means package dot json has no type module, so Node treats the file as the old CommonJS style.*

*Four: node modules or dot env in your repository. Both must go in dot gitignore. If a real secret was committed, treat it as leaked.*

**CLICK** *I will put one anonymised homework on the screen, and we fix it together.*

**IF YOU BLANK:** *Let us look at what the code does when no argument is given.*

*Please check your own repository for node modules and dot env right now.*

---

## SLIDE 4 · "Does async make code faster?"

*A question to start. Does async make code faster?*

**ASK** Wait for a few answers.

**CLICK** *Nope.*

**CLICK** *It makes code non-blocking. Other work can run while you wait. The work itself takes the same time.*

**DEEP DIVE · CORE** *Let me make that difference concrete, with a kitchen.*

*A cook puts a pot of water on the stove. The water needs ten minutes to boil. A synchronous cook stands and stares at the pot for ten minutes. A non-blocking cook chops vegetables during those ten minutes, and comes back when the water boils.*

*The water did not boil faster. The cook just stopped wasting time. That is async. It does not speed up the waiting. It lets other work happen during the waiting.*

*In a server, the cook is your single thread, the pot is a database call or a file read, and the vegetables are other users' requests. The thread never stands and stares. That is how one thread serves thousands of users.*

## SLIDE 5 · The same job, three ways

*A five-minute recap. Not more. You have probably seen this in CS534. I am only confirming it.*

*The same job, reading a file, written three ways.*

*One: a callback. Two: a promise with then. Three: await.*

**EXPLAIN THE CODE**

**FULL VERSION, for your notes only.** The slide shows just the essential part, which is the block above.

```js
import { readFile } from "node:fs";
import { readFile as readFileAsync } from "node:fs/promises";

readFile("package.json", "utf-8", (err, text) => {
  if (err) throw err;
  console.log("callback:", text.length, "characters");
});

readFileAsync("package.json", "utf-8").then((text) => console.log("promise: ", text.length, "characters"));

const text = await readFileAsync("package.json", "utf-8");
console.log("await:   ", text.length, "characters");
```

*First two lines: two imports. Both come from node colon fs, which is the file system module. The first is the old callback version of read file. The second, from fs slash promises, is the promise version. I rename it with the word "as", to read file async, so the two names do not clash.*

*The callback version. I call read file with three things: the file name, the encoding utf-8, which says "give me text, not raw bytes", and a function. That function is the callback. Node calls it later, when the reading is finished. It receives two things: err, which holds an error if something failed, and text, which holds the content. If there is an error, I throw it. Otherwise I print how many characters the file has.*

*The promise version. The promise version of read file does not take a callback. It returns a promise right away. A promise is an object that stands for a value that is not ready yet. I call dot then on it, and give it a function that runs when the value is ready.*

*The await version. I write await in front of the call. Await pauses this function, not the whole program, until the promise has a value. Then the value goes into the variable text. Notice I am using await at the top level of the file. That is allowed in ES modules, and that is why we set type module last session.*

**CLICK** *All three print the same number. But they do not come out in the order they were written. That is a first hint of what today is about.*

*Callbacks, then promises, then async and await. You are confirming this, not learning it.*

**DEEP DIVE · CORE** *A promise has exactly three states.*

*Pending: the work is not finished yet. Fulfilled: the work finished, and there is a value. Rejected: the work failed, and there is an error. A promise starts pending, and moves to fulfilled or rejected exactly once. After that it never changes.*

*Dot then runs when it is fulfilled. Dot catch runs when it is rejected. And an async function is simply a function that always returns a promise. Whatever you return becomes the value, and whatever you throw becomes the rejection.*

*Await is only a nicer way to write then. It makes asynchronous code read from top to bottom, like normal code. But under the hood it is still promises, and still the event loop.*

## SLIDE 6 · What prints, in what order?

**THE CODE ON THE SLIDE** (exactly what the slide shows; read it from here, then explain it):

*(this code is on slide 7 of the deck)*

```js
console.log("1. sync");
setTimeout(() => console.log("2. setTimeout 0"), 0);
Promise.resolve().then(() => console.log("3. promise"));
console.log("4. sync, end of file");
```

*Now a puzzle. Predict first.*

*Look at this code. A sync log. A set timeout of zero. A promise that resolves and logs. And another sync log.*

**ASK** *What prints, in what order? Type your guess in the chat.* Wait.

**CLICK** *First line: one, sync. The file runs top to bottom first.*

**CLICK** *Next: the last sync line. Still the same synchronous run.*

**CLICK** *Then, the promise. A microtask. It runs before the next phase.*

**CLICK** *Last: the timer, even with a delay of zero. It waits for the next turn of the loop.*

*Written second, printed last. Promise callbacks jump the queue.*

*We will type this ourselves in a few minutes. First, why this happens.*

**ALSO ON THE SLIDE** (terminal or output; it appears after the clicks, so do not read it before the room has had a chance to guess):

*(this code is on slide 7 of the deck)*

```text
1. sync
4. sync, end of file
3. promise
2. setTimeout 0
```

## SLIDE 8 · I/O is slow

*Why do we need async at all? Because waiting is slow.*

*A CPU does a step in about a nanosecond.*

**CLICK** *A database call, or a network call, takes milliseconds. That is roughly a million times longer.*

**CLICK** *In a browser, waiting freezes one tab. On a server, waiting freezes every user.*

*So on a server, one wait must not stop everyone.*

**DEEP DIVE · CORE** *Let me put numbers on it, so it is not just a slogan.*

*A nanosecond is one billionth of a second. A modern processor does a simple step in about a nanosecond, or less.*

*Reading from memory takes about a hundred nanoseconds. Reading from a fast solid state disk takes roughly a hundred microseconds. That is a thousand times slower than memory.*

*A network call inside the same data centre takes about half a millisecond. A call across the world takes a hundred milliseconds or more. A database query is usually somewhere from one to fifty milliseconds.*

*If a step of your program were one second, then a network call would take days. That is the scale. A program that stands and waits for the network wastes millions of steps.*

*I O means input and output: anything that talks to the world outside the processor. Files, network, databases, user input. All of it is slow compared to thinking.*

## SLIDE 9 · One thread, one loop

*This is the event loop. I will keep it simple.*

**CLICK** *The loop takes callbacks from queues, and runs them, forever. Phase one: timers.*

**CLICK** *Phase two: I/O callbacks.*

**CLICK** *Phase three: set immediate.*

**CLICK** *Phase four: close handlers. Then it goes round again, forever.*

**CLICK** *And here is the special box. Microtasks. Promise callbacks. The whole queue empties between every step above.*

*That is why a promise always beats a timer of zero.*

**DEEP DIVE · CORE** *Let us go slowly through the loop, one phase at a time.*

*Your JavaScript runs on one thread, in one place. When your file starts, Node runs it from the top to the bottom. When that run ends, the event loop starts. The loop is a never-ending cycle. In each turn it visits several phases, and each phase has a queue of callbacks waiting.*

*Timers. This phase runs callbacks from set timeout and set interval, whose time has come.*

*I O callbacks. In the real system there is a phase called poll. This is where the loop collects results of finished file and network operations, and runs their callbacks. If there is nothing to do, it can wait here, until something arrives. That waiting is cheap: the thread sleeps and uses no processor.*

*Set immediate. A phase right after poll, which runs callbacks scheduled with set immediate.*

*Close handlers. Cleanup callbacks, for example when a connection closes.*

*Then the loop starts a new turn. It continues until there is nothing left to wait for, and then the program ends. That is why a server that is listening never ends: it always has something to wait for.*

*The key point: the loop runs one callback at a time. While your callback runs, nothing else on the thread runs. So callbacks must be short.*

*Between every callback, and between phases, Node first empties the microtask queue. Microtasks are promise callbacks, the functions you give to then, and the code after an await. They always run before the loop moves on.*

## SLIDE 10 · Microtasks jump the queue

*Say it in three bullets.*

*The loop runs timers, then I/O callbacks, then set immediate, then close handlers.*

*Promise callbacks, the microtasks, drain completely between every phase.*

*That is why promise resolve then always beats set timeout zero, whichever was scheduled first.*

**CLICK** *Keep this simple. You need the order of the phases to predict the output. You do not need to memorise libuv.*

**DEEP DIVE · IF TIME** *A detail about timers.*

*Set timeout of zero does not mean "run now". It means "run as soon as possible, after the current work, and after at least about one millisecond". Node treats a delay of zero as one millisecond. And it only runs when the loop reaches the timers phase. So a timer is a promise to run no earlier than a time, never exactly at that time. If the thread is busy, the timer waits.*

## SLIDE 11 · process.nextTick

**THE CODE ON THE SLIDE** (exactly what the slide shows; read it from here, then explain it):

```js
process.nextTick(() => console.log("5. nextTick"));
```

*One more. Process dot next tick. I name it and move on.*

*In a project with type module, which is every one of your projects, next tick prints after the promise. In an old CommonJS file the order is the reverse. That is what most tutorials show.*

**CLICK** *Next tick jumps even further ahead. You will rarely need it. Please do not use it to settle a bet about ordering.*

**DEEP DIVE · IF TIME** *Why does the order differ?*

*Node has a special queue just for next tick callbacks, and it runs before the promise queue. In a CommonJS file, your code runs as normal code, and after it ends Node checks the next tick queue first, then the promises. In an ES module, the whole file itself already runs inside a promise job. So by the time your code finishes, Node is already in the promise queue, and it drains the promises before looking at next tick.*

*The practical rule: do not depend on the order between them. If you want something to run later, use a promise or set immediate.*

## SLIDE 12 · "Single-threaded" is a half-truth

*You have heard Node is single-threaded. That is half true.*

**CLICK** *Your JavaScript runs on one thread.*

**CLICK** *But libuv keeps a thread pool for file and crypto work.*

**CLICK** *And network I/O is handled by the operating system, not by threads. Nobody waits for you.*

**DEEP DIVE · CORE** *Let me explain each part of that.*

*Your JavaScript really does run on one thread. That is why two pieces of your code never run at the same time inside one process. It also removes a whole family of bugs, like two threads changing the same variable.*

*But Node as a whole is not single-threaded. Libuv keeps a pool of worker threads. By default there are four. They do jobs that the operating system cannot do without waiting, such as some file operations, some compression, and password hashing with crypto. When a worker finishes, it tells the event loop, and your callback runs on the main thread.*

*Network is different. The operating system itself has tools, with names like epoll on Linux, kqueue on macOS, and I O completion ports on Windows. They let one thread watch thousands of connections at once, and be told when any of them has data. No extra threads are needed. That is why a Node server can hold ten thousand connections open and still use very little memory.*

*So the picture is: one thread runs your code, a few helper threads do some work in the background, and the operating system watches the network. Nobody waits for you.*

---

## SLIDE 13 · Waiting is fine. Working blocks.

**THE CODE ON THE SLIDE** (exactly what the slide shows; read it from here, then explain it):

*(this code is on slide 14 of the deck)*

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

*(this code is on slide 15 of the deck)*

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

*Now the dangerous one. Two handlers.*

**EXPLAIN THE CODE**

**FULL VERSION, for your notes only.** The slide shows just the essential part, which is the block above.

```js
import http from "node:http";

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function blockFor(ms) {
  const end = Date.now() + ms;
  while (Date.now() < end) {}
}

const server = http.createServer(async (req, res) => {
  if (req.url === "/async") {
    await sleep(2000);
    res.end("async done\n");
  } else if (req.url === "/blocking") {
    blockFor(2000);
    res.end("blocking done\n");
  } else {
    res.end("ok\n");
  }
});

server.listen(3000, () => console.log("http://localhost:3000"));
```

*Do not worry about the server part. Thursday, in session four, we build one from nothing. Today, I want you to see two handlers.*

*Line one imports the http module. It is Node's built-in tool for web servers.*

*The sleep function. It returns a new promise. A promise is created with a function that receives resolve. Inside, I call set timeout, and I give it resolve as the function to run after ms milliseconds. So sleep of two thousand gives me a promise that becomes fulfilled after two seconds. And while the timer is waiting, the thread is free. This is waiting, done the right way.*

*The block for function. It is the opposite. It reads the current time, in milliseconds, with Date dot now, and adds the duration to get an end time. Then a while loop runs as long as the current time is less than the end. The curly brackets are empty: the loop does nothing. It just spins, burning processor, doing nothing useful, for two seconds. Nothing else on the thread can run during that time. This is working, done the wrong way.*

*Create server. I give it a function that Node calls for every request. It receives req, the request, and res, the response. I mark it async so I can use await inside.*

*If the url is slash async, I await sleep of two thousand. The function pauses, but the thread is free. Then I answer with res dot end, and the text async done.*

*If the url is slash blocking, I call block for two thousand. The thread spins for two seconds. Then I answer.*

*For any other url, I answer immediately with ok.*

*Server dot listen starts the server on port three thousand. A port is like a door number on the computer. The function in the second argument runs when the server is ready, and prints the address.*

**SLIDE 14** (go to the code slide if you want to show the same code)

**EXPLAIN THE CODE**

**This part of the code, now:**

```js
const path = process.argv[2] ?? "async";
const url = `http://localhost:3000/${path}`;
console.time(`two requests to /${path}`);
await Promise.all([
  fetch(url).then((r) => r.text()),
  fetch(url).then((r) => r.text()),
]);
console.timeEnd(`two requests to /${path}`);
```

*Line one reads the first argument, from process dot argv at index two. The two question marks are the nullish coalescing operator. It means: if the value on the left is undefined or null, use the value on the right. So if I give no argument, the path is "async".*

*Line two builds the full address with a template string, slash and the path.*

*Console dot time starts a timer with a label. Console dot time end, with the same label, stops it and prints how many milliseconds passed. It is the easiest way to measure how long something takes.*

*The middle line sends two requests. Fetch sends an HTTP request and returns a promise. Dot then of r arrow r dot text turns the response into text, which is also asynchronous. I put two such promises into an array. Promise dot all takes an array of promises and waits until all of them are done. Both requests start at the same moment, because I created both before awaiting.*

*So this script sends two requests at the same time, and measures how long it takes until both are finished.*

**CLICK** *Async: two requests, both done in two seconds. They interleaved. The loop was free.*

**CLICK** *Blocking: the second request waited for the first. Four seconds.*

*Blocking one request froze everyone.*

**DEEP DIVE · CORE** *Let me explain why the numbers are two and four.*

*In the async case, the first request arrives and the handler hits await sleep. The thread is free, so Node accepts the second request immediately. It also hits await sleep. Now two timers are ticking at the same time. After two seconds, both fire, and both are answered. Total: two seconds.*

*In the blocking case, the first request arrives, and the thread starts spinning for two seconds. The second request arrives during that time. But the thread is busy, and cannot even accept it. It waits in line. When the first finishes, the thread accepts the second, and spins again for two seconds. Total: four seconds.*

*Now imagine this on a real server with a hundred users. A hundred requests that each block for two seconds would take two hundred seconds. The last user waits more than three minutes. That is what blocking means.*

*The lesson: waiting is cheap, because the thread is free during the wait. Working is expensive, because the thread is occupied. And any code that works for a long time on the main thread is a danger to everyone.*

---

**ALSO ON THE SLIDE** (terminal or output; it appears after the clicks, so do not read it before the room has had a chance to guess):

*(this code is on slide 15 of the deck)*

```text
$ node hit.js async       two requests to /async: 2.07s
$ node hit.js blocking    two requests to /blocking: 4.05s
```

## SLIDE 16 · One request poisons everyone

**THE CODE ON THE SLIDE** (exactly what the slide shows; read it from here, then explain it):

```js
// poison.js: start a blocking request, then time one that should be instant
const slow = fetch("http://localhost:3000/blocking").then((r) => r.text());
await sleep(200);
console.time("GET / (should be instant)");
await fetch("http://localhost:3000/").then((r) => r.text());
console.timeEnd("GET / (should be instant)");
await slow;
```

**EXPLAIN THE CODE**

**FULL VERSION, for your notes only.** The slide shows just the essential part, which is the block above.

```js
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const slow = fetch("http://localhost:3000/blocking").then((r) => r.text());
await sleep(200);
console.time("GET / (should be instant)");
await fetch("http://localhost:3000/").then((r) => r.text());
console.timeEnd("GET / (should be instant)");
await slow;
```

*First, the same sleep helper. Then I start a request to slash blocking, and I store the promise in a variable called slow. I do not await it yet. So the request is in flight, and my script continues.*

*Then I await sleep of two hundred milliseconds. That gives the server a moment to receive the request and start spinning.*

*Then I start the timer, and I send a request to the home page, which is slash, and which should be instant, because it only answers ok. I time it.*

*At the end, I await the slow promise so the script waits for everything to finish.*

*The question is: how long does the instant request take?*

**CLICK** *An instant request took almost two seconds, because someone else's request was working.*

*This is how a Node server dies in production. Await was never the problem. CPU work is.*

**DEEP DIVE · CORE** *What kinds of code block the loop in real life?*

*A big synchronous loop over a million items. Parsing or generating a huge JSON in one go. A slow regular expression, which we meet in session six. Heavy encryption done synchronously. Resizing images or processing video on the main thread. Any function that takes more than a few milliseconds, in a place where many users share the thread.*

*What are the cures? First, never use the synchronous versions of file functions, like read file sync, in a server. Second, break big work into small pieces, and let the loop breathe between them. Third, move heavy work to worker threads, which are separate threads that can run JavaScript in parallel, or to a separate process or service. Fourth, use libraries that do heavy work in native code, on the thread pool.*

*We will not code worker threads today. You only need to know the problem exists, and to recognise it.*

---

**ALSO ON THE SLIDE** (terminal or output; it appears after the clicks, so do not read it before the room has had a chance to guess):

```text
GET / (should be instant): 1.8s
```

## SLIDE 17 · Sequential by accident

**EXPLAIN THE CODE**

**NOT ON THE SLIDE.** Type it live, or just say it.

```js
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const task = async (n) => {
  await sleep(1000);
  return `task ${n}`;
};

console.time("one after another");
for (const n of [1, 2, 3, 4, 5]) {
  await task(n);
}
console.timeEnd("one after another");

console.time("together");
const results = await Promise.all([1, 2, 3, 4, 5].map(task));
console.timeEnd("together");
console.log(results);
```

*The sleep helper again. Then task. It is an async function that takes a number n. It waits one second, and then returns a string, "task", and the number. So each task simulates one second of waiting, like a database call.*

*The second block. I start another timer. Then I take the array one to five and call dot map, and I pass task as the function. Map calls task for every number, immediately, one after another, without waiting. Each call returns a promise. So I get an array of five promises, all already running. I pass this array to Promise dot all, and await it. Promise dot all waits until all five are done, and gives back an array with their results, in the same order.*

*Because all five tasks started at the same time, they finish at about the same time. Total: about one second.*

*Console dot log prints the five results.*

**CLICK** *Five seconds, in a row.*

**CLICK** *One second, together. Independent work should start together.*

## SLIDE 18 · Five seconds or one

**THE CODE ON THE SLIDE** (exactly what the slide shows; read it from here, then explain it):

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

*Same point on a slide.*

**CLICK** *Await in a loop over independent work is sequential by accident. It is the most common performance bug in backend code.*

**CLICK** *And a related one: await inside for each does not wait at all. For each ignores the promises. Use for-of, or Promise dot all with map.*

**DEEP DIVE · CORE** *Let us look at the key word: independent.*

*The tasks in our example do not depend on each other. Task three does not need the result of task two. So there is no reason to wait. But if task three did need the result of task two, then waiting is correct, and the sequential loop is right.*

*This is the discussion I want you to have with yourself every time you write await in a loop: does each step need the result of the previous one? If not, start them together.*

*Why does for each not work with await? For each calls your function for each item, but it ignores whatever the function returns. If the function is async, it returns a promise, and for each throws it away. So for each fires all the calls and finishes immediately, and your code after the for each runs before the work is done. Use a for of loop when you want to wait one by one, or Promise dot all with map when you want to run them together.*

**IF A STUDENT ASKS** *"Is there a limit to how many I can start together?"*

*Yes, in practice. A thousand requests to the same server at once can overload it, or you hit rate limits. For large lists, you start them in groups. There are small libraries for it. For today, five or ten is fine.*

---

## SLIDE 19 · Pick the tool for the failure

**EXPLAIN THE CODE**

**NOT ON THE SLIDE.** Type it live, or just say it.

```js
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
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
console.log(settled.map((s) => (s.status === "fulfilled" ? s.value : `FAILED (${s.reason.message})`)));
```

*Task now waits three hundred milliseconds times n, so the tasks finish at different times: task one after a short time, task five after one and a half seconds. And if n equals three, it throws an error. In an async function, a thrown error turns the promise into a rejected promise.*

*The first block. I wrap the call in try and catch. I run the five tasks together with Promise dot all. Promise dot all has one rule: if any promise rejects, the whole thing rejects immediately, with that error. So the await throws, and control goes to catch, which prints "Promise dot all rejected" and the error message. What about the other four results? They are lost. Even the ones that succeeded. You never see them.*

*The second block. Promise dot all settled is different. It never rejects. It waits until every promise is finished, successful or not. It returns an array with one object per promise. Each object has a status, which is either "fulfilled" or "rejected". A fulfilled one has a value. A rejected one has a reason, which is the error.*

*I print that array in a friendly way. I use map to go through each result, s. If the status is fulfilled, I show the value. Otherwise I show the word FAILED and the error message from s dot reason dot message. The question mark and colon in the middle is a short if-else, called the ternary operator: condition, question mark, value if true, colon, value if false.*

*Task three fails on purpose.*

**ASK** *Which one do you want, and why?* Let two or three people answer.

**SLIDE 19** (the animation)

**CLICK** *Promise all: one fails, it rejects at once. The other results are lost.*

**CLICK** *All settled: waits for all, reports every outcome.*

**CLICK** *Race: the first to finish wins. That is how a timeout is built.*

*The choice is a decision about what a failure means.*

**DEEP DIVE · CORE** *How do you choose?*

*Use Promise dot all when all the results are required together. For example, to show a page you need the user, and the settings, and the orders. If any one is missing, the page cannot be built, so failing fast is right.*

*Use Promise dot all settled when the tasks are independent, and one failure should not stop the others. For example, sending a notification to a hundred users. If one send fails, you still want the other ninety-nine to go, and you want a report of who failed. This is also the tool for your homework.*

*Use Promise dot race when you want the first answer, whatever it is. For example, ask three servers and use whoever answers first. Or build a timeout.*

*There is also Promise dot any. It returns the first one that succeeds, and ignores failures until all have failed. I mention it so you recognise the name.*

## SLIDE 20 · When one of them fails

**THE CODE ON THE SLIDE** (exactly what the slide shows; read it from here, then explain it):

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

*The same code, on the slide.*

**CLICK** *Promise all lost the other four. All settled reported all five.*

**CLICK** *Which one is right depends on what a failure should mean for your program.*

---

**ALSO ON THE SLIDE** (terminal or output; it appears after the clicks, so do not read it before the room has had a chance to guess):

```text
Promise.all rejected: task 3 failed
[ 'task 1', 'task 2', 'FAILED (task 3 failed)', 'task 4', 'task 5' ]
```

## SLIDE 21 · A timeout with race

**THE CODE ON THE SLIDE** (exactly what the slide shows; read it from here, then explain it):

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

**EXPLAIN THE CODE**

**NOT ON THE SLIDE.** Type it live, or just say it.

```js
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const timeout = (ms) => new Promise((_, reject) => setTimeout(() => reject(new Error("timed out")), ms));

try {
  console.log(await Promise.race([sleep(2000).then(() => "slow result"), timeout(500)]));
} catch (err) {
  console.log(err.message);
}
```

*Sleep as before. Then a new helper, timeout. It also returns a new promise, but this time the function receives two things: the first one I do not need, so I name it with an underscore, which is a convention for "ignored". The second is reject. Inside, I set a timer. When the time comes, I call reject with a new error whose message is "timed out". So this promise does nothing for ms milliseconds, and then fails.*

*Now the race. I create two promises. The first is sleep of two thousand, followed by dot then, which turns its result into the text "slow result". It represents the real work, which takes two seconds. The second is timeout of five hundred: it fails after half a second.*

**CLICK** *Race takes the first to finish, win or lose. Race the real work against a failing timer, and you have a timeout in five lines.*

**DEEP DIVE · IF TIME** *One honest warning.*

*The race tells you the answer arrived too late. But it does not cancel the slow work. In our example the sleep of two thousand keeps going in the background, and finishes anyway. For real network requests, there is a separate tool called an abort signal, which can cancel the request. We will not use it today, but remember: a timeout with race stops waiting, it does not stop working.*

---

## SLIDE 22 · "A promise rejects and nobody catches it"

*One last question. A promise rejects, and nobody catches it. What happens?*

**ASK** Wait.

**CLICK** *Crash.*

**CLICK** *Not a warning. The process exits with an error.*

## SLIDE 23 · The promise nobody catches

**THE CODE ON THE SLIDE** (exactly what the slide shows; read it from here, then explain it):

```js
Promise.reject(new Error("nobody catches me"));
setTimeout(() => console.log("this line never prints"), 1000);
```

**EXPLAIN THE CODE**

**This part of the code, now:**

```js
Promise.reject(new Error("nobody catches me"));
setTimeout(() => console.log("this line never prints"), 1000);
```

*Line one creates a promise that is already rejected, with an error. And I do not attach any catch, or any then with a failure handler. Nobody is listening for the failure.*

*Line two sets a timer for one second, which would print a message.*

*The question is: does the message ever print?*

**CLICK** *The process exits with an error, and exit code one.*

**CLICK** *Try and catch works around await. No catch is not "ignore it". It is "crash".*

**DEEP DIVE · CORE** *Why does Node crash here?*

*A rejection that nobody handles means an error happened, and no code is responsible for dealing with it. Continuing as if nothing happened would hide a real bug, and could leave the program in a strange state. So since Node fifteen, the default is to crash with exit code one, loudly.*

*In a server, that means the process dies, and every user loses their connection. That is why every await in a place that can fail should be inside a try and catch, or the caller should handle it. And it is also why you should run servers under a tool that restarts them when they crash.*

*If you are short on time, say this step instead of showing it.*

---

---

# SHOW THE REST AFTER THE CODING SESSION

*Stop here. Go to Part 2, the coding session. When the demonstrations are done, come back and show the slides below.*

**ALSO ON THE SLIDE** (terminal or output; it appears after the clicks, so do not read it before the room has had a chance to guess):

```text
Error: nobody catches me
$ echo $?
1
```

## SLIDE 24 · The usual mistakes

*Here are the mistakes I see every time. Look at them later.*

*The two to remember: await in a loop over independent work, and await inside for each.*

## SLIDE 25 · The starter script

*Now your homework. I am pushing a starter script to the shared repository.*

*It is called process files dot js. It has a data folder with four small files. It lists five files. One does not exist.*

*It waits one point six seconds per file, so five files take about eight seconds. As provided, it crashes at the missing file after about five seconds. You will see the crash first, and the slowness second. Both are part of the task.*

**CLICK** *Then, in three sentences in your README, explain why it was slow. "It wasn't async" is not an answer. Name the mechanism.*

*A good answer says what the script was doing: awaiting independent operations one after another, in sequence, so the waits added up, instead of waiting for all of them together.*

## SLIDE 26 · Make it fast

**CLICK** (four times) *Process the five files together, not one by one.*

*One file is missing: survive it. The other four must still be processed.*

*Report the failure at the end.*

*README: why was it slow? Name the mechanism.*

**CLICK** *Done looks like this: about one point six seconds instead of eight, the four files counted, and the missing one reported at the end.*

*Remember: if you have an exam or a deadline, that comes first. This homework is extra. Message me if you need it smaller.*

## SLIDE 27 · Six myths, busted

**CLICK** six times, read each.

*Async makes code faster: no, it makes it non-blocking. Await in a loop is fine: it is sequential by accident. Await inside for each waits: it does not. Set timeout a hundred runs at a hundred: no earlier than. Promise all keeps the other results: it does not. A catch that logs is handling it: decide what the program does next.*

## SLIDE 28 · Checkpoint

*You made it. Session two is done.*

*Push your faster script to your repository and post it in the homework channel, starting with S2.*

*Next session: files and streams. Thank you.*

---

---

# Questions students often ask

**IF A STUDENT ASKS** *"Is JavaScript asynchronous or synchronous?"*

*The language runs your code synchronously, one line at a time. But the environment, the runtime, lets you schedule things for later: timers, network, files. The asynchronous behaviour comes from the runtime and the event loop, not from the language itself.*

**IF A STUDENT ASKS** *"Is async the same as parallel?"*

*No. Async means: do not wait, work on something else meanwhile. Parallel means: do two things at the same instant, on different processors. Node runs your JavaScript on one thread, so it is concurrent, not parallel. The waiting happens in parallel, in the operating system, but your code runs one piece at a time.*

**IF A STUDENT ASKS** *"What does await actually do?"*

*It pauses the current async function, and gives control back to the event loop. When the promise is ready, the function continues from the same place. The rest of the program is not paused.*

**IF A STUDENT ASKS** *"What happens if I forget await?"*

*You get the promise itself, not its value. Printing it shows "Promise pending". And if it fails, nobody catches the error, which can crash the process. Forgetting await is one of the most common mistakes.*

**IF A STUDENT ASKS** *"What is a callback, in plain words?"*

*A function you give to someone else, to call later, when something is finished. "Call me back when you are done." Callbacks are how asynchronous code worked before promises.*

**IF A STUDENT ASKS** *"What is callback hell?"*

*When you have callbacks inside callbacks inside callbacks, going deeper each time, the code drifts to the right and becomes hard to read and handle errors. Promises and await were created to fix that.*

**IF A STUDENT ASKS** *"Should I use set immediate or set timeout zero?"*

*Rarely either. If you need to run something right after the current work, a promise is clearer. Set immediate runs in the check phase, after the I O phase. Inside an I O callback it is always before a timer of zero. Outside, the order between them can vary.*

**IF A STUDENT ASKS** *"How do I run heavy calculations without blocking?"*

*Worker threads, a separate process, or a separate service. It is beyond this series, but it is on the where-to-go-next list.*

---

