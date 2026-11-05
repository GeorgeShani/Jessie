# Session 4 (week 11) — HTTP From Scratch

**Pinned idea:** There is no `req.body`. Somebody has to build it.

From this session one project is built continuously to the end of the series.

**Objective:** build a working HTTP server with no framework, and say exactly what a framework will later do for you.

**Concepts**
- HTTP is text: request line, headers, a blank line, then the body.
- The status codes that matter: 200, 201, 204, 400, 404, 500 — what each tells a client.
- `http.createServer`: `req` and `res` are streams, not finished objects.
- No `req.body`: the body arrives in pieces and you assemble it.
- Manual routing (a `switch` on method and URL) becomes unmaintainable around four routes.
- The `fetch()` you send from the browser (CS534 AJAX lectures) produces exactly the request that arrives here.

**Live build:** a server in about eight lines, hit with `curl -v` and every header read out loud; three hand-written routes plus a 404; parsing a JSON POST body chunk by chunk, handling malformed JSON; sending a response twice to see `ERR_HTTP_HEADERS_SENT`.

**Classwork:** add a `DELETE` route returning 204 with no body; test with `curl -X DELETE`.

**Homework:** add one more route returning JSON with a correct status code. In the README, list the three most annoying things you had to write by hand — that list is next session's syllabus.
**Acceptance:** route works, correct `Content-Type`, correct status code, README list present.

**Common mistakes**
- Expecting `req.body` — the defining Node beginner moment.
- Forgetting `Content-Type: application/json`, so the client gets a string.
- Returning 200 with an error in the body — use a real error status.
- `JSON.parse` on a single chunk instead of the assembled body.
