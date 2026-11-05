# Session 2 (week 9) — Async, and Where It Actually Runs

**Pinned idea:** One thread, thousands of users — because nobody waits.

**Objective:** explain how a single-threaded runtime serves many users at once, and predict the output order of mixed synchronous and asynchronous code.

**Concepts**
- Recap: callbacks → Promises → `async`/`await` (same operation, three ways).
- I/O is roughly a million times slower than CPU. A server that waits for a database does nothing else meanwhile. In a browser, blocking freezes one tab; on a server it freezes every user at once.
- The event loop takes callbacks from queues and runs them forever: timers, then I/O callbacks, then `setImmediate`, then close handlers.
- Microtasks jump the queue: Promise callbacks drain *completely* between every phase. So `Promise.resolve().then()` always beats `setTimeout(fn, 0)`, whichever was scheduled first.
- "Single-threaded" is a half-truth: libuv keeps a thread pool for file and crypto work; network I/O is handled by the operating system, not threads.
- Blocking the loop is the central operational hazard of Node: a tight synchronous loop over a million items stops the whole server, every user included. `await` was never the problem — CPU work is.

**Live build:** the ordering puzzle (sync log, `setTimeout(fn, 0)`, `Promise.resolve().then()` — predict first, then run); two HTTP handlers, one blocking and one not, hit with concurrent requests; a heavy synchronous `for` loop added to an async handler poisons every other request.

**Classwork (in pairs):** write a `console.log`, a `setTimeout(fn, 0)` and a `Promise.resolve().then(fn)`; predict the output order out loud, swap the lines, predict again. You should be able to *explain* why the microtask ran before the timer.

**Homework:** a provided script processes five files sequentially and takes about 8 seconds. Make it faster, then explain in three README sentences *why* it was slow. "It wasn't async" is not an acceptable answer — name the mechanism.
**Acceptance:** measurably faster with `console.time`, and a README identifying sequential awaiting of independent operations.

**Common mistakes**
- "Async makes code faster." It makes it non-blocking — different thing.
- `await` in a loop over independent operations — sequential by accident; the most common backend performance bug.
- `await` inside `forEach` — `forEach` doesn't wait for anything.
- Expecting `setTimeout(fn, 100)` to run at exactly 100 ms — it runs *no earlier than* 100 ms.
