# Session 5 — Express

**Pinned idea:** Express is a thin layer over what you built last session. Nothing magic happened.

**Objective:** build a structured Express application, explain what Express replaced, and organise it so it can be tested.

**Concepts**
- Express as a thin layer over `http`, and what changed in Express 5.
- Routing: `app.get`, `app.post`, route parameters, query strings, `express.Router()`.
- Middleware as a pipeline, and why order is everything. `express.json()`. What happens when `next()` is forgotten.
- A structure built for testing: `app.js` exports `createApp({ store })`, and `server.js` starts it. The port comes from `process.env.PORT`.

**Live build:** session 4's server ported to Express, with about eighty percent of the code deleted; the split into `app.js` and `server.js` (this becomes the project skeleton for everyone's own subject); a logging middleware that works, then stops working when moved below the routes; a request that hangs because `next()` was forgotten; the routes wired to `store.js` (`GET /items` reads, `POST /items` reads, pushes, writes and answers 201) and the data surviving a restart; `GET /items/:id` with a 404, then the item routes moved into an `express.Router()`; optionally `express.static("public")`.

**Classwork:** start your own project skeleton before leaving the session — `app.js` with `createApp({ store })`, `server.js`, `express.json()` registered, and a `GET /health` route returning `{ status: "ok" }` with status 200; then add `GET /items` reading from your `store.js`, and restart without losing data.

**Homework — your project skeleton:** confirm your subject from your project brief (one main resource and one related resource); `app.js` with `createApp({ store })`, `server.js`, the port from `process.env.PORT`; implement `GET` (list), `GET` (one, with a 404) and `POST` (create) for your main resource; persist data through your `store.js`. (about 1 hour)
**Acceptance:** all three endpoints work from a REST client, `express.json()` is registered before the routes, `app.js` does not call `listen`, data survives a server restart, and the subject is appropriately small.

**Common mistakes**
- `express.json()` registered after the routes: an hour of debugging "undefined body".
- Middleware that neither responds nor calls `next()`.
- Forgetting `await` on `writeAll`: the response goes out before the file is written.
- Calling `listen` inside `app.js`: it works today and blocks testing in session 9.
- Business logic inside route handlers — fine for now, something to fix later.
- Assuming Express does something clever. It does something convenient.
- Copying Express 4 code from an old tutorial: if it behaves oddly, check the version first.

**Optional reading:** Anatomy of an HTTP Transaction (again, now that Express sits on top of it); Node.js, the difference between development and production (nodejs.org/learn).
