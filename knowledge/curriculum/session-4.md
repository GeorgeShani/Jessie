# Session 4 — HTTP From Scratch

**Pinned idea:** There is no `req.body`. Somebody has to build it.

**Objective:** build a working HTTP server with no framework, read what a request really contains, and say exactly what a framework will later do for you.

**Concepts**
- HTTP is text: request line, headers, a blank line, then the body.
- The methods and status codes that matter: 200, 201, 204, 400, 401, 403, 404, 405, 409, 429, 500.
- Headers: `Content-Type` (what the body is), `Content-Length`, and, as a preview, `Authorization` (who is asking).
- `http.createServer`, and why `req` and `res` are streams (session 3 again): the body arrives in pieces, and a file can be piped into a response.
- The URL and its query string (`new URL(req.url, "http://localhost")`, `pathname`, `searchParams`).
- There is no `req.body`: the body arrives in pieces you assemble yourself.
- Manual routing, and where it stops being maintainable.
- The `fetch()` you write in CS534 becomes the request arriving here.

**Live build:** a server in eight lines, inspected in Thunder Client and with `curl -v` (every header read aloud); three routes by hand plus a 404 and a 405 for a known path with the wrong method, serving the data from your `store.js`; a `?limit=` query parameter (and what to do with `?limit=abc`); a JSON `POST` body read from the request stream, including malformed JSON answered with 400; sending a response twice and reading `ERR_HTTP_HEADERS_SENT`; `GET /export` streaming a file as the response with `pipeline(createReadStream(file), res)`; and the routing pulled out into a pure `matchRoute(method, path)` function whose results are printed with `console.table` (an unknown path and a wrong method included).

**Classwork:** add a `DELETE` route returning 204 with no body (test it in Thunder Client, or `curl -X DELETE`); add a `limit` query parameter to `GET /items`: `?limit=2` returns two, no parameter returns all, `?limit=abc` returns 400 instead of crashing.

**Homework — one more route:** add one more route to the server built in the session, returning JSON with a correct status code, add it to the `matchRoute` table and check that the printed table shows it. Then, in the README, list the three most annoying things you had to write by hand: that list is session 5's agenda. Install the TypeScript tools from the one-line message sent after this session, so session 5 starts on a working setup. (about 1 hour)
**Acceptance:** the route works, with the correct `Content-Type` and status code; the extended `matchRoute` table prints the new route correctly; the README list is present.

**Common mistakes**
- Expecting `req.body`: the defining Node beginner moment.
- Forgetting `Content-Type: application/json`: the client gets a string and blames the server.
- Returning 200 with an error in the body: the most common REST sin.
- `JSON.parse` on a single chunk instead of the assembled body.
- `Number("abc")` turning into `NaN` and flowing on as if it were a number: an unchecked input, and a preview of session 6.
- A route table that only covers the happy path: add the unknown path and the wrong method. In session 9 the table becomes a real test.

**Optional reading:** Anatomy of an HTTP Transaction; Fetching data with Node.js (nodejs.org/learn).
