# Session 9 — Testing with Jest

**Pinned idea:** Tests are what let you change code without being afraid of it.

**Objective:** write unit tests with Jest for your own pure logic, test an Express API through its HTTP interface without starting a server, and keep tests away from real data.

**Concepts**
- Why test, and why testing comes after authentication: now there is something worth protecting (a login that must keep working, rules about who may see what). A test is a small program that runs your code and checks the answer; it also forces a design question: how do I call this without side effects?
- Jest vocabulary: `test("name", fn)` (or `it`), `describe`, `expect(value).toBe(...)` for primitives, `.toEqual(...)` for objects and arrays, `.toThrow(...)`, `await expect(promise).rejects.toThrow(...)`, `beforeEach` / `afterEach`, and `test.each` for a table of inputs and expected outputs (the shortest way to cover a validation schema).
- Unit tests (one function, no server, no database) vs integration tests (the whole app, called the way a client would call it, through HTTP).
- `supertest` tests an Express app without opening a port, which is why `createApp` never calls `listen`.
- A fake store passed to `createApp` (backed by an array, typed as `Store`, so `npm run typecheck` catches a fake that drifts from the real one). The tests run in milliseconds and need no database. It is a test double, not a storage design.
- Isolation is the rule: a test that touches your real data or development database is a bug waiting to happen. Tests get their own state: a fake store, a temporary folder, and for the one test that proves the SQL a separate test database (`DATABASE_URL_TEST`; tests wipe tables, so never the development database).
- Testing the whole authentication flow: register, log in, take the token, call a protected route (200); no token (401); a tampered token (401); a second user asking for the first user's record (404 or 403). Plus a hash test and an expired token tested by moving the clock (`jest.useFakeTimers({ now })`) instead of waiting.
- The TypeScript side: Jest runs `.ts` files through Node's own type stripping (no `ts-jest`, no Babel); tests import their vocabulary with `import { describe, expect, test } from "@jest/globals"`. Jest with ES modules runs through `node --experimental-vm-modules node_modules/jest/bin/jest.js`, put in the `test` script; the ExperimentalWarning is expected.
- `devDependencies`: Jest, `supertest` and their types are dev dependencies because the running server never needs them.
- What coverage does and does not tell you: which lines ran, not whether they were checked. Node also has its own test runner (`node:test`); the series uses Jest because it is what most teams use, and the ideas transfer one to one.

**Live build:** `npm install -D jest @jest/globals supertest @types/supertest`, the `jest.config.js` and the `test` script, one trivial test; a `test.each` table for the Zod schema (the regex field included) with one row made to fail and the diff read aloud; a deliberately failing assertion (fix the test or the code? check which one is wrong first); a hash test (right password verifies, wrong one does not); an expired token tested with fake timers; a first integration test in five lines (`request(createApp({ store })).get("/health")`); a fake store typed as `Store`; the full register–login–protected-call flow, a missing token, a tampered token, a second user, and a bad body returning 400 with the field message; one test against the real test database; and a look at `jest --coverage`.

**Classwork:** write a `test.each` table for your own validation schema (at least two valid and three invalid inputs, the regex field included) and `npm test` prints it passing; then write one integration test for your own project, a request that should return 401 (no token) or 400 (bad body), using a fake store typed as `Store` and never touching your database. If you finish early, write the ownership test (the second user gets 404).

**Homework — tests for your project:** a `test.each` table for your schema; a hash test and an expired-token test using fake timers; integration tests with a fake store (register, log in and call a protected route for 200; no token for 401; tampered token for 401; a second user asking for the first user's record for 404 or 403); one bad-body test returning 400; optionally one round trip on `DATABASE_URL_TEST`. Also make the project demonstration-ready with the checklist posted after the session, because the demonstration is on Thursday. (about 1 hour)
**Acceptance:** `npm test` passes with a schema table, one authentication unit test (hash or expiry) and integration tests covering at least one 401 and one ownership check; no test touches your development database; `npm run typecheck` passes.

**Before the demonstration (the checklist posted after the session):** run the project from a fresh clone (install, copy `.env.example`, set `JWT_SECRET`, create the database from `schema.sql`, `npm run typecheck`, start); the README says how to run it and has the endpoint table; `.env.example` has no real secrets; there is seed data; the frontend calls the API with `fetch`, sends the `Authorization` header, handles error responses (400, 401, 404) as well as success, and `CORS_ORIGIN` names the frontend's address; `npm run typecheck` and `npm test` pass; be ready to explain one design decision; optionally put it online (do not start that on the 16th).

**Common mistakes**
- An async test with no `await`: it finishes before the assertion runs and passes without checking anything. The same goes for a `supertest` call that is not awaited.
- A test that touches the real data or the development database: run it twice and the second run fails or passes for the wrong reason. Tests wipe tables.
- Tests that depend on each other's order: each test builds its own state, for example in `beforeEach`.
- A fake store that drifts from the real one: type it as `Store`.
- Testing what the library does rather than what your code promises: do not test that Zod rejects a string; test that your schema rejects a bad slug.
- A plain `import` of a type (`import { Item } from "./store"`): use `import type`.
- Forgetting `--experimental-vm-modules`: Jest then fails on `import` with a syntax error. Use the `test` script, not `npx jest`.
- Chasing the coverage number: one hundred percent means every line ran, not that anything was checked.

**Optional reading:** Discovering Node.js's test runner (the built-in alternative to Jest) on nodejs.org/learn; the Jest documentation; the supertest repository.
