# Session 2 script: Async, and Where It Actually Runs

**Thursday 19 November, 20:00 · up to 90 minutes · the deck: `presentations/sessions/02-async-and-where-it-actually-runs`**

**Pinned sentence:** *One thread, thousands of users, because nobody waits.*

> **This is the session that justifies the whole series.** CS534 teaches how to write async and await. Almost nothing teaches where it runs. Take your time here.

---

## How to read this script

| You see | It means |
|---|---|
| *Text in italics* | **Say this out loud**, word for word. Everything else is an instruction to you. |
| **SLIDE 5** | Go to that slide. The number is in the bottom right of the deck. |
| **CLICK** | Press the right arrow once. The next item appears. |
| **VS CODE** | Switch to VS Code and do the thing described. |
| **TYPE** | Type this code. Type it, do not paste it. |
| **RUN** | Run this command in the terminal. |
| **YOU SEE** | What should appear. |
| **ASK** | Ask the room, then count to five in your head. |
| **IF YOU BLANK** | A sentence to get going again. |

**Rules for nerves.** Short sentences, one breath each. You may read everything. If you lose your place, say *"let me look at my notes"* and look.

---

## Before the session (15 minutes before)

- [ ] Deck: `cd presentations`, `node scripts/run.mjs dev 2`, open the address, press **F**.
- [ ] VS Code: make a folder `session-02`. Inside it a `package.json` with `{ "type": "module" }`. Terminal open, **two terminals** side by side (you need one for the server).
- [ ] Large font in VS Code and the terminal.
- [ ] Nothing running on port 3000.
- [ ] A finished copy of the code to peek at: `docs/demo/s02`.
- [ ] The homework starter ready to push at the end: `docs/demo/s02/starter`.

## The map of the 90 minutes

| Minutes | What | Slides | VS Code |
|---|---|---|---|
| 0 to 10 | Review of session 1 | 1 to 3 | student repos |
| 10 to 30 | Concept | 4 to 12 | the recap only |
| 30 to 36 | The ordering puzzle | 6, 7, 11 | yes |
| 36 to 43 | Two handlers | 13 to 15 | yes |
| 43 to 45 | **Pause** | stay put | none |
| 45 to 49 | The loop poisoned | 16 | yes |
| 49 to 54 | Sequential by accident | 17, 18 | yes |
| 54 to 59 | When one of them fails | 19, 20 | yes |
| 59 to 62 | A timeout with `race` | 21 | yes |
| 62 to 65 | A promise nobody catches | 22, 23 | yes |
| 65 to 85 | **Classwork** (you stay quiet) | 24, 25 | none |
| 85 to 90 | Wrap-up | 26 to 29 | push starter |

If you fall behind: say the unhandled-rejection step instead of showing it, then shorten the race. **Never cut** the ordering puzzle or the two handlers.

---

# 0 to 10 minutes · Review

## SLIDE 1 · Cover

*Welcome back, everyone. This is session two. Today is the session I care about most.*

*The pinned sentence: one thread, thousands of users, because nobody waits. By the end you will know what that means.*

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

*One: reading the wrong argument. Process dot argv zero is node, one is the script, two is your first argument.*

*Two: a crash when there is no argument. Check for it, print how to use the program, and exit with one.*

*Three: the error "cannot use import statement". It means package dot json has no type module.*

*Four: node modules or dot env in your repository. Both go in dot gitignore.*

**CLICK** *I will put one anonymised homework on the screen, and we fix it together.*

**VS CODE** Open one student repo (with their permission, or anonymised). Fix one mistake aloud.

**IF YOU BLANK:** *Let us look at what the code does when no argument is given.*

*Please check your own repository for node modules and dot env right now.*

---

# 10 to 30 minutes · Concept

## SLIDE 4 · "Does async make code faster?"

*A question to start. Does async make code faster?*

**ASK** Wait for a few answers.

**CLICK** *Nope.*

**CLICK** *It makes code non-blocking. Other work can run while you wait. The work itself takes the same time.*

*Keep this in mind. It is the difference between faster, and non-blocking.*

## SLIDE 5 · The same job, three ways

*A five-minute recap. Not more. You have probably seen this in CS534. I am only confirming it.*

*The same job, reading a file, written three ways.*

*One: a callback. Two: a promise with then. Three: await.*

**VS CODE** (optional, if you want to run it) Create `recap.js` with the three versions from the slide.

**RUN**

```
node recap.js
```

**YOU SEE** three lines with the same number. The checked order was: callback, await, promise.

**CLICK** *All three print the same number. But they do not come out in the order they were written. That is a first hint of what today is about.*

*Callbacks, then promises, then async and await. You are confirming this, not learning it.*

## SLIDE 6 · What prints, in what order?

*Now a puzzle. Predict first.*

*Look at this code. A sync log. A set timeout of zero. A promise that resolves and logs. And another sync log.*

**ASK** *What prints, in what order? Type your guess in the chat.* Wait.

**CLICK** *First line: one, sync. The file runs top to bottom first.*

**CLICK** *Next: the last sync line. Still the same synchronous run.*

**CLICK** *Then, the promise. A microtask. It runs before the next phase.*

**CLICK** *Last: the timer, even with a delay of zero. It waits for the next turn of the loop.*

*Written second, printed last. Promise callbacks jump the queue.*

*We will type this ourselves in a few minutes. First, why this happens.*

## SLIDE 8 · I/O is slow

*Why do we need async at all? Because waiting is slow.*

*A CPU does a step in about a nanosecond.*

**CLICK** *A database call, or a network call, takes milliseconds. That is roughly a million times longer.*

**CLICK** *In a browser, waiting freezes one tab. On a server, waiting freezes every user.*

*So on a server, one wait must not stop everyone.*

## SLIDE 9 · One thread, one loop

*This is the event loop. I will keep it simple.*

**CLICK** *The loop takes callbacks from queues, and runs them, forever. Phase one: timers.*

**CLICK** *Phase two: I/O callbacks.*

**CLICK** *Phase three: set immediate.*

**CLICK** *Phase four: close handlers. Then it goes round again, forever.*

**CLICK** *And here is the special box. Microtasks. Promise callbacks. The whole queue empties between every step above.*

*That is why a promise always beats a timer of zero.*

## SLIDE 10 · Microtasks jump the queue

*Say it in three bullets.*

*The loop runs timers, then I/O callbacks, then set immediate, then close handlers.*

*Promise callbacks, the microtasks, drain completely between every phase.*

*That is why promise resolve then always beats set timeout zero, whichever was scheduled first.*

**CLICK** *Keep this simple. You need the order of the phases to predict the output. You do not need to memorise libuv.*

## SLIDE 11 · process.nextTick

*One more. Process dot next tick. I name it and move on.*

*In a project with type module, which is every one of your projects, next tick prints after the promise. In an old CommonJS file the order is the reverse. That is what most tutorials show.*

**CLICK** *Next tick jumps even further ahead. You will rarely need it. Please do not use it to settle a bet about ordering.*

## SLIDE 12 · "Single-threaded" is a half-truth

*You have heard Node is single-threaded. That is half true.*

**CLICK** *Your JavaScript runs on one thread.*

**CLICK** *But libuv keeps a thread pool for file and crypto work.*

**CLICK** *And network I/O is handled by the operating system, not by threads. Nobody waits for you.*

---

# 30 to 36 minutes · The ordering puzzle, typed

**SLIDE 7** (go back, if you like)

**VS CODE** Create `order.js`.

**TYPE**

```js
console.log("1. sync");
setTimeout(() => console.log("2. setTimeout 0"), 0);
Promise.resolve().then(() => console.log("3. promise"));
console.log("4. sync, end of file");
```

*Before I run it: predict. What is the order?*

**ASK** Collect answers from the room first. Do not run it yet.

**RUN**

```
node order.js
```

**YOU SEE**

```
1. sync
4. sync, end of file
3. promise
2. setTimeout 0
```

*One, four, three, two. Sync first. Then the promise. Then the timer.*

*A timer of zero still waits for the next trip around the loop.*

*Now one more line.*

**TYPE** (add at the end)

```js
process.nextTick(() => console.log("5. nextTick"));
```

**RUN**

```
node order.js
```

**YOU SEE** `5. nextTick` prints after `3. promise`.

*In a module project, next tick prints after the promise. I only name it. I will rarely use it. Do not make it a prediction question.*

---

# 36 to 43 minutes · Two handlers

## SLIDE 13 · Waiting is fine. Working blocks.

*Now the dangerous one. Two handlers.*

**VS CODE** Create `server.js`.

**TYPE**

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

*Do not worry about the server part. Thursday, in session four, we build one from nothing.*

*Look at the two handlers. One waits for two seconds. One works for two seconds. A busy loop that does nothing else.*

**SLIDE 14** (go to the code slide if you want to show the same code)

**RUN** in terminal one

```
node server.js
```

**YOU SEE** `http://localhost:3000`

**VS CODE** Create `hit.js`.

**TYPE**

```js
const path = process.argv[2] ?? "async";
const url = `http://localhost:3000/${path}`;
console.time(`two requests to /${path}`);
await Promise.all([fetch(url).then((r) => r.text()), fetch(url).then((r) => r.text())]);
console.timeEnd(`two requests to /${path}`);
```

*This sends two requests at the same moment and times both.*

**RUN** in terminal two

```
node hit.js async
```

**YOU SEE** about `2` seconds.

**RUN**

```
node hit.js blocking
```

**YOU SEE** about `4` seconds.

**SLIDE 13** (the animation)

**CLICK** *Async: two requests, both done in two seconds. They interleaved. The loop was free.*

**CLICK** *Blocking: the second request waited for the first. Four seconds.*

*Blocking one request froze everyone.*

---

# 43 to 45 minutes · Pause

*Two minutes break. Questions in the text channel. I will answer.*

**IF NO QUESTIONS:** *Here is a question: why did the second request wait four seconds, not two?* (Answer: the loop was stuck on the first.)

---

# 45 to 49 minutes · The loop poisoned

## SLIDE 16 · One request poisons everyone

**VS CODE** Create `poison.js`.

**TYPE**

```js
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const slow = fetch("http://localhost:3000/blocking").then((r) => r.text());
await sleep(200);
console.time("GET / (should be instant)");
await fetch("http://localhost:3000/").then((r) => r.text());
console.timeEnd("GET / (should be instant)");
await slow;
```

*This starts the blocking request. Then, a moment later, it asks for the home page, which should be instant, and times it.*

**RUN**

```
node poison.js
```

**YOU SEE** about `1.8` seconds.

**CLICK** *An instant request took almost two seconds, because someone else's request was working.*

*This is how a Node server dies in production. Await was never the problem. CPU work is.*

**DO:** Stop the server with Control and C in terminal one.

---

# 49 to 54 minutes · Sequential by accident

## SLIDE 17 · Sequential by accident

**VS CODE** Create `tasks.js`.

**TYPE**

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

*Five tasks. Each takes one second. First one after another with a for loop. Then together with Promise dot all.*

**RUN**

```
node tasks.js
```

**YOU SEE** about `5` seconds, then about `1`.

**CLICK** *Five seconds, in a row.*

**CLICK** *One second, together. Independent work should start together.*

## SLIDE 18 · Five seconds or one

*Same point on a slide.*

**CLICK** *Await in a loop over independent work is sequential by accident. It is the most common performance bug in backend code.*

**CLICK** *And a related one: await inside for each does not wait at all. For each ignores the promises. Use for-of, or Promise dot all with map.*

---

# 54 to 59 minutes · When one fails

## SLIDE 19 · Pick the tool for the failure

**VS CODE** Create `fail.js`.

**TYPE**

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

*Task three fails on purpose.*

**RUN**

```
node fail.js
```

**YOU SEE**

```
Promise.all rejected: task 3 failed
[ 'task 1', 'task 2', 'FAILED (task 3 failed)', 'task 4', 'task 5' ]
```

**ASK** *Which one do you want, and why?* Let two or three people answer.

**SLIDE 19** (the animation)

**CLICK** *Promise all: one fails, it rejects at once. The other results are lost.*

**CLICK** *All settled: waits for all, reports every outcome.*

**CLICK** *Race: the first to finish wins. That is how a timeout is built.*

*The choice is a decision about what a failure means.*

## SLIDE 20 · When one of them fails

*The same code, on the slide.*

**CLICK** *Promise all lost the other four. All settled reported all five.*

**CLICK** *Which one is right depends on what a failure should mean for your program.*

---

# 59 to 62 minutes · A timeout with race

## SLIDE 21 · A timeout with race

**VS CODE** Create `race.js`.

**TYPE**

```js
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const timeout = (ms) => new Promise((_, reject) => setTimeout(() => reject(new Error("timed out")), ms));

try {
  console.log(await Promise.race([sleep(2000).then(() => "slow result"), timeout(500)]));
} catch (err) {
  console.log(err.message);
}
```

*I race a slow task, two seconds, against a timer that fails after half a second.*

**RUN**

```
node race.js
```

**YOU SEE** `timed out`, after half a second.

**CLICK** *Race takes the first to finish, win or lose. Race the real work against a failing timer, and you have a timeout in five lines.*

---

# 62 to 65 minutes · A promise nobody catches

## SLIDE 22 · "A promise rejects and nobody catches it"

*One last question. A promise rejects, and nobody catches it. What happens?*

**ASK** Wait.

**CLICK** *Crash.*

**CLICK** *Not a warning. The process exits with an error.*

## SLIDE 23 · The promise nobody catches

**VS CODE** Create `unhandled.js`.

**TYPE**

```js
Promise.reject(new Error("nobody catches me"));
setTimeout(() => console.log("this line never prints"), 1000);
```

**RUN**

```
node unhandled.js
```

**YOU SEE** the error, and the second line never prints.

**RUN**

```
echo $?
```

(On Windows PowerShell: `echo $LASTEXITCODE`.)

**YOU SEE** `1`.

**CLICK** *The process exits with an error, and exit code one.*

**CLICK** *Try and catch works around await. No catch is not "ignore it". It is "crash".*

*If you are short on time, say this step instead of showing it.*

---

# 65 to 85 minutes · Classwork

## SLIDE 24 · The usual mistakes

*Here are the mistakes I see every time. Look at them later.*

*The two to remember: await in a loop over independent work, and await inside for each.*

## SLIDE 25 · Classwork

*Twenty minutes. Two exercises.*

*In pairs, over voice. Write three lines: a console dot log, a set timeout of zero, and a promise resolve then. Predict the order out loud to your partner. Run it. Swap the lines, and predict again. Done when both of you can explain why the microtask beat the timer. Explain, not just state.*

*Alone: take the five-second script and make it take one second with Promise dot all. Time it with console dot time. Then make one task fail and switch to all settled.*

**CLICK** *Go. I will stay quiet in the voice channel.*

**DO:** Stay quiet. Watch the text channel. Do not demonstrate.

---

# 85 to 90 minutes · Wrap-up

## SLIDE 26 · The starter script

*Now your homework. I am pushing a starter script to the shared repository.*

*It is called process files dot js. It has a data folder with four small files. It lists five files. One does not exist.*

*It waits one point six seconds per file, so five files take about eight seconds. As provided, it crashes at the missing file after about five seconds. You will see the crash first, and the slowness second. Both are part of the task.*

**DO:** Push `docs/demo/s02/starter` to the shared repository now.

**CLICK** *Then, in three sentences in your README, explain why it was slow. "It wasn't async" is not an answer. Name the mechanism.*

## SLIDE 27 · Make it fast

**CLICK** (four times) *Process the five files together, not one by one.*

*One file is missing: survive it. The other four must still be processed.*

*Report the failure at the end.*

*README: why was it slow? Name the mechanism.*

**CLICK** *Done looks like this: about one point six seconds instead of eight, the four files counted, and the missing one reported at the end.*

## SLIDE 28 · Six myths, busted (skip if short)

**CLICK** six times, read each.

*Async makes code faster: no, it makes it non-blocking. Await in a loop is fine: it is sequential by accident. Await inside for each waits: it does not. Set timeout a hundred runs at a hundred: no earlier than. Promise all keeps the other results: it does not. A catch that logs is handling it: decide what the program does next.*

## SLIDE 29 · Checkpoint

*You made it. Session two is done.*

*Push your faster script to your repository and post it in the homework channel, starting with S2.*

*Next session: files and streams. Thank you.*

---

# After the session

**RUN**

```
git tag session-02
git push --tags
```

- [ ] Post the recording and the homework spec in the chat.
- [ ] Remind people the starter is in the shared repository.

## If it goes wrong

| Problem | What to do |
|---|---|
| Port 3000 is busy | `Error: listen EADDRINUSE`. Stop the old server with Control and C, or change the port in both files. |
| Numbers differ from the slide | *"Your numbers will be a little different. The shape is what matters."* |
| `fetch` is not defined | Node is too old. Check `node -v`. It must be 18 or higher. |
| You blank | *"Let me read the next point from my notes."* Then read the next italic line. |
