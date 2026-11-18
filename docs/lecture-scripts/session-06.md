# Session 6 script: REST Design, Validation, Errors, and API Safety

**Thursday 3 December, 20:00 · up to 90 minutes · the deck: `presentations/sessions/06-rest-design-validation-and-errors`**

**Pinned sentence:** *Every field from a client is hostile until you check it.*

> **The heaviest session of the series.** There is a lot here. This script alternates: a few slides, then you type. That keeps you moving and keeps them awake. If you are behind, drop the Documentation slide and the regex rules slide first.

---

## How to read this script

| You see | It means |
|---|---|
| *Text in italics* | **Say this out loud**, word for word. Everything else is an instruction to you. |
| **SLIDE 5** | Go to that slide (number in the bottom right). |
| **CLICK** | Press the right arrow once. A code slide may also step through highlighted lines with each click. |
| **VS CODE** | Switch to VS Code and do the thing described. |
| **TYPE** | Type this code. Do not paste it. |
| **RUN** | Run this command in the terminal. |
| **YOU SEE** | What should appear. |
| **ASK** | Ask the room, then count to five in your head. |

**Rules for nerves.** Short sentences, one breath each. You may read everything.

---

## Before the session (15 minutes before)

- [ ] Deck: `cd presentations`, `node scripts/run.mjs dev 6`, press **F**.
- [ ] VS Code: your session 5 project open. `npm run dev` working. Thunder Client open. Large font.
- [ ] A finished copy: `docs/demo/s06`.
- [ ] For CORS: the **Live Server** extension installed in VS Code, and a folder **outside** the API folder for the demo page.
- [ ] A browser with developer tools ready (F12, Network tab).

## The map of the 90 minutes

| Minutes | What | Slides | VS Code |
|---|---|---|---|
| 0 to 10 | Review of session 5 | 1, 2 | student repos |
| 10 to 20 | REST, and why validate | 3 to 8 | none |
| 20 to 30 | Zod, the schema as the type | 9 to 11 | V1 |
| 30 to 45 | Regex and ReDoS. **Pause at 45** | 12 to 15 | V2, V3 |
| 45 to 56 | Errors in one place | 16 to 21 | V4, V5, V6 |
| 56 to 61 | CORS, from the browser side | 22 to 24 | V7 |
| 61 to 65 | Rate limiting | 25, 26 | V8 |
| 65 to 85 | **Classwork** (you stay quiet) | 28 | none |
| 85 to 90 | Wrap-up | 27 to 30 | `git tag` |

If you fall behind: say CORS and rate limiting instead of showing them. **Never cut** the schema, the anchors, or the error handler.

---

# 0 to 10 minutes · Review

## SLIDE 1 · Cover

*Welcome back. This is session six: REST design, validation, errors, and API safety.*

*The pinned sentence: every field from a client is hostile until you check it.*

## SLIDE 2 · What we'll do

**CLICK** six times.

**CLICK** *One: REST design. Nouns, verbs, status codes, URLs.*

**CLICK** *Two: validation. Zod, the schema as the type, regex, and a regex that can freeze a server.*

**CLICK** *Three: errors. One class, one middleware, one shape.*

**CLICK** *Four: CORS. The browser's rule, and the preflight.*

**CLICK** *Five: rate limiting. The four twenty-nine response, and its three limits.*

**CLICK** *Six: documentation. A README with an endpoint table.*

*A quick review of session five. I look for: a subject that is too large, we negotiate it down. Express dot json registered after the routes. Listen inside app dot ts. And data kept in a global variable instead of the store.*

**VS CODE** Open one student repo. Check these four things quickly.

---

# 10 to 20 minutes · REST, and why validate

## SLIDE 3 · "Is REST a rulebook?"

*A question. Is REST a rulebook?*

**ASK** Wait.

**CLICK** *Nope.*

**CLICK** *It is a style. Almost nothing that calls itself REST is fully RESTful. Three things matter in practice.*

## SLIDE 4 · Three things that actually matter

**CLICK** *One: resources are nouns. A book. A user. A review. The URL names the thing: slash books slash seven.*

**CLICK** *Two: HTTP methods are the verbs. Get reads. Post creates. Patch changes. Delete removes. The URL never contains the verb.*

**CLICK** *Three: status codes carry meaning. Two oh one, created. Four oh four, not found. Four hundred, your input was wrong. The client reads the number before the body.*

## SLIDE 5 · URL design: nouns, plural, shallow

*Here are bad and good URLs.*

*Get slash get books: the method already says get. Use get slash books.*

*Post slash create book: same. Use post slash books.*

*Slash book slash seven: use plural. Slash books slash seven.*

*Get book reviews with a query: nest the relation. Slash books slash seven slash reviews.*

*A long chain of authors, books, reviews, likes: nest at most two levels. Slash reviews slash three slash likes.*

*And delete slash books slash seven slash delete: the verb is in the URL again.*

**CLICK** *A client developer should guess your URLs without opening the docs.*

## SLIDE 6 · Methods: safe and idempotent

*Two words. Safe: it changes nothing. Idempotent: doing it twice is the same as doing it once.*

*Get is both. Post is neither: a repeated post creates a second book. Put and delete are idempotent. Patch is usually.*

*Success statuses: two hundred, two oh one for post, two oh four with no body for delete.*

**CLICK** *This matters when the network retries. A repeated post creates a second book. A repeated delete leaves the same result.*

## SLIDE 7 · Lists: never return a million rows

*One more REST point. Lists.*

*Limit and offset let the client ask for a page. Without them, one request can load your whole table.*

*Validate them too. Limit equals abc is NaN. Limit equals minus five makes no sense. Answer four hundred.*

*And cap the maximum, for example a hundred, even when the client asks for more.*

## SLIDE 8 · A perimeter, not a courtesy

*Now validation.*

*Everything from outside is untrusted. The body, the query string, the headers, the URL parameters.*

*Validate at one boundary, once. Inside it, the data is trusted and typed. Validating in three places means three places to forget.*

**CLICK** *A field you did not check is a field the client controls.*

---

# 20 to 30 minutes · Zod, the schema as the type

## SLIDE 9 · Scattered checks, one schema

*Here are the scattered checks. Four ifs. Is there a title? Is it a string? Is it too long? Is there an author?*

*And on the right, one schema. A title of at least one character and at most a hundred. An author of at least one.*

**CLICK** *Declarative. You describe the shape. Zod does the checking and writes the messages.*

**VS CODE** In `POST /books`, first show the problem.

**TYPE**

```ts
app.post("/books", async (req, res) => {
  if (!req.body?.title) { res.status(400).json({ error: "title is required" }); return; }
  if (typeof req.body.title !== "string") { res.status(400).json({ error: "title must be text" }); return; }
  if (req.body.title.length > 100) { res.status(400).json({ error: "title is too long" }); return; }
  if (!req.body?.author) { res.status(400).json({ error: "author is required" }); return; }
  // ...
});
```

*Look how long this is, for two fields. And it checks nothing about the type of the author. Now the real way.*

**RUN**

```
npm install zod cors express-rate-limit
npm install -D @types/cors
```

*Zod and the rate limiter ship their own types. Cors does not, so it needs the types package.*

## SLIDE 10 · The schema is the type

**VS CODE** Create `src/schema.ts`.

**TYPE**

```ts
import { z } from "zod";

export const NewBook = z.object({
  title: z.string().min(1, "title is required").max(100, "title is too long"),
  author: z.string().min(1, "author is required"),
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "use lowercase letters, digits and hyphens"),
});

export type NewBook = z.infer<typeof NewBook>;
```

**CLICK** *One definition. It checks at runtime, and gives a type at compile time.*

**CLICK** *In the route, req dot body was any. It becomes a trusted NewBook only after safe parse succeeds.*

**VS CODE** In `src/store.ts`, add `slug: string;` to `Book` and replace `NewBook` with:

**TYPE**

```ts
export type NewBook = Omit<Book, "id">;
```

**RUN**

```
npm run typecheck
```

**YOU SEE** an error in `try-store.ts`: `create` now needs a slug.

*That is the compiler doing its job. I fix it.*

**VS CODE** Add `slug: "dune"` to the call in `src/try-store.ts`.

## SLIDE 11 · Field-level messages

**CLICK** *If the check fails, I throw an app error four hundred, with the flattened field errors.*

**CLICK** *The client gets one message per field. Title, author, slug.*

**CLICK** *The frontend can show each next to its input. Custom messages are the second argument of a rule.*

---

# 30 to 45 minutes · Regex, and ReDoS

## SLIDE 12 · Five ideas cover most API needs

*Regular expressions. Five ideas.*

*Literal characters: abc matches exactly abc. A character class: a to z and zero to nine, one lowercase letter or digit. A quantifier: plus, one or more. Star, zero or more. A group, in parentheses. And anchors: caret for start, dollar for end. The whole string.*

**CLICK** *The slug rule: caret, letters and digits, optionally joined by single hyphens, dollar. Read it with me.*

## SLIDE 13 · Always anchor

*Always anchor.*

*Without anchors, a pattern matches a piece of the input. A rule that says letters only accepts abc one two three.*

*With caret and dollar, the whole string must match.*

**VS CODE** Create `src/slug-table.ts`.

**TYPE**

```ts
import { NewBook } from "./schema";

const values = ["dune", "dune-messiah", "dune2", "Bad Slug", "trailing-", "-leading", "double--dash", ""];

console.table(
  values.map((value) => ({
    value,
    valid: NewBook.shape.slug.safeParse(value).success,
  })),
);
```

**RUN**

```
npx tsx src/slug-table.ts
```

**YOU SEE** the first three `true`, the rest `false`.

*Now I delete the caret and the dollar from the pattern.*

**DO:** Edit the regex in `schema.ts`, removing `^` and `$`. Run the table again.

**YOU SEE** `Bad Slug` now passes.

*Bad Slug passes. A pattern without anchors matches a piece of the input. Put them back.*

**DO:** Restore the anchors.

**CLICK** *Print a table of valid and invalid values. Use a regex for a field with a fixed shape: a slug, a postcode, a phone number. For things with real standards, use the built-in. Never write your own email regex.*

*In session nine, this table becomes a real test.*

**PAUSE at 45 minutes.** *Let us take two minutes. Questions in the text channel.*

## SLIDE 14 · ReDoS: a regex that freezes the server

*Now a regex that freezes a server.*

*Look at this pattern: caret, open paren, a plus, close paren, plus, dollar.*

**VS CODE** Create `redos.js`.

**TYPE**

```js
for (const n of [22, 24, 26, 28]) {
  const start = Date.now();
  /^(a+)+$/.test("a".repeat(n) + "!");
  console.log(n, `${Date.now() - start} ms`);
}

const start = Date.now();
/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test("a".repeat(28) + "!");
console.log("the anchored slug pattern:", `${Date.now() - start} ms`);
```

**RUN**

```
node redos.js
```

**YOU SEE** about 200 milliseconds at 22, about 400 at 26, over a second at 28. The slug pattern takes 0.

**CLICK** *The table on the slide shows the numbers from the checked machine. Twenty-two characters: one hundred ninety-eight milliseconds. Twenty-eight: sixteen hundred forty-four. The slug pattern: zero.*

**CLICK** *Nested repetition, like a plus inside a plus, takes exponential time on a nasty input. The regex runs on the one thread from session two: one request can freeze every user.*

*Your numbers will differ. The curve climbs.*

**DO:** Delete `redos.js`.

## SLIDE 15 · Rules for safe patterns

*Four rules for safe patterns.*

*Keep patterns simple and anchored. No repetition inside repetition.*

*Never pass a user-supplied string to new RegExp. The client would choose the pattern.*

*Limit the input length first. Max one hundred in the schema runs before the regex gets a long string.*

*Prefer a built-in over a clever pattern.*

**CLICK** *Session two's blocked loop, caused by a regex. Same cure: do not give the loop to the client.*

---

# 45 to 56 minutes · Errors in one place

## SLIDE 16 · One class: AppError

*Errors. One class.*

**VS CODE** Create `src/errors.ts`.

**TYPE**

```ts
import type { NextFunction, Request, Response } from "express";

export class AppError extends Error {
  status: number;
  details?: unknown;

  constructor(status: number, message: string, details?: unknown) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof AppError) {
    res.status(err.status).json({ error: err.message, details: err.details });
    return;
  }
  console.error(err); // the full error stays on the server
  res.status(500).json({ error: "Something went wrong" });
}
```

**CLICK** *The fields are written out, because erasable syntax only forbids the shortcut with public in the constructor.*

*An app error has a status, a message, and optional details. Throw app error four oh four, book not found.*

## SLIDE 17 · One middleware, one shape

**CLICK** *The error handler. If the error is an app error, answer with its status, its message, and its details.*

**CLICK** *Otherwise, it is a bug. Log the full error on the server, and answer five hundred with a generic message.*

*Every endpoint now answers errors the same way: error, and details if there are any. Client developers remember you for consistency, in one direction or the other.*

**VS CODE** Use it in `src/app.ts`.

**TYPE** (imports)

```ts
import { z } from "zod";
import { AppError, errorHandler } from "./errors";
import { NewBook } from "./schema";
```

**TYPE** (replace the body of `POST /books`)

```ts
    const parsed = NewBook.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(400, "invalid book", z.flattenError(parsed.error).fieldErrors);
    }
    const book = await store.create(parsed.data);
    res.status(201).json(book);
```

**TYPE** (in `GET /books/:id`, replace the two early returns)

```ts
    if (!Number.isInteger(id)) throw new AppError(400, "id must be a whole number");
    const book = await store.get(id);
    if (!book) throw new AppError(404, "book not found");
```

**TYPE** (the last line before `return app;`)

```ts
  app.use(errorHandler);
```

**DO:** In Thunder Client post `{ "title": "" }`.

**YOU SEE** `400` with `{ "error": "invalid book", "details": { "title": [...], "author": [...], "slug": [...] } }`.

## SLIDE 18 · The signature is the registration

*A trap. Four parameters.*

**CLICK** *With four parameters, Express knows it is an error middleware.*

**CLICK** *With three, Express treats it as an ordinary middleware, and ignores the error. The client gets Express's own HTML error page.*

*TypeScript does not flag the three-parameter version. Register the error handler as the last app dot use.*

**DO (scripted failure):** Delete `_next: NextFunction` from `errorHandler`, save, request `/books/abc`... (a route that throws). See Express's own HTML error page. Put the fourth parameter back.

## SLIDE 19 · Express 5: async throws just work

*In Express four tutorials, async handlers needed a wrapper. In Express five, they do not. An error thrown in an async handler reaches the error middleware by itself.*

**CLICK** *Do not copy the wrapper from an old tutorial.*

**VS CODE** Add a demo route before `app.use(errorHandler)`.

**TYPE**

```ts
  app.get("/boom", () => {
    throw new Error("a bug: this stack trace must stay on the server");
  });
```

**DO:** Request `/boom`.

**YOU SEE** `{"error":"Something went wrong"}` in the client. The full stack in the terminal.

## SLIDE 20 · Operational vs programmer errors

*Two kinds of errors.*

*Operational: bad input, a missing record, a duplicate. The client or the data is at fault. Status four hundred, four oh four, four oh nine. The client sees a useful message. You handle it.*

*Programmer: a bug. You are at fault. Status five hundred. The client sees: something went wrong. You log it loudly, and fix the bug.*

**CLICK** *A stack trace never reaches the client. It leaks file paths and versions. The full error goes to the server log, always.*

**DO (optional, to show the danger):** Temporarily change the last line of `errorHandler` to `res.status(500).json({ error: String(err instanceof Error ? err.stack : err) });`. Request `/boom`. Show the stack trace and file paths reaching the client. **Put the generic message back.**

## SLIDE 21 · Status codes: use them precisely

*Status codes, precisely.*

*Body fails the schema: four hundred. No such record: four oh four. Duplicate: four oh nine. A bug in your code: five hundred. Too many requests: four twenty-nine.*

**CLICK** *Never two hundred with an error in the body. Never five hundred for the client's mistake. The status is the first thing every client reads.*

**DO:** Remove the `/boom` route before moving on.

---

# 56 to 61 minutes · CORS

## SLIDE 22 · The browser's rule, not yours

*CORS. The browser's rule, not yours.*

*On the left, a page at localhost five five zero zero. In the middle, the browser, the referee. On the right, your API at three thousand.*

**CLICK** *The page fetches your API. The server receives it, runs the route, and answers two hundred with the data.*

**CLICK** *But the browser looks for access control allow origin. It is missing. The browser refuses to give the page the answer. That is a CORS error.*

**CLICK** *The server names an allowed origin. The browser compares it with the page's origin. The same. The page gets the answer.*

*The request reached the server. The browser refused to hand over the answer.*

**VS CODE** In a folder outside the API, create `cors-demo.html`.

**TYPE**

```html
<!doctype html>
<meta charset="utf-8" />
<title>CORS demo</title>
<button id="get">GET /books</button>
<button id="post">POST /books</button>
<pre id="out">press a button</pre>
<script>
  const api = "http://localhost:3000";
  const out = document.getElementById("out");

  async function call(path, options) {
    try {
      const res = await fetch(api + path, options);
      out.textContent = res.status + " " + (await res.text());
    } catch (err) {
      out.textContent = "blocked by the browser: " + err.message + " (open the console)";
    }
  }

  document.getElementById("get").onclick = () => call("/books");
  document.getElementById("post").onclick = () =>
    call("/books", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: "From the browser", author: "Nino", slug: "from-the-browser" }),
    });
</script>
```

**DO:** Right click the file, **Open with Live Server** (port 5500). The API must be running on 3000.

**DO:** Press **GET**. Open the browser console and the Network tab.

**YOU SEE** a CORS error in the console. In the Network tab, the request **did reach the server**.

*Look: the request reached the server. The browser refused to hand the answer to the page.*

## SLIDE 22 (still) · Add the cors package

**VS CODE** In `app.ts`, add the import and, right after the logger, the middleware.

**TYPE**

```ts
import cors from "cors";
```

```ts
  app.use(cors({ origin: "http://localhost:5500" }));
```

**DO:** Restart if needed. Press **GET** again: it works. Press **POST**.

**YOU SEE** in the Network tab an **OPTIONS** request first, the preflight.

## SLIDE 23 · Simple requests and preflights

**CLICK** *A simple request: a plain get with no special headers. Sent straight away. The browser checks the allow origin header on the response.*

*A preflighted request: a JSON content type, or an authorization header in session eight. The browser first sends an options request asking: may I? Then the real one.*

**CLICK** *This is the preflight. Options slash books, with the origin, and the method it wants. The server answers two oh four, with the allowed origin and headers.*

## SLIDE 24 · The cors package

*The cors package answers the preflight for you. You give it the allowed origin. The server always replies with that one origin. The browser does the comparing. Do not use a star on an API with logins.*

**CLICK** *Now what CORS is not. It is not security for your API. Thunder Client, curl, and other servers ignore it. It only tells browsers which pages may read the answers. That is why only a browser can show you this error.*

---

# 61 to 65 minutes · Rate limiting

## SLIDE 25 · A limit per client, per window

**VS CODE** In `app.ts`, add the import and, **before the routes**, after the cors line.

**TYPE**

```ts
import { rateLimit } from "express-rate-limit";
```

```ts
  app.use(rateLimit({ windowMs: 60_000, limit: 3, standardHeaders: "draft-7", legacyHeaders: false }));
```

*A hundred per minute is normal. For the demo I use three.*

**DO:** Send `GET /health` four times from Thunder Client.

**YOU SEE** the fourth is `429 Too Many Requests`, with `RateLimit-Policy: 3;w=60`, `RateLimit: limit=3, remaining=0, reset=60`, `Retry-After: 60`.

**CLICK** *This is the response of the fourth request with limit three.*

**CLICK** *It stops accidental loops, scrapers, and password guessing from taking the service down. Register it before the routes.*

**DO:** Change the limit back to `100`.

*A limit of three is for the demo. Leaving it there in development is how you lock yourself out. I say it before it happens.*

## SLIDE 26 · Three limits to know

*Three limits to know.*

*Counters live in memory. They reset when the server restarts, and are not shared between copies of it.*

*The client is an IP address. Many students behind one network share one limit.*

*Behind a proxy, every request looks like it comes from the proxy, until the app is told to trust it.*

**CLICK** *A good start, not a security system. Session eight adds a stricter limit on login only.*

---

# 65 to 85 minutes · Classwork

## SLIDE 28 · Classwork (the checklist on screen)

*Twenty minutes. Two exercises.*

*One: validation with a regex. Pick one field in your own project and write a Zod rule for it with a regex and a custom message. Done when the same bad input that used to pass now returns four hundred through the schema, and a value in the right shape still passes.*

*Two: rate limiting. Add express rate limit to your own app, lower the limit to three, confirm a four twenty-nine, and set it back to a sensible number. Done when the fourth request in a minute answers four twenty-nine with a retry after header.*

**DO:** Go quiet. Watch the text channel.

---

# 85 to 90 minutes · Wrap-up

## SLIDE 27 · An undocumented API is a private API

*One last thing before homework. Documentation.*

*Here is a table for your README. Method, path, body, success status, errors.*

**CLICK** *Plus how to run it: install, dot env dot example, npm run dev.*

## SLIDE 28 · Homework

*Your homework. About an hour. Seven items.*

**CLICK** *Zod on post: four hundred with field messages, one regex rule.*

**CLICK** *A central error handler. No stack traces in responses.*

**CLICK** *Four oh four for missing records.*

**CLICK** *Express rate limit on the whole API, before the routes.*

**CLICK** *CORS for the origin your frontend runs from.*

**CLICK** *A README endpoint table.*

**CLICK** *Npm run typecheck passes. Push it.*

**CLICK** *This is what done looks like.*

*Stretch, optional: limit and offset on your list endpoint.*

*And remember: university courses come first. The homework is extra. If you are short on time, message me and we will make it smaller.*

## SLIDE 29 · Six myths, busted (skip if short)

**CLICK** six times.

*CORS protects my API: it only tells browsers which pages may read answers. Curl ignores it. A regex without anchors is fine: abc one two three passes a letters-only check. I will write my own email regex: use z dot email. Two hundred with an error inside is fine: use four hundred, four oh four, five hundred. Send the stack trace, it helps: it helps attackers. Log it, send a generic message. Req dot body as NewBook is typed: a cast promises, a schema checks.*

*Say only the ones you remember.*

## SLIDE 30 · Checkpoint

*You made it. Session six is done.*

*Push your project and post it in the homework channel as S6.*

*Next: PostgreSQL and real persistence. Please install PostgreSQL before Tuesday. Thank you.*

---

# After the session

**RUN**

```
git tag session-06
git push --tags
```

- [ ] Post the recording and the homework spec.
- [ ] Post the PostgreSQL install pre-flight message (and the `pg` package) for session 7.

## If it goes wrong

| Problem | What to do |
|---|---|
| Live Server is not on port 5500 | Check the status bar. Change the `origin` in `cors` to match. |
| You are rate limited | You left the limit at 3. Restart the server after changing it back. |
| `z.flattenError` is not found | The Zod version is old. `npm install zod@latest`. |
| You blank | *"Let me read the next point from my notes."* |
