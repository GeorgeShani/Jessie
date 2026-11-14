# Session 9 — Testing the Whole API, Demonstrations, and Where to Go Next

**Pinned idea:** Tests are what let you change code without being afraid of it.

**Objective:** test an Express API through its HTTP interface without starting a server, and show your own API working while explaining one decision in it.

**Format:** a short review (5 min), testing the whole API (30 min), demonstrations (about 40 min, roughly five minutes each), where to go next (10 min) and a short closing (5 min). There is no separate classwork block: the testing block is hands-on, and the demonstration is the milestone. It is not a defense and nothing is graded; an unfinished project may be shown as it is.

**Concepts**
- Unit tests (one function, no server, no database) vs integration tests (the whole app, called the way a client would call it, through HTTP).
- `supertest` tests an Express app without opening a port — which is why `createApp` never calls `listen`.
- A fake store passed to `createApp` (backed by an array): the tests run in milliseconds and need no database. It is a test double, not a storage design.
- Testing the whole authentication flow: register, log in, take the token, call a protected route (200); no token (401); a tampered token (401); a second user asking for the first user's record (404 or 403).
- One test against a real, separate test database (`DATABASE_URL_TEST`; tests wipe tables, so never the development database). A fake store proves the routes are right; only the real database proves the SQL is right.
- What coverage does and does not tell you: which lines ran, not whether they were checked.

**Live build:** a first request in five lines; a fake store; the full register–login–protected-call flow; a bad body returning 400 with the field message; one test on the real database; a look at coverage. Each student adds one integration test to their own project (a request that should return 401, or a bad body that should return 400).

**Demonstrations:** show your API working with a few requests, then explain **one** design decision: why that schema, that status code, that structure. Useful questions people ask: "why did you split those into two tables?", "what happens if someone posts an empty title?", "how does the second user get blocked from the first user's data?", "what would you change if you rebuilt it?"

**Where to go next:** TypeScript (the highest-value next step); deeper authentication (refresh tokens, logout and revocation, password reset by email, OAuth, `helmet`); deeper testing (mocking, test databases in CI); ORMs (Prisma, Drizzle); deployment (Docker, continuous integration, logging and monitoring); streams; NestJS and Fastify.

**The four days after (16–19 December)** are your own. A checklist is posted: run the project from a fresh clone (install, copy `.env.example`, set `JWT_SECRET`, create the database from your `.sql` file, start); the README says how to run it and has the endpoint table; `.env.example` has no real secrets; there is seed data; the frontend calls the API with `fetch`, sends the `Authorization` header, handles error responses (400, 401, 404) as well as success, and `CORS_ORIGIN` names the frontend's address; `npm test` passes; be ready to explain one design decision; optionally put it online.

There is no homework this session.
**Acceptance:** the badge **S9 · Shipped** goes to everyone who demonstrates their API, finished or not.

**Common mistakes**
- Testing against the development database: tests wipe tables, so use a separate test database.
- Chasing 100% coverage instead of the paths that matter.
- Tests that only pass in one order, or that touch real data.
- Starting the hosting on the 18th: do it earlier, or skip it.

**Optional reading:** the hosting guide posted after session 8 (optional, take-home; free plans change, so check the provider's own page).
