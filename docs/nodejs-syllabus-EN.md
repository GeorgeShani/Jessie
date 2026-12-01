# Node.js Fundamentals and Basics of Back-End Development
## Course Syllabus

---

## How this syllabus is organized

| # | Section | It answers |
|---|---|---|
| 1 | Course information | Who teaches it, when, where, how long |
| 2 | Aim and learning outcomes | What you will be able to do afterwards |
| 3 | Prerequisites and preparation | What you need before session 1 |
| 4 | Schedule at a glance | The ten dates and topics on one screen |
| 5 | Session by session | For each session: topics, the session itself, homework, badge, optional reading |
| 6 | The course project | What you build and how it grows |
| 7 | How the sessions work | The shape of every session, and the collaboration room |
| 8 | Recognition instead of grades | What badges are and are not |
| 9 | Policies | Attendance, recordings, priorities, ownership of your work |
| 10 | Beyond this course | What was deliberately left out, and putting your API online |

**How to read section 5.** Every session has the same labelled lines:

- **Topics:** what is explained
- **The session:** what is built and practised live
- **Homework:** what you do before the next session, and how long it should take
- **Badge:** the one plain check that earns that session's Discord role
- **Optional reading:** pages from the official Node.js Learn site (nodejs.org/learn) that match the session; nothing is required

---

## 1. Course information

| | |
|---|---|
| **Title** | Node.js Fundamentals and Basics of Back-End Development |
| **Type** | Optional workshop series, no credit, no grades, no effect on CS534 |
| **Host course** | CS534 JavaScript Programming |
| **Host lecturer** | Miranda Makharashvili |
| **Instructor** | George Shanidze |
| **Institution** | Ivane Javakhishvili Tbilisi State University, Faculty of Exact and Natural Sciences, Department of Computer Science |
| **Semester** | Autumn 2026–2027 |
| **Sessions** | 10, each up to 90 minutes |
| **Dates** | Tuesdays and Thursdays, 17 November – 17 December 2026 |
| **Time of day** | Announced in the Discord server |
| **Where** | A Discord voice channel, with screen sharing. No room is needed |
| **Group size** | 5–15 students |
| **Workload** | About 15 contact hours, plus about 9 hours of homework (roughly 5 to 6 hours a week for a little over four weeks), most of it work on your own CS534 project |
| **Related deadline** | CS534 project submission, 19 December 2026 |

---

## 2. Aim and learning outcomes

**Aim.** Fifteen hours is not enough to produce a back-end engineer. It is enough to build accurate mental models of how a server-side JavaScript program runs, and to get every student to one working, tested API with a login that they can explain.

**After the course, a student can:**

*Knowledge*
- explain the difference between a JavaScript engine and a runtime, and what Node.js adds to the language
- explain how a single-threaded runtime serves many users at once, and predict the output order of mixed synchronous and asynchronous code
- describe what an HTTP request and response actually are, and what a framework does for you
- explain the difference between authentication and authorization, and what a JWT does and does not protect

*Skills*
- split a program into modules, install a package and judge whether it is worth installing
- read and write files with `fs/promises` and `path`, process a file larger than memory as a stream, and keep configuration in environment variables
- write unit tests with Vitest, and test a whole API through HTTP with `supertest`
- build an HTTP server with no framework, then an Express application with routes and middleware, written in TypeScript and checked with `tsc`
- design REST routes, validate input with Zod (including a regular expression), and return consistent errors with correct status codes
- let a browser frontend on another origin read the API's responses (CORS), and slow down abuse with rate limiting
- model a small domain in PostgreSQL tables, write SQL including a `JOIN`, and query safely from Node with parameterized queries
- register and log in users with hashed passwords, issue and verify a JWT, and make sure a user can change only their own records

*Responsibility*
- explain one design decision in their own API to other people
- say what was skipped (deployment, deeper security, ORMs) and why it matters

---

## 3. Prerequisites and preparation

**Required.** Basic JavaScript: variables, functions, arrays, objects. CS534 covers this. You do not need to have finished CS534.

**Before session 1, install and check:**

1. Node.js, current LTS release (24 or 26), through a version manager (`fnm` or `nvm`; on Windows `fnm` or `nvm-windows`), not through the system package manager
2. A code editor: VS Code, because the API client below is a VS Code extension
3. An API client: the Thunder Client extension for VS Code, which is free for non-commercial use, and that covers this course. `curl` (already installed on macOS and Linux) does the same from the terminal if you prefer it
4. Git and a GitHub account (homework is submitted as a repository)

Confirm with these three commands, and report any failure in the Discord text channel:

```
node -v
npm -v
git --version
```

**Later, only when needed:**

- **Before session 5:** a one-line check, sent after session 4, that the TypeScript tools install on your machine.
- **Before session 7:** PostgreSQL, either installed locally or a free hosted database. Instructions are sent after session 6, so you install it when you need it.
- **Before session 8:** a one-line check, sent after session 7, that the packages for passwords and tokens install on your machine.
- **After session 8, optional:** an account with a hosting provider, if you want to put your API online (section 10).

You do not need to install Vitest in advance. We use it in session 9. TypeScript needs none before session 5, and you do not need to know it: it is taught in session 5, starting from a file you wrote yourself.

---

## 4. Schedule at a glance

| # | Date | Topic | You leave with |
|---|---|---|---|
| 1 | Tue 17 Nov | What Node.js Actually Is, and How a Project Is Put Together | A small npm project that reads its arguments and exits correctly |
| 2 | Thu 19 Nov | Async, and Where It Actually Runs | The ability to predict output order; a faster script |
| 3 | Tue 24 Nov | Files and Streams | A `store.js` you have checked, a streaming line counter, a project brief |
| 4 | Thu 26 Nov | HTTP From Scratch | A working server with no framework |
| 5 | Tue 1 Dec | Express, in TypeScript | Your project skeleton, saving data to a file |
| 6 | Thu 3 Dec | REST Design, Validation, Errors, and API Safety | A validated, documented API a browser can call, with a rate limit |
| 7 | Tue 8 Dec | PostgreSQL and Real Persistence | Real tables behind the same API |
| 8 | Thu 10 Dec | Authentication and JWT | Registration, login, and records only their owner can change |
| 9 | Tue 15 Dec | Testing with Vitest | Unit and integration tests for your own API |
| 10 | Thu 17 Dec | Demonstrations | Your API shown and explained |
| — | 18–19 Dec | Final integration with your CS534 frontend | Your own time; not part of the sessions |

---

## 5. Session by session

### Session 1 — Tue 17 Nov — What Node.js Actually Is, and How a Project Is Put Together

**Topics.** Engine versus runtime: V8 executes JavaScript, and cannot open a file or listen on a port. Node.js, Deno and Bun. What disappears on a server (`document`, `window`, the DOM) and what appears (the file system, `process`, network sockets). Same language, different standard library, different threat model. ES Modules and CommonJS. `package.json`, `dependencies` versus `devDependencies`, scripts, `node_modules` and the lock file. Configuration in the environment: `process.env`, a `.env` file, `node --env-file`, and why secrets never enter Git. Dependencies as a decision: installed code runs with your permissions.

**The session.** The same three-line script in the browser and in Node. `node -p "process.versions"`. The REPL, then the same code in a file. `process.argv`, exit codes and `process.env`. Turning a script into an npm project with `"type": "module"` and a `start` script. Reading a `ReferenceError` and an `import` error out loud. A `.gitignore` and a `.env.example`. Classwork: extend `info.js` and move the greeting into its own module.

**Homework (~45 min).** Make an npm project with `info.js` and `greet.js`: print the Node version, platform and CPU architecture; greet a name taken from the command line, with the greeting word read from a `.env` file; exit with code 1 and a message on stderr if no name is given. Push it to a repository, which you will use for the rest of the series.

**Badge: S1 · Runtime Explorer.** `npm start -- Nino` prints a greeting; `npm start` prints an error and `echo $?` shows 1; `package.json` has `"type": "module"` and a `start` script; `node_modules` and `.env` are not in the repository, and `.env.example` is.

**Optional reading.** Introduction to Node.js; Differences between Node.js and the Browser; An introduction to the npm package manager; Run Node.js scripts from the command line; How to read environment variables from Node.js.

### Session 2 — Thu 19 Nov — Async, and Where It Actually Runs

**Topics.** A short recap of callbacks, Promises and `async`/`await`. Why I/O is the problem. The event loop and its phases. Microtasks run before the next phase. "Single-threaded" is a half-truth: the thread pool and the operating system. Blocking the loop, the main operational hazard of Node. `Promise.all`, `allSettled` and `race`. Unhandled rejections.

**The session.** A puzzle of `console.log`, `setTimeout(fn, 0)` and `Promise.resolve().then()`: predict the order, then run it. Two HTTP handlers, one blocking and one not, hit with two concurrent requests. A heavy synchronous loop that stalls every other request. Five tasks run one after another, then together, timed. One task failing, with `all` and with `allSettled`. Classwork: in pairs, predict output order aloud and explain why the microtask ran first; then make a sequential script fast.

**Homework (~1 hr).** A provided script processes five files one after another and takes about eight seconds. One file does not exist. Make it faster, make it survive the missing file, and in three sentences in the README explain why it was slow. "It wasn't async" is not an answer; name the mechanism.

**Badge: S2 · Loop Reader.** Measurably faster with `console.time`, the missing file is reported without stopping the other four, and the README identifies sequential awaiting of independent operations.

**Optional reading.** Overview of Blocking vs Non-Blocking; The Node.js Event Loop; Don't Block the Event Loop.

### Session 3 — Tue 24 Nov — Files and Streams

**Topics.** `fs/promises`: `readFile`, `writeFile`, `readdir`, `stat`, `mkdir`. `path`: `join`, `resolve`, `extname`. Reading and writing JSON is all a file-based storage layer is. Streams: why `readFile` is wrong for a large file, the four kinds (Readable, Writable, Duplex, Transform), backpressure as an idea, and why `pipeline` is safer than `.pipe()`. When not to stream. Building the store so it can be checked: its file path is an argument.

**The session.** A directory scanner. A hard-coded `/` separator, then `path.join` fixing it. A 120 MB file written by a stream, then its lines counted two ways with the memory printed: the whole file in memory against a stream. A Transform inside a `pipeline`, and a pipeline pointed at a missing file. A first `store.js`, and a short `try-store.js` that checks it by hand against a temporary file. Classwork: check your own `store.js` the same way, and write your own Transform.

**Homework (~1 hr).** Finish `store.js` for your own subject, with a `try-store.js` that shows three cases (round trip, missing file, broken JSON) against a temporary path. Write a small utility, `linecount.js`, that reads a file as a stream and prints how many lines it has and how many contain a given word. Post a short project brief in your `#homework` thread, starting the message with `S3`: which CS534 project the API is for, which **two** resources it stores, and the fields of the main one.

**Badge: S3 · File Handler.** `try-store.js` shows the round trip, the missing-file case and the broken-JSON case, none of them touching the real data file; `store.js` survives a missing file; `linecount.js` streams the file and a missing path ends with one readable line and exit code 1; project brief posted, with no more than two resources.

**Optional reading.** Reading files with Node.js; Node.js File Paths; How to use streams; Backpressuring in Streams.

### Session 4 — Thu 26 Nov — HTTP From Scratch

**Topics.** HTTP is text: request line, headers, blank line, body. The methods and status codes that matter (200, 201, 204, 400, 401, 403, 404, 405, 409, 429, 500). `http.createServer`, and why `req` and `res` are streams, which is session 3 again: the body arrives in pieces and a file can be piped into a response. The URL and its query string. There is no `req.body`. Manual routing and where it stops being maintainable. How the `fetch()` you write in CS534 becomes the request arriving here.

**The session.** A server in eight lines, inspected in Thunder Client and with `curl -v`. Three routes by hand plus a 404 and a 405. A `?limit=` query parameter. Reading a JSON `POST` body from the request stream, including malformed JSON. Sending a response twice and reading `ERR_HTTP_HEADERS_SENT`. A file streamed as the response. The routing pulled out into a function, with its results printed in a table. Classwork: add a `DELETE` route that returns 204 with no body, and a `limit` parameter that returns 400 when it is not a number.

**Homework (~1 hr).** Add one more route to the server built in the session, returning JSON with a correct status code, and add it to the routing table. Then, in the README, list the three most annoying things you had to write by hand. That list becomes the agenda of session 5. Install the TypeScript tools from the one-line message sent after this session, so that session 5 starts on a working setup.

**Badge: S4 · Wire Protocol.** The route works, with the correct `Content-Type` and status code; the extended routing table prints the new route correctly; the README list is present; the TypeScript tools install.

**Optional reading.** Anatomy of an HTTP Transaction; Fetching data with Node.js.

### Session 5 — Tue 1 Dec — Express, in TypeScript

**Topics.** TypeScript first, in about ten minutes, on code you already wrote: `tsx` runs a `.ts` file and `tsc --noEmit` checks it, because running and checking are two different jobs; types, interfaces, `unknown` and narrowing, `import type`; and why a check that does not run is not a check. Then Express as a thin layer over `http`, and what changed in Express 5. Routing: `app.get`, `app.post`, route parameters, query strings, `express.Router()`. Middleware as a pipeline, and why order is everything. `express.json()`. What happens when `next()` is forgotten. Express's types: `Request`, `Response`, `NextFunction`, why `req.query.limit` is not a plain string and why `req.body` is `any`. A structure built for testing: `app.ts` exports `createApp({ store })`, `server.ts` starts it, and a `Store` interface is the agreement between routes and storage. The port from `process.env.PORT`.

**The session.** Your own `store.js` converted to `store.ts` first, with an error that `tsc` catches and `tsx` would have run. Then session 4's server ported to Express, with about eighty percent of the code deleted. A logging middleware that works, then stops working when moved below the routes. A request that hangs because `next()` was forgotten. The routes wired to `store.js`, and the data surviving a restart. A route parameter with a 404. A type error that the compiler finds in a query parameter. Classwork: start your own project skeleton with `express.json()` and a `GET /health` route, and add `GET /items`.

**Homework (~1 hr 15 min).** Convert your `store.js` to TypeScript as the file repository of your project, then build your project in four layers from the template: repository, service, controller and routes, wired together by `src/app.ts` and started by `src/index.ts`. Confirm your subject from your project brief, and implement `GET` (list), `GET` (one, with a 404) and `POST` (create) for your main resource under `/api/<your subject>`.

**Badge: S5 · Middleware Hand.** All three endpoints work from an API client under `/api/<your subject>`, the code is split into routes, controllers, services and repositories with each layer calling only the one below it, `express.json()` is registered before the routes, `app.ts` does not call `listen`, data survives a server restart, `npm run typecheck` passes, and the subject is appropriately small.

**Optional reading.** Introduction to TypeScript; Running TypeScript code with a runner; Anatomy of an HTTP Transaction (again, now that Express sits on top of it); Node.js, the difference between development and production.

### Session 6 — Thu 3 Dec — REST Design, Validation, Errors, and API Safety

**Topics.** REST as a style, not a rulebook. URL design: plural nouns, nesting no deeper than two levels, `?limit=` and `?offset=`. Validation as a perimeter, with Zod, whose schema also gives you the TypeScript type. Regular expressions: the five ideas that cover most API needs, always anchored, and why a bad pattern can freeze a server (ReDoS). One error class, one error middleware, one response shape. Operational errors versus programmer errors, and why a stack trace never reaches the client. CORS: the browser's rule, not yours, and the preflight request. Rate limiting with `express-rate-limit`. Documentation: a README with an endpoint table.

**The session.** Four scattered `if` checks replaced by one Zod schema. A regex rule on one field, with a printed table of valid and invalid values, and what happens when the anchors are deleted. A regex that takes over a second on 28 characters. An `AppError` class and one error middleware, including a three-parameter version that Express silently ignores. A page on another port failing with a CORS error, then working after the `cors` middleware is configured with an explicit origin, with the preflight visible in the Network tab. A rate limit of three requests that returns `429`. Classwork: a Zod rule with a regex on one field in your own project, and a rate limiter on your own app.

**Homework (~1 hr).** Add to your own project: Zod validation on `POST` with field-level 400 messages and at least one regex rule, the central error handler, a 404 for missing records, a rate limiter, CORS enabled for the origin your frontend runs on, and the README endpoint table.

**Badge: S6 · Contract Keeper.** Bad input returns 400 with useful messages; the regex rule rejects a malformed value and accepts a good one; a missing ID returns 404; no stack traces reach the client; the rate limiter answers `429` when exceeded; `npm run typecheck` passes; the README table exists; and a page on another origin can read a response (if you have no frontend yet, the response carries an `Access-Control-Allow-Origin` header).

**Optional reading.** Security Best Practices; Don't Block the Event Loop (again, it has a section on regular expressions).

### Session 7 — Tue 8 Dec — PostgreSQL and Real Persistence

**Topics.** Why a database: a JSON file rewrites everything on each save and loses writes when requests overlap. Tables, rows, columns and the types worth knowing. Primary and foreign keys. Constraints: `NOT NULL`, `UNIQUE`, `CHECK`. One-to-many and many-to-many. `SELECT`, `WHERE`, `ORDER BY`, `LIMIT`, `INSERT ... RETURNING`, `UPDATE`, `DELETE` and one `JOIN`. Indexes and transactions, briefly. The `pg` package and a connection pool. Parameterized queries and SQL injection. Raw SQL is used on purpose, with no ORM.

**The session.** A schema designed on a shared screen. Tables, inserts, a `JOIN`. A foreign key refusing to delete a parent row. Twenty simultaneous `POST` requests against the JSON-file version, and counting what was stored. `store.js` replaced by real queries, and the same twenty requests run again. SQL injection, then the parameterized fix. A transaction that rolls back. Classwork: write a `JOIN` by hand that answers a real question about the data on screen, and trigger a constraint on purpose.

**Homework (~1 hr).** Design your schema (two tables with proper keys and at least one constraint), commit it as a `.sql` file, and replace the JSON-file store with real queries, parameterized everywhere, with the connection string read from `DATABASE_URL`. Retire the JSON store and its check script together.

**Badge: S7 · Query Writer.** The schema file runs on an empty database, the twenty-request script stores all twenty, there is no string-concatenated SQL anywhere, `DATABASE_URL` comes from the environment, and `npm run typecheck` still passes.

**Optional reading.** The PostgreSQL tutorial and the node-postgres documentation (nodejs.org/learn has no database pages).

### Session 8 — Thu 10 Dec — Authentication and JWT

**Topics.** Authentication (who are you) versus authorization (what may you do). Never store passwords: hash them with a slow, salted algorithm (argon2). A login error that says as little as possible. What a JWT is: header, payload, signature; signed is not encrypted. Using one safely: secret from the environment, a pinned algorithm, an expiry. What a JWT cannot do. The `Authorization: Bearer` header. 400, 401, 403 and 404 used precisely. Ownership: every query for user data includes the user. Rate limiting the login route.

**The session.** A `users` table. Registration with Zod and an argon2 hash, and a look at the stored hash. Login with one generic error and a signed token, and reading the token's payload. A `requireAuth` middleware. A tampered token rejected. Two users, and the second one unable to read the first one's record. A stricter rate limit on login. Classwork: protect one route in your own project, then remove the ownership condition from one query on purpose and watch the leak.

**Homework (~1 hr).** Add authentication to your own project: a `users` table, register and login, `requireAuth` on every route that touches user data, ownership enforced in the SQL, a stricter limit on login, and `JWT_SECRET` in your environment.

**Badge: S8 · Gatekeeper.** Register and login work; the stored hash starts with `$argon2id$`; no response contains a password or a hash; a protected route returns 401 without a token and with a tampered one; a second user cannot read or change the first user's record; `JWT_SECRET` is read from the environment; `npm run typecheck` passes.

**Optional reading.** Security Best Practices; How to read environment variables from Node.js.

### Session 9 — Tue 15 Dec — Testing with Vitest

**Topics.** Why test, and why testing comes after authentication: now there is something worth protecting. Vitest: `test`, `describe`, `expect`, matchers, async tests, `beforeEach`, and `test.each` for a table of inputs. Unit tests versus integration tests. Testing an Express app through HTTP with `supertest`, without starting the development server, using a fake store, typed as the same `Store` interface, passed to `createApp` along with a fake user store. Testing the whole authentication flow, and a hash and an expired token. Isolation: tests never touch your real data. One test against a real, separate test database. What coverage does and does not tell you.

**The session.** Vitest is a dev dependency and is already in the student starter. A table-driven test of your Zod schema, one row made to fail and the diff read aloud. A hash test, and an expired token tested by moving the clock instead of waiting. A first request in five lines, a fake store, the full register–login–protected-call flow, a missing token, a tampered token, a second user, a bad body, one test on the real database, and a look at coverage. Classwork: a schema table and one integration test in your own project.

**Homework (~1 hr).** Add Vitest tests to your own project: a `test.each` table for your schema (including the regex field), a hash test and an expired-token test, integration tests with a fake store (register, login, a protected call, no token, a tampered token, a second user asking for the first user's record, a bad body), and, if your database is ready, one round trip on a test database. Run through the checklist posted after the session, because the demonstration is on Thursday.

**Badge: S9 · Safety Net.** The Vitest suite passes with `npm test` with a schema table, one authentication unit test, and integration tests covering at least one 401 and one ownership check; no test touches your development database; `npm run typecheck` passes.

**Optional reading.** [Vitest's guide](https://vitest.dev/guide/) and [Node's built-in test runner](https://nodejs.org/api/test.html).

### Session 10 — Thu 17 Dec — Demonstrations

**Topics.** None. No new material is taught.

**The session.** Each student shows their API working and explains one design decision, about five minutes each: why this schema, this status code, this structure. The demonstration is not a defense and nothing is graded. An unfinished project may be shown as it is. A short closing on where to go next (section 10) and an honest account of what was skipped.

**Homework.** None. The checklist posted after session 9 is the one to follow for 18–19 December: run the project from a fresh clone, README and `.env.example` in order, seed data present, `npm run typecheck` and `npm test` passing, the frontend handling error responses as well as success, and, if you want, putting it online.

**Badge: S10 · Shipped.** Awarded to everyone who demonstrates, finished or not.

---

## 6. The course project

One small REST API, built a layer at a time: **the back-end of your own CS534 project.** It has one main resource and one related resource, which means two domain tables, plus a `users` table in session 8. A project that is too large will not be finished, and a small finished one teaches more.

If your CS534 project has no natural data to store, pick any small subject: a book tracker, a workout log, a recipe box, a film watchlist, a task list.

**Every student's API has the same structure:**

- one main resource with full CRUD: `GET` list, `GET` one, `POST`, `PATCH`, `DELETE`
- one related resource, properly joined
- TypeScript from session 5 on, with `npm run typecheck` passing
- input validation on every write, including at least one field checked with a regular expression
- consistent error responses with correct status codes
- rate limiting, and CORS for your frontend's origin
- a JSON file as storage through session 6, PostgreSQL from session 7, with parameterized queries only
- registration, login with a hashed password, JWT-protected routes, and a rule that you change only your own records
- Vitest tests, from session 9, for the validation, the authentication helpers and the whole API
- a README with an endpoint table and instructions to run it

**How it grows**

| Session | What is added |
|---|---|
| 1 | An npm project with ES modules, a `.gitignore` and a first script |
| 3 | A project brief, a `store.js` over a JSON file, and a streaming line counter |
| 4 | A raw `http` server (throwaway, but it shows what Express replaces) |
| 5 | Express skeleton in TypeScript, in the `createApp` shape, one resource, saved to a file; a frontend can already call it |
| 6 | Validation with Zod (the schema gives the type) and a regex, error handling, correct status codes, CORS, rate limiting |
| 7 | PostgreSQL replaces the file |
| 8 | Users, login, JWT, ownership |
| 9 | Vitest tests for the validation, the authentication helpers and the whole API |
| 10 | Demonstration |
| 18–19 Dec | Final integration with your CS534 frontend, in your own time |

**Your frontend is your CS534 project.** Connecting the two is your own work; session 6 covers the one problem that blocks almost everyone the first time (CORS), and session 8 shows how a frontend sends the token. You can start connecting a frontend from session 5. Until your frontend exists, test with Thunder Client (or `curl`).

**Link to CS534.** Using this API as the back-end of your CS534 project depends on the CS534 lecturer's approval. If it is not approved, you build the same API for a separate subject and nothing else changes. Nothing in this workshop assesses CS534 work.

---

## 7. How the sessions work

Every session has the same shape, so by session 3 you can predict it.

| Minutes | Block | What happens |
|---|---|---|
| 0–10 | Review | Last session's homework, the common mistakes, questions |
| 10–65 | Concept and live build | The explanation, one diagram, one sentence to remember; then the instructor writes code on screen and you follow along |
| 65–85 | Classwork | You do the tasks yourself, right now, with help in the text channel |
| 85–90 | Wrap-up | Homework and its acceptance check, the next topic, code pushed |

There is a two-minute pause at about the 45-minute mark. Session 10 is different: a short introduction, demonstrations and a closing, with no new material and no classwork block.

**The collaboration room.** Besides the session voice channel, the server has a separate voice channel, `Collab Room`, for working together between sessions or during classwork. Pair on understanding, not on copying: explain a problem to each other, debug together, compare approaches, and submit your own code. The instructor is not in that room, so students run it themselves. Nobody has to share their screen, and anyone who has a problem in the room can message the instructor privately. It has no badge and no record.

**Principles you will notice:**

- Code is typed live, never pasted, and the reasoning is spoken out loud.
- Every session contains one deliberate failure, read and diagnosed in front of everyone.
- Testing comes after the code it protects: before Vitest arrives in session 9, you check your work by hand and with `npm run typecheck`, and the code is written so that testing it is quick.
- Homework is short on purpose, because there are only two days between sessions.
- Every session's code is pushed to a shared repository, tagged by session, so anyone who falls behind can restart from a known-good state.
- Common mistakes are discussed without naming whose they were.

---

## 8. Recognition instead of grades

There are no grades and no credit. Instead there is one plain recognition mechanism.

- **A badge per session.** Sessions 1 to 9 each have one binary check (the "Badge" line in section 5). If your homework meets it, the instructor approves it and you receive that session's Discord role.
- **A closing badge.** Everyone who demonstrates in session 10 receives **S10 · Shipped**, finished or not.
- **How to submit.** Post your homework in your own thread in the `#homework` forum, starting the message with the session number (for example `S4 ...`).
- **Public, never ranked.** Roles appear next to your name. There is no leaderboard and no count.
- **A badge says the criteria were met, not that the work was excellent.** Written feedback on your work is separate.
- **Nobody fails.** There is no minimum number of badges and no consequence for missing sessions.

| Session | Badge |
|---|---|
| 1 | S1 · Runtime Explorer |
| 2 | S2 · Loop Reader |
| 3 | S3 · File Handler |
| 4 | S4 · Wire Protocol |
| 5 | S5 · Middleware Hand |
| 6 | S6 · Contract Keeper |
| 7 | S7 · Query Writer |
| 8 | S8 · Gatekeeper |
| 9 | S9 · Safety Net |
| 10 | S10 · Shipped |

---

## 9. Policies

- **Optional and unrelated to CS534 grades.** Nothing here affects any CS534 score.
- **CS534 comes first.** If a CS534 deadline, colloquium or exam conflicts with a session or its homework, CS534 wins, and you will not be asked to explain. The series pauses around the CS534 final exam.
- **Attendance is not tracked and is never penalized.** Every session is recorded and shared in the server, so a missed session is a delay, not an exit.
- **Your work is yours.** The instructor does not grade or rank your API, does not tell you what CS534 will reward, and does not give feedback on your CS534 presentation. The aim is that your API works and that you understand it.
- **Collaborate on understanding, submit your own code.** You may help each other and work together in the collaboration room. What you submit for a badge is your own work.
- **Questions are asked in public** in the Discord text channels where possible, so the answer reaches everyone.
- **Be kind in the voice channels.** Nobody has to share their screen or speak, and nobody should be made to feel slow.
- **Use fake data.** Anything you build or put online during this course uses made-up data, never real people's details.
- **Access.** The server is private. You join by invitation and unlock it with the Verify button.

---

## 10. Beyond this course

What was left out on purpose, and where to go next:

- **TypeScript, further.** You have used the part that pays most: interfaces, `unknown`, narrowing and a schema that gives a type. Next are generics, discriminated unions, `satisfies`, and building to plain JavaScript with `tsc` instead of running through `tsx`.
- **Authentication, further.** Session 8 gives you the correct foundation, not a complete system: refresh tokens, logout and revocation, password reset by email, OAuth ("sign in with Google"), and security headers with `helmet`. Read carefully before shipping anything real.
- **Testing, further.** Mocking, test databases in continuous integration, and deciding what is worth testing. Jest is another widely used runner. Try the same test in both tools once you are comfortable with Vitest.
- **ORMs.** Prisma and Drizzle, easier to judge now that you know what they hide.
- **Deployment.** Docker, continuous integration, logging and monitoring.
- **Streams, further.** Object mode, web streams, and streaming API responses and uploads.
- **NestJS and Fastify.** Structure and speed, for when Express stops being enough.

**Putting your API online (optional take-home).** After session 8 you receive a short guide and a recorded walk-through. It is not taught in a session, earns no badge, and nothing in the course depends on it. The idea in brief: the host starts your program with `npm start` (which runs `tsx`, so `tsx` goes in `dependencies`), reads the port from `PORT`, and keeps your secrets (`DATABASE_URL`, `JWT_SECRET`, `CORS_ORIGIN`) in its settings and never in Git; the database is a hosted PostgreSQL; and a free service may fall asleep when idle, or expire after some weeks, so check the provider's own page for the current limits. A sensible default is a Render web service with a Neon database, but the guide explains what to check, and the free plans change often.
