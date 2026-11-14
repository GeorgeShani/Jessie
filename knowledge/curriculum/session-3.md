# Session 3 — Files, Configuration, and Unit Testing with Jest

**Pinned idea:** A test is an executable example of what the code promised.

**Objective:** read and write files safely with `fs/promises` and `path`, keep configuration out of the code, and write unit tests with Jest for what you have written.

**Concepts**
- `fs/promises`: `readFile`, `writeFile`, `readdir`, `stat`, `mkdir({ recursive: true })`. The promise version is the default; `readFileSync` belongs only in startup scripts (session 2 explained why). Reading and writing JSON (`JSON.parse`, `JSON.stringify`) is all a file-based storage layer is — the storage your project uses until session 7.
- `path`: `join`, `resolve`, `extname`. Concatenating path strings is both a Windows bug and a security hole.
- Environment variables: `process.env`, `.env` files, `node --env-file=.env`; secrets never enter Git, and a `.env.example` with the names and no values is committed instead.
- Why test at all: a test is a small program that runs your code and checks the answer — the cheapest way to find out a change broke something. It also forces a design question: how do I call this without side effects?
- Jest vocabulary: `test("name", fn)` (or `it`), `describe`, `expect(value).toBe(...)` for primitives, `.toEqual(...)` for objects and arrays, `.toThrow(...)`, `await expect(promise).rejects.toThrow(...)`, and `beforeEach` / `afterEach`.
- Isolation is the rule: a test that touches your real `data/items.json` is a bug waiting to happen. The store takes the file path as an argument, so a test can hand it a temporary one (`fs.mkdtemp`).
- `devDependencies`: Jest is installed with `npm install -D jest` because the running server never needs it.
- Node has its own test runner (`node:test`); the series uses Jest because it is what most teams use, and the ideas transfer one to one.
- Jest with ES modules runs through `node --experimental-vm-modules node_modules/jest/bin/jest.js`, put in the `test` script; the ExperimentalWarning is expected.

**Live build:** a directory scanner (read a folder, `stat` each entry, print a sorted table); a hard-coded `/` separator, then `path.join` fixing it; `process.env` with a fail-fast check, then `--env-file`; a first `store.js` built for testing (`createStore(filePath)` with `readAll()` and `writeAll(items)`; a missing file reads as `[]`); Jest installed as a dev dependency with three tests (round trip, missing file, broken JSON), each with a fresh temp folder from `beforeEach`; one deliberately failing test, read aloud (expected, received, the line).

**Classwork:** write the first test for your own `store.js` (`writeAll` an array, `readAll` it back, `toEqual` the original, in a temp folder); then the second (a path that doesn't exist reads as `[]`). If you finish early, write the third (broken JSON).

**Homework — scanner, `store.js`, project brief:** extend the scanner into a utility that takes a folder as an argument and reports file count, total size and the largest file, with a readable message for a missing folder (about 30 minutes). Finish `store.js` for your own subject over `data/<your-subject>.json` with at least three Jest tests (round trip, missing file, broken JSON), all using a temp folder, and add a `.env.example` (about 40 minutes). Post a short project brief in your `#homework` thread, starting the message with `S3`: which CS534 project the API is for, which **two** resources it stores, and the fields of the main one (about 5 minutes).
**Acceptance:** the scanner works on any folder, fails gracefully on a bad path and uses `path.join` throughout; `npm test` passes with at least three store tests that use a temporary folder; `store.js` survives a missing file; the project brief is posted, with no more than two resources.

**Common mistakes**
- `try`/`catch` around an async call with no `await`: the catch never fires.
- Assuming the current working directory is where the script lives.
- Writing an object to the file without `JSON.stringify`: the file then contains `[object Object]`.
- A test that touches the real data file: run it twice and the second run fails or passes for the wrong reason.
- An async test with no `await`: it finishes before the assertion and passes without checking anything.
- Tests that depend on each other's order — each test builds its own state.
- Testing what the library does rather than what your code promises.

**Optional reading:** Reading files with Node.js; Node.js File Paths; How to read environment variables from Node.js; Discovering Node.js's test runner (nodejs.org/learn).
