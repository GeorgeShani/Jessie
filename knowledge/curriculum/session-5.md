# Session 5 (week 12) — Express

**Pinned idea:** Express is a thin layer over what you built last week. Nothing magic happened.

**Objective:** build a structured Express application and explain what Express replaced.

**Concepts**
- Express is a thin layer over `http`; `app.listen()` returns the same server object as last week.
- Routing: `app.get`, `app.post`, route parameters, query strings, `express.Router()` for splitting files.
- Middleware is the central idea: `(req, res, next)` — a pipeline where each function can modify the request, respond, or pass along. **Order is everything.**
- `express.json()` replaces last week's manual chunk assembly: one line instead of twenty.
- Forget `next()` (and don't respond) and the request hangs forever with no error.
- Project structure: routes in one place, logic in another — a handler stuffed with business logic works until the day it doesn't.

**Live build:** port session 4's raw server to Express (about 80% of the code disappears) — this becomes the project skeleton everyone builds for their own subject; a logging middleware that works, then stops working when moved below the routes; forgetting `next()` and watching the request hang.

**Classwork:** start your own project skeleton: an Express app with `express.json()` registered and `GET /health` returning `{ "status": "ok" }`.

**Homework:** choose a subject small enough for 2–3 tables; create the Express app; implement `GET` (list) and `POST` (create) for the main resource, storing data in an in-memory array for now.
**Acceptance:** both endpoints work via a REST client, `express.json()` is registered before the routes, the subject is appropriately small.

**Common mistakes**
- `express.json()` registered after the routes — `req.body` is `undefined`.
- Middleware that neither responds nor calls `next()`.
- Business logic inside route handlers (fine for now, fix later).
- Assuming Express does something clever; it does something convenient.
