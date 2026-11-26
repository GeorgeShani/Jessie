# Session 6 — REST Design, Validation, Errors, and API Safety

**Pinned idea:** Every field from a client is hostile until you check it.

**Objective:** design an API another developer could use without asking questions, validate input (including with a regular expression), handle errors consistently, let a browser frontend call the API, and slow down abuse.

**Concepts**
- REST is a style, not a rulebook: resources are nouns, HTTP methods are the verbs, status codes carry meaning.
- URL design: plural nouns, nesting no deeper than two levels (`/books/:id/reviews`, not `/getBookReviews`), `?limit=` and `?offset=`.
- Validation is a perimeter, not a courtesy. Zod: declarative schemas; one boundary, validated once. In TypeScript the schema is also the type (`type NewItem = z.infer<typeof NewItem>`): `req.body`, which session 5 left as `any`, becomes a trusted `NewItem` only after `safeParse` succeeds.
- Regular expressions: the five ideas that cover most API needs, always anchored with `^` and `$`. A bad pattern can freeze a server (ReDoS). For emails use `z.email()`.
- One `AppError` class, one error middleware, one response shape. Express error middleware has four parameters `(err, req, res, next)` — the signature *is* the registration. In Express 5 an error thrown in an `async` handler reaches it by itself.
- Operational errors (bad input) vs programmer errors (bugs): handle the first, log the second loudly. A stack trace never reaches the client.
- CORS is the browser's rule, not yours: it tells browsers which pages may read the responses. It is not security for your API. A JSON request from another origin triggers a preflight (`OPTIONS`).
- Rate limiting with `express-rate-limit`: register it before the routes; the fourth request over a limit of three answers `429`.
- Documentation: a README with an endpoint table — an undocumented API is a private API.

**Live build (Books API):** `schemas/book.schema.ts` (NewBook with a slug regex, Page with coerced `limit`/`offset`, BookId); the repository contract gains `slug` and `list(page)`, and `npm run typecheck` lists every place to change; `errors.ts` (AppError) and `middleware/error-handler.ts` (notFound, a four-parameter errorHandler that also turns broken JSON into 400 and an oversized body into 413); the service throws the 404, the controller validates with `safeParse`; `app.ts` adds `cors` with one origin from `CORS_ORIGIN`, a rate limit, and `express.json({ limit: "10kb" })`; a README with a layer table and an endpoint table. The presentation's version: four scattered `if (!title) return res.status(400)` checks replaced by one Zod schema (in its own file, exporting the schema and its inferred type; `zod`, `cors` and `express-rate-limit` installed, `@types/cors` with `-D`); a regex rule on one field (a `slug` matching `^[a-z0-9]+(?:-[a-z0-9]+)*$`) with a printed `console.table` of valid and invalid values (session 9 turns it into a real test), and what happens when the anchors are deleted; a regex that takes over a second on 28 characters; the `AppError` class and the error middleware, including a three-parameter version Express silently ignores; a page on another port failing with a CORS error, then working after the `cors` middleware is configured with an explicit origin, with the preflight visible in the Network tab; a rate limit of three returning `429`, then set back to something realistic; a stack trace leaking to the client, then fixed (the full error is always logged on the server, a generic message goes out).

**Homework — your project, with a contract:** Zod validation on `POST` returning 400 with field-level messages and at least one regex rule; the central error handler (no stack traces in responses); 404 for missing records; a rate limiter on the whole API; CORS for the origin your frontend runs on; the endpoint table in your README. Optional: `?limit=` and `?offset=` on your list endpoint. (about 1 hour)
**Acceptance:** bad input returns 400 with useful messages; the regex rule rejects a malformed value and accepts a good one; a missing ID returns 404; no stack traces reach the client; the rate limiter answers `429` when exceeded; `npm run typecheck` passes; the README table exists; and a page on another origin can read a response (with no frontend yet, the response carries an `Access-Control-Allow-Origin` header).

**Common mistakes**
- Validating in three places — pick the boundary and validate there.
- 500 for user error, 200 for failures.
- Error middleware with three parameters, so it never fires.
- Inconsistent error shapes between endpoints.
- Believing CORS protects the API.
- A regex with no anchors: `abc123` passes a "letters only" check.
- A clever email regex — use `z.email()`.
- A rate limiter registered after the routes, or left at 3 in development.
- `req.body as NewItem` once a schema exists: the schema is the check and the inferred type is the result; a cast next to it undoes the point.
- Wrapping every handler in a catch-all function because a tutorial said so: that is Express 4 advice.

**Optional reading:** Security Best Practices (denial of service, prototype pollution, malicious modules); Don't Block the Event Loop (it has a section on regular expressions) (nodejs.org/learn).
