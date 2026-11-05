# Session 6 (week 13) — REST Design, Validation, and Errors

**Pinned idea:** Every field from a client is hostile until you check it.

**Objective:** design an API another developer could use without asking questions, and validate input and handle errors consistently.

**Concepts**
- REST is an architectural style, not a rulebook. What matters: resources are nouns, HTTP methods are the verbs, status codes carry meaning.
- URL design: `/books/:id/reviews`, not `/getBookReviews`; plural nouns; nesting no deeper than two levels.
- Validation is a perimeter, not a courtesy. Zod: declarative schemas.
- Centralized error handling: one `AppError` class, one error middleware, one consistent error shape across all endpoints.
- Express error middleware has four parameters `(err, req, res, next)` — the signature *is* the registration; with three it is ordinary middleware.
- Operational errors (bad input) vs programmer errors (bugs): handle the first, log the second loudly.
- Documentation: a README with an endpoint table — an undocumented API is a private API.

**Live build:** replace four scattered `if (!title) return res.status(400)` checks with one Zod schema; write `AppError` and the error middleware; `throw` inside an `async` handler (in Express 4 it never reaches the error middleware — fix with a wrapper; Express 5 forwards rejected promises automatically); hide stack traces from clients outside development.

**Classwork:** replace one manual `if` check in one of your routes with a one-field Zod schema; the same bad input should now return 400 through the schema.

**Homework:** Zod validation on `POST` returning 400 with field-level messages; the central error handler; 404 for missing records; the endpoint table in your README.
**Acceptance:** bad input returns 400 with useful messages; a missing ID returns 404; no stack traces reach the client; README table present.

**Common mistakes**
- Validating in three places — pick the boundary and validate there.
- 500 for user error, 200 for failures.
- Error middleware with three parameters, so it never fires.
- Inconsistent error shapes between endpoints.
