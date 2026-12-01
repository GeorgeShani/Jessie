---
theme: ../../theme
title: "Session 6 · REST Design, Validation, Errors, and API Safety"
layout: jessie
mascot: none
clicks: 1
---

<Cover :n="6" title="REST Design, Validation, Errors, and API Safety" when="Thu 3 Dec · 20:00" pinned="Every field from a client is hostile until you check it." />

---
layout: jessie
mascot: "waving|thinking|coding|startled|thinking|happy|coding"
say: "Welcome back!|REST, honestly.|Validation with Zod, and regex.|Errors, in one place.|CORS: the browser's rule.|Rate limiting.|And your contract!"
clicks: 6
transition: jump
---

<div class="s-head"><div class="j-kicker">Today · the heaviest session</div><h1 class="j-title">What we'll do</h1></div>
<div class="s-agenda">
  <div v-click class="row"><div class="num">1</div><div class="txt">REST design<small>nouns, verbs, status codes, URLs</small></div></div>
  <div v-click class="row"><div class="num">2</div><div class="txt">Validation<small>Zod, the schema as the type, regex, ReDoS</small></div></div>
  <div v-click class="row"><div class="num">3</div><div class="txt">Errors<small>one class, one middleware, one shape</small></div></div>
  <div v-click class="row"><div class="num">4</div><div class="txt">CORS<small>the browser's rule, and the preflight</small></div></div>
  <div v-click class="row"><div class="num">5</div><div class="txt">Rate limiting<small>429, and its three limits</small></div></div>
  <div v-click class="row"><div class="num">6</div><div class="txt">Documentation<small>a README with an endpoint table</small></div></div>
</div>

---
layout: jessie
mascot: "thinking|thinking|laughing"
say: "Is REST a rulebook?|Nope!|It is a style."
clicks: 2
---

<div class="s-question">
  <h1 class="j-title">Is <span class="j-hl">REST</span> a rulebook?</h1>
  <div v-click class="answer j-glitch">Nope.</div>
  <div v-click class="why">A style. Almost nothing that calls itself REST is fully RESTful. Three things matter in practice.</div>
</div>

---
layout: jessie
mascot: none
clicks: 3
---

<div class="s-head"><div class="j-kicker">01 · REST</div><h1 class="j-title">Three things that <span class="j-hl">actually matter</span></h1></div>

<div class="pts">

<v-clicks>

- **Resources are nouns.** A book, a user, a review. The URL names the thing: `/books/7`.
- **HTTP methods are the verbs.** `GET` reads, `POST` creates, `PATCH` changes, `DELETE` removes. The URL never contains the verb.
- **Status codes carry meaning.** `201` created, `404` not found, `400` your input was wrong. The client reads the number before the body.

</v-clicks>

</div>

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">01 · REST</div><h1 class="j-title">URL design: <span class="j-hl">nouns</span>, plural, shallow</h1></div>

<div class="tbl">

| Bad | Good | Why |
|---|---|---|
| `GET /getBooks` | `GET /books` | the method already says "get" |
| `POST /createBook` | `POST /books` | same |
| `GET /book/7` | `GET /books/7` | plural collection, then an id |
| `GET /getBookReviews?id=7` | `GET /books/7/reviews` | nest the relation |
| `/authors/1/books/7/reviews/3/likes` | `/reviews/3/likes` | nest at most **two** levels |
| `DELETE /books/7/delete` | `DELETE /books/7` | verb in the URL again |

</div>

<div v-click class="rule">A client developer should guess your URLs without opening the docs.</div>

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">01 · REST</div><h1 class="j-title">Methods: <span class="j-hl">safe</span> and <span class="j-hl">idempotent</span></h1></div>

<div class="tbl">

| Method | Does | Safe (no change) | Idempotent (twice = once) | Success status |
|---|---|---|---|---|
| `GET` | read | yes | yes | `200` |
| `POST` | create | no | **no** | `201` |
| `PUT` | replace everything | no | yes | `200` |
| `PATCH` | change some fields | no | usually | `200` |
| `DELETE` | remove | no | yes | `204` (no body) |

</div>

<div v-click class="rule">Idempotent matters when the network retries: a repeated <code>POST</code> creates a second book, a repeated <code>DELETE</code> leaves the same result.</div>

---
layout: jessie
mascot: none
clicks: 0
---

<div class="s-head"><div class="j-kicker">01 · REST</div><h1 class="j-title">Lists: never return <span class="j-hl">a million rows</span></h1></div>

```ts
// GET /books?limit=20&offset=40   -> 20 books, starting after the first 40
const limit = Number(req.query.limit ?? 20);
const offset = Number(req.query.offset ?? 0);
```

<div class="pts">

- `?limit=` and `?offset=` let the client ask for a page. Without them, one request can load your whole table.
- Validate them too: `?limit=abc` is `NaN`, and `?limit=-5` makes no sense. Answer `400`.
- Cap the maximum (for example 100), even when the client asks for more.

</div>

---
layout: jessie
mascot: "thinking|startled|happy"
say: "Validation is a perimeter.|Not a courtesy.|Check at the boundary, once."
clicks: 2
---

<div class="s-head"><div class="j-kicker">02 · Validation</div><h1 class="j-title">A perimeter, <span class="j-hl">not a courtesy</span></h1></div>

<div class="pts">

- Everything from outside is **untrusted**: the body, the query string, the headers, the URL parameters.
- Validate at **one boundary**, once. Inside it, the data is trusted and typed.
- Validating in three places means three places to forget.

</div>

<div v-click class="rule bad">A field you did not check is a field the client controls.</div>

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">02 · Validation</div><h1 class="j-title">Scattered checks, <span class="j-hl">one schema</span></h1></div>

<div class="cols">
<div class="pn bad">

#### Four ifs

```ts
const bad = (msg: string) => res.status(400).json({ error: msg });

if (!req.body?.title) return bad("title is required");
if (typeof req.body.title !== "string") return bad("title must be text");
if (req.body.title.length > 100) return bad("title is too long");
if (!req.body?.author) return bad("author is required");
```

</div>
<div class="pn good">

#### One schema

```ts
const NewBook = z.object({
  title: z.string().min(1).max(100),
  author: z.string().min(1),
});
```

</div>
</div>

<div v-click class="rule">Declarative: you describe the shape, Zod does the checking and writes the messages.</div>

---
layout: jessie
mascot: none
clicks: 3
---

<div class="s-head"><div class="j-kicker">02 · Validation</div><h1 class="j-title">The schema <span class="j-hl">is the type</span></h1></div>

<div class="tight">

```ts {1-8|10|12-15}
import { z } from "zod";

export const NewBook = z.object({
  title: z.string().min(1, "title is required").max(100, "title is too long"),
  author: z.string().min(1, "author is required"),
  slug: z.string()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "use lowercase letters, digits and hyphens"),
});

export type NewBook = z.infer<typeof NewBook>;   // { title, author, slug }: strings

// in the controller:
const parsed = NewBook.safeParse(req.body);      // req.body was `any`
if (!parsed.success) { /* 400 */ }
const book = await service.create(parsed.data);  // parsed.data: NewBook
```

</div>

<div v-click class="rule">One definition that checks at <b>runtime</b> and types at <b>compile time</b>. <code>req.body</code> becomes a trusted <code>NewBook</code> only after <code>safeParse</code> succeeds.</div>

---
layout: jessie
mascot: none
clicks: 2
---

<div class="s-head"><div class="j-kicker">02 · Validation</div><h1 class="j-title">Field-level <span class="j-hl">messages</span></h1></div>

```ts
if (!parsed.success) {
  throw new AppError(400, "invalid book",
    z.flattenError(parsed.error).fieldErrors);
}
```

<div v-click>

```json
{
  "error": "invalid book",
  "details": {
    "title": ["title is required"],
    "author": ["Invalid input: expected string, received undefined"],
    "slug": ["use lowercase letters, digits and hyphens"]
  }
}
```

</div>

<div v-click class="note">One message per field: the frontend can show each next to its input. Custom messages are the second argument of a rule.</div>

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">02 · Regular expressions</div><h1 class="j-title">Five ideas cover <span class="j-hl">most API needs</span></h1></div>

<div class="tbl">

| Idea | Example | Matches |
|---|---|---|
| literal characters | `abc` | exactly `abc` |
| character class | `[a-z0-9]` | one lowercase letter or digit |
| quantifier | `+` one or more, `*` zero or more, `{2,5}` two to five | `[a-z]+` is `dune` |
| group | `(...)` | `(-[a-z0-9]+)*` is `-messiah-two` |
| anchors | `^` start, `$` end | the **whole** string |

</div>

<div v-click class="rule">The slug rule: <code>^[a-z0-9]+(?:-[a-z0-9]+)*$</code>. Letters and digits, optionally joined by single hyphens.</div>

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">02 · Regular expressions</div><h1 class="j-title">Always <span class="j-hl">anchor</span></h1></div>

<div class="cols">
<div class="pn bad">

#### No anchors

```ts
/[a-z]+/.test("abc123")   // true
```

Matches **a piece** of the input. "Letters only" accepts `abc123`.

</div>
<div class="pn good">

#### Anchored

```ts
/^[a-z]+$/.test("abc123") // false
```

`^` and `$` force the **whole** string to match.

</div>
</div>

<div v-click class="pts sm">

- Print a `console.table` of valid and invalid values. Delete the anchors and watch a row that should fail pass.
- Use a regex for a field with a **fixed shape**: a slug, a postcode, a phone like `+995 5XX XXX XXX`.
- For things with real standards, use the built-in: `z.email()`. Never write your own email regex.

</div>

---
layout: jessie
mascot: "thinking|startled|startled|happy"
say: "Regexes can freeze a server.|Nested repetition explodes.|28 characters: over a second.|Keep patterns simple."
clicks: 3
transition: jump
---

<div class="s-head"><div class="j-kicker">02 · Regular expressions</div><h1 class="j-title">ReDoS: a regex that <span class="j-hl">freezes the server</span></h1></div>

```js
/^(a+)+$/.test("a".repeat(28) + "!");   // 28 characters
```

<div v-click class="tbl">

| Characters | Time (this machine) |
|---|---|
| 22 | 198 ms |
| 26 | 390 ms |
| 28 | **1644 ms** |
| the anchored slug pattern, 28 characters | 0 ms |

</div>

<div v-click class="rule bad">Nested repetition, like <code>(a+)+</code>, takes exponential time on a nasty input. The regex runs on the <b>one thread</b> from session 2: one request can freeze every user.</div>

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">02 · Regular expressions</div><h1 class="j-title">Rules for <span class="j-hl">safe</span> patterns</h1></div>

<div class="pts">

- Keep patterns **simple** and **anchored**. No repetition inside repetition.
- **Never** pass a user-supplied string to `new RegExp(...)`. The client would choose the pattern.
- Limit the input length first: `.max(100)` in the schema runs before the regex gets a long string.
- Prefer a built-in (`z.email()`, `z.uuid()`) over a clever pattern.

</div>

<div v-click class="rule">Session 2's blocked loop, caused by a regex. Same cure: do not give the loop to the client.</div>

---
layout: jessie
mascot: "thinking|coding|happy"
say: "One class, one middleware, one shape.|Every endpoint answers errors the same way.|Client developers remember you for it."
clicks: 2
---

<div class="s-head"><div class="j-kicker">03 · Errors</div><h1 class="j-title">One class: <span class="j-hl">AppError</span></h1></div>

```ts
export class AppError extends Error {
  status: number;
  details?: unknown;

  constructor(status: number, message: string, details?: unknown) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

throw new AppError(404, "book not found");
```

<div v-click class="note">Fields are written out, not <code>constructor(public status: number)</code>: that shortcut is code, not just a type, and Node's own type stripping cannot run it.</div>

---
layout: jessie
mascot: none
clicks: 3
---

<div class="s-head"><div class="j-kicker">03 · Errors</div><h1 class="j-title">One middleware, <span class="j-hl">one shape</span></h1></div>

```ts {1-7|8-10|all}
function errorHandler(
  err: unknown, _req: Request, res: Response, _next: NextFunction,
) {
  if (err instanceof AppError) {
    res.status(err.status).json({ error: err.message, details: err.details });
    return;
  }
  console.error(err);              // the full error stays on the server
  res.status(500).json({ error: "Something went wrong" });
}
```

<div v-click class="rule">Every endpoint now answers errors the same way: <code>{ error, details? }</code>. Client developers remember you for consistency, in one direction or the other.</div>

---
layout: jessie
mascot: "thinking|startled|laughing"
say: "Four parameters.|The signature is the registration.|Three parameters: Express ignores it."
clicks: 2
transition: jump
---

<div class="s-head"><div class="j-kicker">03 · Errors</div><h1 class="j-title">The signature <span class="j-hl">is</span> the registration</h1></div>

<div class="cols">
<div class="pn good">

#### 4 parameters: error middleware

```ts
(err, req, res, next) => { ... }
```

Express calls it when something throws or calls `next(err)`.

</div>
<div class="pn bad">

#### 3 parameters: ordinary middleware

```ts
(err, req, res) => { ... }
```

Express treats it as normal middleware and **ignores the error**. The client gets Express's own HTML error page.

</div>
</div>

<div v-click class="rule bad"><code>tsc</code> does not flag the three-parameter version. Register the error handler as the <b>last</b> <code>app.use</code>.</div>

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">03 · Errors</div><h1 class="j-title">Express 5: <span class="j-hl">async throws</span> just work</h1></div>

<div class="cols">
<div class="pn bad">

#### Express 4 tutorials

```ts
app.get("/api/books/:id", asyncHandler(async (req, res) => {
  // wrapper needed
}));
```

</div>
<div class="pn good">

#### Express 5

```ts
app.get("/api/books/:id", async (req, res) => {
  const book = await books.get(id);
  if (!book) throw new AppError(404, "book not found");
  res.json(book);
});
```

</div>
</div>

<div v-click class="rule">An error thrown or a promise rejected inside an <code>async</code> handler reaches the error middleware by itself. Do not copy the wrapper from an old tutorial.</div>

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">03 · Errors</div><h1 class="j-title">Operational <span class="j-hl">vs</span> programmer errors</h1></div>

<div class="tbl">

| | Operational | Programmer |
|---|---|---|
| What | bad input, a missing record, a duplicate email | a bug: `undefined.title`, a typo |
| Who is at fault | the client or the data | you |
| Status | `400`, `404`, `409` | `500` |
| What the client sees | a useful message | `Something went wrong` |
| What you do | handle it, tell the client | **log it loudly**, fix the bug |

</div>

<div v-click class="rule bad">A stack trace never reaches the client. It leaks file paths and versions. The full error goes to the server log, always, in every environment.</div>

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">03 · Errors</div><h1 class="j-title">Status codes: <span class="j-hl">use them precisely</span></h1></div>

<div class="tbl">

| Situation | Code |
|---|---|
| body fails the schema | `400` |
| no such record | `404` |
| duplicate (unique violation) | `409` |
| bug in your code | `500` |
| client sent too many requests | `429` |

</div>

<div v-click class="rule bad">Never <code>200</code> with an error in the body, and never <code>500</code> for the client's mistake. The status is the first thing every client reads.</div>

---
layout: jessie
mascot: "thinking|startled|startled|happy"
say: "CORS is the browser's rule.|The request reaches your server.|The browser refuses to hand over the answer.|One header allows it."
clicks: 3
transition: jump
---

<div class="s-head"><div class="j-kicker">04 · CORS</div><h1 class="j-title">The browser's rule, <span class="j-hl">not yours</span></h1></div>

<CorsFlow />

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">04 · CORS</div><h1 class="j-title">Simple requests <span class="j-hl">and preflights</span></h1></div>

<div class="cols">
<div class="pn">

#### Simple

A plain `GET`, no special headers. Sent straight away. The browser checks `Access-Control-Allow-Origin` on the **response**.

</div>
<div class="pn">

#### Preflighted

A JSON `Content-Type`, or an `Authorization` header (session 8). The browser first sends an `OPTIONS` request asking *"may I?"*, then the real one.

</div>
</div>

<div v-click>

```text
OPTIONS /books
Origin: http://localhost:5500
Access-Control-Request-Method: POST
Access-Control-Request-Headers: content-type

204 No Content
Access-Control-Allow-Origin: http://localhost:5500
Access-Control-Allow-Headers: content-type
```

</div>

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">04 · CORS</div><h1 class="j-title">The <span class="j-hl">cors</span> package</h1></div>

```ts
import cors from "cors";

// the ONE origin your frontend runs on
app.use(cors({ origin: "http://localhost:5500" }));
```

<div class="pts">

- It answers the preflight for you. You give it the allowed origin.
- The server always replies with that one origin; the **browser** does the comparing.
- Do not use `origin: "*"` on an API with logins.

</div>

<div v-click class="rule bad">CORS is not security for your API. <b>Thunder Client, curl and other servers ignore it.</b> It only tells browsers which pages may read the answers. That is why only a browser can show you this error.</div>

---
layout: jessie
mascot: none
clicks: 2
---

<div class="s-head"><div class="j-kicker">05 · Rate limiting</div><h1 class="j-title">A limit per client, <span class="j-hl">per window</span></h1></div>

```ts
import { rateLimit } from "express-rate-limit";

app.use(rateLimit({ windowMs: 60_000, limit: 100 }));  // 100 per minute
```

<div v-click class="j-term">
<div class="j-term-bar"><i /><i /><i /><span>the 4th request, with limit: 3</span></div>
<pre class="j-term-body" style="margin:0;font-size:17px;line-height:1.4;padding:6px 14px">HTTP/1.1 429 Too Many Requests
RateLimit-Policy: 3;w=60
RateLimit: limit=3, remaining=0, reset=60
Retry-After: 60</pre>
</div>

<div v-click class="pts sm">

- It stops accidental loops, scrapers and password guessing from taking the service down.
- Register it **before** the routes. A limit of 3 is for the demo: set it back, or you lock yourself out.

</div>

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">05 · Rate limiting</div><h1 class="j-title">Three limits to <span class="j-hl">know</span></h1></div>

<div class="tbl">

| Limit | Meaning |
|---|---|
| **Counters live in memory** | they reset when the server restarts, and are not shared between copies of it |
| **Client = IP address** | many students behind one network share one limit |
| **Behind a proxy** | every request looks like it comes from the proxy until the app is told to trust it (Part VIII, hosting) |

</div>

<div v-click class="rule">A good start, not a security system. Session 8 adds a stricter limit on login only.</div>

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">06 · Documentation</div><h1 class="j-title">An undocumented API is a <span class="j-hl">private</span> API</h1></div>

<div class="tbl">

| Method | Path | Body | Success | Errors |
|---|---|---|---|---|
| `GET` | `/books` | - | `200` list | `400` bad `limit` |
| `GET` | `/books/:id` | - | `200` book | `400` bad id, `404` |
| `POST` | `/books` | `{ title, author, slug }` | `201` book | `400` with field messages |

</div>

<div v-click class="pts">

- A README table: method, path, body, success status, errors.
- Plus how to run it: install, `.env.example`, `npm run dev`.

</div>

---
layout: jessie
mascot: "coding|coding|coding|coding|coding|coding|coding|happy"
say: "Your homework!|Zod validation with field messages.|A regex rule.|The error handler, no stack traces.|404 and a rate limiter.|CORS for your frontend's origin.|The README table.|That is what done looks like."
clicks: 7
---

<div class="s-head"><div class="j-kicker">Homework</div><h1 class="j-title">Your project, <span class="j-hl">with a contract</span></h1></div>

<Checklist
  :items="[
    'Zod on POST: 400 with field messages, one regex rule',
    'Central error handler: no stack traces in responses',
    '404 for missing records',
    'express-rate-limit on the whole API (before the routes)',
    'CORS for the origin your frontend runs from',
    'README endpoint table',
    'npm run typecheck passes. Push it',
  ]"
  title="acceptance"
  terminal="POST /books {bad}   -> 400 + field messages
GET  /books/999     -> 404
4th request (limit 3) -> 429
Access-Control-Allow-Origin: present
$ npm run typecheck   (clean)"
/>

---
layout: jessie
mascot: "thinking|laughing|laughing|laughing|laughing|laughing|celebrating"
say: "Think you know?|Myth one…|Myth two…|Myth three…|Myth four…|Myth five…|Six myths, busted!"
clicks: 6
transition: jump
---

<div class="s-head"><div class="j-kicker">Watch out</div><h1 class="j-title">Six myths, busted</h1></div>

<FlipCards
  :cards="[
    { myth: '“CORS protects my API.”', truth: 'It only tells browsers which pages may read answers. curl ignores it.' },
    { myth: '“A regex without anchors is fine.”', truth: 'abc123 passes a letters-only check. Anchor with ^ and $.' },
    { myth: '“I will write my own email regex.”', truth: 'Use z.email(). Clever patterns are wrong and can hang.' },
    { myth: '“200 with an error inside is fine.”', truth: 'Use 400, 404, 500. The status is the first thing read.' },
    { myth: '“Send the stack trace, it helps.”', truth: 'It helps attackers. Log it, send a generic message.' },
    { myth: '“req.body as NewBook is typed.”', truth: 'A cast promises. A schema checks. Parse, then use the result.' },
  ]"
/>

---
layout: jessie
mascot: none
clicks: 1
---

<Finale>
  <div class="s-finale">
    <div>
      <div class="j-kicker">Checkpoint</div>
      <h1 class="j-title">You made it! <span class="j-hl">Session 6</span> ✓</h1>
      <ul>
        <li>Push your project and post it in <b>#homework</b> as <code>S6</code></li>
        <li>Stuck? Tag me: <code>@Jessie</code></li>
        <li class="j-green">Next: PostgreSQL (install it before Tuesday)</li>
      </ul>
    </div>
    <Mascot pose="celebrating" :size="440" />
  </div>
</Finale>
