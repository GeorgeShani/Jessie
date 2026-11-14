# Session 2 — Async, and Where It Actually Runs

**Pinned idea:** One thread, thousands of users — because nobody waits.

**Objective:** explain how a single-threaded runtime serves many users at once, predict the output order of mixed synchronous and asynchronous code, and run independent async work in parallel without losing track of failures.

**Concepts**
- A short recap: callbacks → Promises → `async`/`await`. The same operation written all three ways.
- The problem: I/O is roughly a million times slower than CPU. A server that waits for a database does nothing else meanwhile. In the browser, blocking freezes one tab; on a server it freezes every user at once.
- The event loop takes callbacks from queues and runs them, forever: timers, then I/O callbacks, then `setImmediate`, then close handlers.
- Microtasks jump the queue: Promise callbacks drain completely between every phase. That is why `Promise.resolve().then()` always beats `setTimeout(fn, 0)`. `process.nextTick` jumps even further ahead; you will rarely need it.
- "Single-threaded" is a half-truth: libuv keeps a thread pool for file and crypto work; network I/O is handled by the operating system, not by threads.
- Blocking the loop is Node's main operational hazard: a tight synchronous loop stops the whole server. `await` was never the problem; CPU work is.
- `Promise.all` (starts everything, rejects on the first failure), `Promise.allSettled` (waits for all, reports each outcome), `Promise.race` (first to finish, which is how a timeout is built). The choice decides what a failure means.
- Unhandled rejections crash the process in current Node versions.

**Live build:** a puzzle of `console.log`, `setTimeout(fn, 0)` and `Promise.resolve().then()` — predict the order, then run it; two HTTP handlers, one blocking and one not, hit with two concurrent requests; a heavy synchronous loop that stalls every other request; five one-second tasks awaited in a loop (five seconds), then with `Promise.all` (one second), timed with `console.time`; one task failing, with `all` and with `allSettled`; a timeout with `Promise.race`; a promise that rejects with no handler.

**Classwork:** in pairs over voice, predict the output order of three lines out loud, then swap them and predict again; alone, make the five-second sequential script take one second with `Promise.all`, then make one task fail and switch to `Promise.allSettled`.

**Homework — the slow script:** a provided script processes five files one after another and takes about eight seconds; one file does not exist. Make it faster, make it survive the missing file (the other four are still processed and the failure is reported at the end), and in three sentences in the README explain *why* it was slow. "It wasn't async" is not an answer: name the mechanism. (about 1 hour)
**Acceptance:** measurably faster with `console.time`, the missing file is reported without stopping the other four, and the README identifies sequential awaiting of independent operations.

**Common mistakes**
- "Async makes code faster." It makes code non-blocking — a different thing, and the difference is the session.
- `await` in a loop over independent operations: sequential by accident, the most common backend performance bug.
- `await` inside `forEach` does not wait at all.
- Expecting `setTimeout(fn, 100)` at exactly 100 ms: it runs no earlier than 100 ms.
- `Promise.all` where one failure should not cancel the rest: that's `allSettled`.
- A `catch` that logs and carries on as if nothing happened.

**Optional reading:** Overview of Blocking vs Non-Blocking; The Node.js Event Loop; Don't Block the Event Loop (nodejs.org/learn).
