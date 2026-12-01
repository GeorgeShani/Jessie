# Session 6 presentation script: REST Design, Validation, Errors, and API Safety

**Thursday 3 December, 20:00 · up to 90 minutes · the deck: `presentations/sessions/06-rest-design-validation-and-errors`**
**Pinned sentence:** *Every field from a client is hostile until you check it.*
> **The heaviest session of the series.** There is a lot here. This script alternates: a few slides, then you type. That keeps you moving and keeps them awake. If you are behind, drop every IF TIME block, then the Documentation slide and the regex rules slide.

**This is Part 1: the presentation.** You only explain. You show the slides, and where a slide has code, you explain what the code does. You type nothing. The live coding demonstrations come later, in Part 2: [session-06-coding.md](session-06-coding.md).

---

## How to read this script

| You see | It means |
|---|---|
| *Text in italics* | **Say this out loud**, word for word. Everything else is an instruction to you. |
| **SLIDE 5** | Go to that slide. The number is in the bottom right of the deck. |
| **ON THE SLIDE** | What is on the screen right now, copied exactly: the text, the tables, and the code. It is there so you can see what the students see. Do not read it out. |
| **CLICK** | Press the right arrow once. The lines under it are what appears. |
| **ASK** | Ask the room, then count to five in your head. |
| **IF A STUDENT ASKS** | A ready answer to a common question. Read it only if somebody asks. |

**Every code block in this script is a copy of a code block on a slide.** Nothing is shown here that is not on the screen, and nothing on the screen is missing here.

**Rules for nerves.** Speak slowly. Every italic paragraph is short on purpose: one paragraph is one breath. You may read. If you lose your place, say *"let me look at my notes for a second"* and look.

**Order of the day.** 1. Present slides 1 to 27. 2. Do the coding session (Part 2). 3. Finish with slides 28 to 30 (homework, checkpoint).

**Time.** The presentation has no fixed length. With the deep dives it takes roughly 45 to 60 minutes. Drop every **IF TIME** block when you are behind.

## Before the presentation

- [ ] Deck open: `cd presentations`, then `node scripts/run.mjs dev 6`, open the address it prints, press **F** for full screen.
- [ ] Discord: voice channel joined, screen share working, text channel open on a second screen.

## The slides in this part

| Slide | Topic |
|---|---|
| 1 | Cover |
| 2 | What we'll do |
| 3 | Is REST a rulebook? |
| 4 | Three things that actually matter |
| 5 | URL design: nouns, plural, shallow |
| 6 | Methods: safe and idempotent |
| 7 | Lists: never return a million rows |
| 8 | A perimeter, not a courtesy |
| 9 | Scattered checks, one schema |
| 10 | The schema is the type |
| 11 | Field-level messages |
| 12 | Five ideas cover most API needs |
| 13 | Always anchor |
| 14 | ReDoS: a regex that freezes the server |
| 15 | Rules for safe patterns |
| 16 | One class: AppError |
| 17 | One middleware, one shape |
| 18 | The signature is the registration |
| 19 | Express 5: async throws just work |
| 20 | Operational vs programmer errors |
| 21 | Status codes: use them precisely |
| 22 | The browser's rule, not yours |
| 23 | Simple requests and preflights |
| 24 | The cors package |
| 25 | A limit per client, per window |
| 26 | Three limits to know |
| 27 | An undocumented API is a private API |
| 28 | Your project, with a contract |
| 29 | Six myths, busted |
| 30 | You made it! Session 6 ✓ |

---

## SLIDE 1 · Cover

**ON THE SLIDE**

- Node.js · JavaScript on the server
- Session 6
- REST Design,
- Thu 3 Dec · 20:00
- CS534 · optional workshop

*Welcome to session six. This is the heaviest session of the series: how to design an API, how to defend it from bad input, how to report errors, and how to keep it safe. We go step by step.*

**CLICK**

Appears:

- REST Design, Validat
- Every field from a client is hostile until you check it.

*The sentence for today: every field from a client is hostile until you check it. I do not mean that clients are evil. I mean that you cannot know, so you must check.*

## SLIDE 2 · What we'll do

**ON THE SLIDE**

Jessie's speech bubble: “Welcome back!”

*Welcome back! Here is the plan for a long session.*

**CLICK**

Appears:

- 1
- REST design
- nouns, verbs, status codes, URLs

Jessie's speech bubble: “REST, honestly.”

*First REST: how to name things and use the web's vocabulary properly.*

**CLICK**

Appears:

- 2
- Validation
- Zod, the schema as the type, regex, ReDoS

Jessie's speech bubble: “Validation with Zod, and regex.”

*Then validation: letting a library check input, and how a pattern can accidentally freeze a server.*

**CLICK**

Appears:

- 3
- Errors
- one class, one middleware, one shape

Jessie's speech bubble: “Errors, in one place.”

*Then errors: one way to fail, so that clients can rely on it.*

**CLICK**

Appears:

- 4
- CORS
- the browser's rule, and the preflight

Jessie's speech bubble: “CORS: the browser's rule.”

*Then CORS, a browser rule that confuses everyone at first.*

**CLICK**

Appears:

- 5
- Rate limiting
- 429, and its three limits

Jessie's speech bubble: “Rate limiting.”

*Then rate limiting: protecting the server from being overwhelmed.*

**CLICK**

Appears:

- 6
- Documentation
- a README with an endpoint table

Jessie's speech bubble: “And your contract!”

*And finally documentation: your API's contract.*

## SLIDE 3 · Is REST a rulebook?

**ON THE SLIDE**

Jessie's speech bubble: “Is REST a rulebook?”

*A question. Is REST a rulebook that you must follow exactly?*

**ASK** *Type yes or no in the chat.* Wait.

**CLICK**

Appears:

- Nope.

Jessie's speech bubble: “Nope!”

*No.*

**CLICK**

Appears:

- A style. Almost nothing that calls itself REST is fully RESTful. Three things matter in practice.

Jessie's speech bubble: “It is a style.”

*REST is a style, not a law. Almost nothing that calls itself REST follows every rule. What matters is a handful of habits that make an API easy to guess and easy to use, and today I will give you three of them.*

## SLIDE 4 · Three things that actually matter

**ON THE SLIDE**

*(only the title)*

*The three habits.*

**CLICK**

Appears:

- Resources are nouns. A book, a user, a review. The URL names the thing: /books/7 .

*First, think in nouns. Your API exposes things, books or users or reviews, and each thing has an address. The address names the thing, never an action.*

**CLICK**

Appears:

- HTTP methods are the verbs. GET reads, POST creates, PATCH changes, DELETE removes. The URL never contains the verb.

*Second, the action is the HTTP method. Reading, creating, changing and removing are the four verbs, and they are not part of the address. That keeps addresses short and predictable.*

**CLICK**

Appears:

- Status codes carry meaning. 201 created, 404 not found, 400 your input was wrong. The client reads the number before the body.

*Third, the status code carries the meaning. A client reads the number first, so it must be precise.*

## SLIDE 5 · URL design: nouns, plural, shallow

**ON THE SLIDE**

| Bad | Good | Why |
|---|---|---|
| GET /getBooks | GET /books | the method already says "get" |
| POST /createBook | POST /books | same |
| GET /book/7 | GET /books/7 | plural collection, then an id |
| GET /getBookReviews?id=7 | GET /books/7/reviews | nest the relation |
| /authors/1/books/7/reviews/3/likes | /reviews/3/likes | nest at most two levels |
| DELETE /books/7/delete | DELETE /books/7 | verb in the URL again |

*Here is the same idea as examples. Look at the left column: addresses that put the verb inside the address. They work, but every API would invent different verbs. The right column shows the pattern: the noun in the plural, the method as the verb.*

*Two of the rows deserve a comment. When one thing belongs to another, as reviews belong to a book, nest it in the address. But stop at two levels: deeper nesting becomes unreadable, and you can address the inner thing directly instead.*

**CLICK**

Appears:

- A client developer should guess your URLs without opening the docs.

*A good test: could another developer guess your addresses without opening the documentation? If yes, the design is good.*

## SLIDE 6 · Methods: safe and idempotent

**ON THE SLIDE**

| Method | Does | Safe (no change) | Idempotent (twice = once) | Success status |
|---|---|---|---|---|
| GET | read | yes | yes | 200 |
| POST | create | no | no | 201 |
| PUT | replace everything | no | yes | 200 |
| PATCH | change some fields | no | usually | 200 |
| DELETE | remove | no | yes | 204 (no body) |

*Different methods have different promises, and the two properties on the slide are about retries. A safe method does not change anything: you can call it a thousand times. An idempotent one can change something, but calling it twice gives the same result as once. Reading is both. Deleting is idempotent: after the first delete the thing is gone, and the second changes nothing. Creating is neither: calling it twice creates two things.*

**CLICK**

Appears:

- Idempotent matters when the network retries: a repeated POST creates a second book, a repeated DELETE leaves the same result.

*This matters because networks fail and clients retry. If a create is retried after a timeout, the user might end up with two books. Knowing which methods are safe to retry is a real design tool.*

## SLIDE 7 · Lists: never return a million rows

**ON THE SLIDE**

```js
// GET /books?limit=20&offset=40   -> 20 books, starting after the first 40
const limit = Number(req.query.limit ?? 20);
const offset = Number(req.query.offset ?? 0);
```

- ?limit= and ?offset= let the client ask for a page. Without them, one request can load your whole table.
- Validate them too: ?limit=abc is NaN , and ?limit=-5 makes no sense. Answer 400 .
- Cap the maximum (for example 100), even when the client asks for more.

*A rule for lists: never return everything. Imagine a table with a million rows. One request would load all of it into memory and send it over the network. So let the client ask for a page: how many, and where to start.*

*The code reads both values with sensible defaults. And remember our previous lesson: query values are text, so you must check them. A limit that is not a number, or a negative one, deserves a four hundred. And choose a maximum, for example a hundred, even if the client asks for more, because a client can always ask for more.*

## SLIDE 8 · A perimeter, not a courtesy

**ON THE SLIDE**

- Everything from outside is untrusted : the body, the query string, the headers, the URL parameters.
- Validate at one boundary , once. Inside it, the data is trusted and typed.
- Validating in three places means three places to forget.

Jessie's speech bubble: “Validation is a perimeter.”

*Now validation. The idea is a perimeter: a fence around your program. Everything that comes from outside is untrusted: the body, the query, the headers, the address parameters. Inside the fence, data can be trusted and typed.*

*So you check at one place, once, at the border. Validating in three places means three places to forget.*

**CLICK**

Appears:

- A field you did not check is a field the client controls.

Jessie's speech bubble: “Not a courtesy.”

*A field that you did not check is a field the client controls, and a client can send anything.*

**CLICK**

Appears:

Jessie's speech bubble: “Check at the boundary, once.”

*So choose the boundary, and check there, once.*

## SLIDE 9 · Scattered checks, one schema

**ON THE SLIDE**

- Four ifs

```ts
const bad = (msg: string) => res.status(400).json({ error: msg });

if (!req.body?.title) return bad("title is required");
if (typeof req.body.title !== "string") return bad("title must be text");
if (req.body.title.length > 100) return bad("title is too long");
if (!req.body?.author) return bad("author is required");
```

- One schema

```js
const NewBook = z.object({
  title: z.string().min(1).max(100),
  author: z.string().min(1),
});
```

*Compare the two approaches. On the left are the checks you would write by hand: one condition for each rule, each with its own message. It grows with every field, and it is easy to forget one. On the right, the same rules described as a schema: a title as text of a certain length, an author as non-empty text. You describe what is valid, and the library does the checking and writes the messages.*

**CLICK**

Appears:

- Declarative: you describe the shape, Zod does the checking and writes the messages.

*The key word is declarative. You say what valid data looks like, not how to detect each way it can be invalid.*

## SLIDE 10 · The schema is the type

**ON THE SLIDE**

```ts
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

Highlighted now: lines 1-8

*Here is the full schema, and there is a very nice idea in it. First, look at the structure: each field has rules, and each rule can carry a message for the client. The last field is a slug, which has a pattern rule, which we study in a minute.*

**CLICK**

Highlighted now: lines 10

*Then one line turns the schema into a type. The type is produced from the schema, so there is only one description, and the check and the type can never disagree. That is why people like this approach.*

**CLICK**

Highlighted now: lines 12-15

*And in the controller, we parse the body with the schema. If it fails, we answer a four hundred. If it succeeds, the result is typed, which means the any from earlier is gone: the data is safe, and the compiler knows it.*

**CLICK**

Appears:

- One definition that checks at runtime and types at compile time. req.body becomes a trusted NewBook only after safeParse succeeds.

*That is the whole idea in one sentence: one definition, two jobs. It checks the data while the program runs, and it gives the type while we write the code. Until safe parse succeeds, the body is just something a stranger sent.*

## SLIDE 11 · Field-level messages

**ON THE SLIDE**

```text
if (!parsed.success) {
  throw new AppError(400, "invalid book",
    z.flattenError(parsed.error).fieldErrors);
}
```

*When validation fails, the client needs to know what to fix. So we throw our own error with a four hundred, and we attach the messages grouped by field name.*

**CLICK**

Appears:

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

*This is what the client receives: an error message, and a list per field. A form in the frontend can show each message next to its input.*

**CLICK**

Appears:

- One message per field: the frontend can show each next to its input. Custom messages are the second argument of a rule.

*That is the benefit: one message per field, ready to display. Custom messages are just the second argument of a rule, so you can write them for humans.*

## SLIDE 12 · Five ideas cover most API needs

**ON THE SLIDE**

| Idea | Example | Matches |
|---|---|---|
| literal characters | abc | exactly abc |
| character class | [a-z0-9] | one lowercase letter or digit |
| quantifier | + one or more, * zero or more, {2,5} two to five | [a-z]+ is dune |
| group | (...) | (-[a-z0-9]+)* is -messiah-two |
| anchors | ^ start, $ end | the whole string |

*Now regular expressions, which many people avoid, but for an API you need only five ideas. The table lists them from simple to powerful. Literal characters match themselves. A set in square brackets matches one character from it. A quantifier says how many times. A group treats several characters as one unit. And anchors tie the pattern to the beginning and the end.*

**CLICK**

Appears:

- The slug rule: ^[a-z0-9]+(?:-[a-z0-9]+)*$ . Letters and digits, optionally joined by single hyphens.

*Combining them gives our slug rule: letters and digits, optionally joined by single hyphens. Read it as a sentence, not as symbols.*

## SLIDE 13 · Always anchor

**ON THE SLIDE**

- No anchors

```text
/[a-z]+/.test("abc123")   // true
```

- Matches a piece of the input. "Letters only" accepts abc123 .
- Anchored

```text
/^[a-z]+$/.test("abc123") // false
```

- ^ and $ force the whole string to match.

*The most common mistake is forgetting the anchors, so look at the two boxes. Without anchors, the pattern says: somewhere inside there are letters. So a string of letters and digits passes a check that was meant to accept only letters. With anchors at both ends, the whole string must match.*

**CLICK**

Appears:

- Print a console.table of valid and invalid values. Delete the anchors and watch a row that should fail pass.
- Use a regex for a field with a fixed shape : a slug, a postcode, a phone like +995 5XX XXX XXX .
- For things with real standards, use the built-in: z.email() . Never write your own email regex.

*In practice: test your pattern with a table of values, including ones that should fail. Remove the anchors on purpose, and watch a bad value slip through.*

*Use a regex when a field has a fixed shape, like a slug or a postcode. For things with real standards, like an email, use the built-in check, and never write your own.*

## SLIDE 14 · ReDoS: a regex that freezes the server

**ON THE SLIDE**

```text
/^(a+)+$/.test("a".repeat(28) + "!");   // 28 characters
```

Jessie's speech bubble: “Regexes can freeze a server.”

*Now a surprising danger. This one line looks harmless: a pattern with a repetition inside a repetition, tested against a string of the letter a, followed by a character that makes the match fail. It has only twenty-eight characters. Regexes can freeze a server.*

**CLICK**

Appears:

| Characters | Time (this machine) |
|---|---|
| 22 | 198 ms |
| 26 | 390 ms |
| 28 | 1644 ms |
| the anchored slug pattern, 28 characters | 0 ms |

Jessie's speech bubble: “Nested repetition explodes.”

*Look at the times. Twenty-two characters, two hundred milliseconds. Twenty-six, four hundred. Twenty-eight, over a second and a half. Each time we add a couple of characters, the time multiplies. And the safe, anchored pattern takes no time at all.*

**CLICK**

Appears:

- Nested repetition, like (a+)+ , takes exponential time on a nasty input. The regex runs on the one thread from session 2: one request can freeze every user.

Jessie's speech bubble: “28 characters: over a second.”

*The cause is that the engine tries every possible way to divide the letters between the two repetitions, and the number of ways explodes. And remember session two: this runs on our single thread. One attacker sending one nasty string freezes every user.*

**CLICK**

Appears:

Jessie's speech bubble: “Keep patterns simple.”

*So keep your patterns simple.*

## SLIDE 15 · Rules for safe patterns

**ON THE SLIDE**

- Keep patterns simple and anchored . No repetition inside repetition.
- Never pass a user-supplied string to new RegExp(...) . The client would choose the pattern.
- Limit the input length first: .max(100) in the schema runs before the regex gets a long string.
- Prefer a built-in ( z.email() , z.uuid() ) over a clever pattern.

*Four rules protect you. Keep patterns simple and anchored, and avoid repetition inside repetition. Never build a pattern from something a user sent, because then the user chooses the pattern. Limit the length first, so that the regex never sees a long string. And prefer a built-in check to a clever pattern.*

**CLICK**

Appears:

- Session 2's blocked loop, caused by a regex. Same cure: do not give the loop to the client.

*This is session two again: a blocked loop, caused this time by a pattern. The cure is the same: do not hand control of your one thread to a client.*

## SLIDE 16 · One class: AppError

**ON THE SLIDE**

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

Jessie's speech bubble: “One class, one middleware, one shape.”

*Now errors. The goal is that every error from your API looks the same, so that a client developer needs only one piece of code to handle all of them.*

*The class on the slide is a small extension of the normal error. It carries two extra things: the status number, and optional details. Then, anywhere in your code, you throw it with a status and a message, and you are done. You do not decide how to format it, you only decide what happened.*

**CLICK**

Appears:

- Fields are written out, not constructor(public status: number) : that shortcut is code, not just a type, and Node's own type stripping cannot run it.

Jessie's speech bubble: “Every endpoint answers errors the same way.”

*The fields are written out in full because our compiler setting forbids the shortcut in a constructor. It is a little longer, but explicit. The result: every endpoint answers errors in the same way.*

**CLICK**

Appears:

Jessie's speech bubble: “Client developers remember you for it.”

*And client developers remember you for it. A predictable API is a gift.*

## SLIDE 17 · One middleware, one shape

**ON THE SLIDE**

```js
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

Highlighted now: lines 1-7

*Now the single place that turns errors into answers: a middleware. It decides between two cases. If the error is one of our own, we know it has a status and a message that is safe to show, so we send them.*

**CLICK**

Highlighted now: lines 8-10

*Everything else is a surprise: a bug, a failure in the database. For those, we log the full error on the server, where we can read it, and send the client only a generic message with a five hundred. The client does not need to know about our file paths and our mistakes.*

**CLICK**

Highlighted now: all the lines

*So expected errors get their message, and surprises get a safe answer. Two cases, one place.*

**CLICK**

Appears:

- Every endpoint now answers errors the same way: { error, details? }. Client developers remember you for consistency, in one direction or the other.

*And the result for whoever uses our API: every error, from every endpoint, has the same shape. A frontend developer writes the error handling once. That kind of consistency is what people remember about an API.*

## SLIDE 18 · The signature is the registration

**ON THE SLIDE**

- 4 parameters: error middleware

```text
(err, req, res, next) => { ... }
```

- Express calls it when something throws or calls next(err) .
- 3 parameters: ordinary middleware

```text
(err, req, res) => { ... }
```

- Express treats it as normal middleware and ignores the error . The client gets Express’s own HTML error page.

Jessie's speech bubble: “Four parameters.”

*A detail that has surprised many people: Express recognises an error handler by the number of its parameters. A function with four parameters is an error handler. Express calls it when something throws.*

*A function with only three parameters is an ordinary middleware, and Express will ignore the error completely. The client then receives Express's own default error page, with details we never wanted to show.*

**CLICK**

Appears:

- tsc does not flag the three-parameter version. Register the error handler as the last app.use .

Jessie's speech bubble: “The signature is the registration.”

*The compiler does not flag the three-parameter version, because it is valid code. So you must remember: four parameters, and register it as the very last middleware.*

**CLICK**

Appears:

Jessie's speech bubble: “Three parameters: Express ignores it.”

*Four parameters means an error handler. Three means Express ignores it.*

## SLIDE 19 · Express 5: async throws just work

**ON THE SLIDE**

- Express 4 tutorials

```text
app.get("/api/books/:id", asyncHandler(async (req, res) => {
  // wrapper needed
}));
```

- Express 5

```js
app.get("/api/books/:id", async (req, res) => {
  const book = await books.get(id);
  if (!book) throw new AppError(404, "book not found");
  res.json(book);
});
```

*In older tutorials, an async route needs a wrapper, because an error inside it would otherwise get lost. In Express five, that is solved: you can throw from an async function, and Express carries the error to your handler. So the code on the right is the style to use, with the simple logic: fetch the book, throw if it does not exist, send it otherwise.*

**CLICK**

Appears:

- An error thrown or a promise rejected inside an async handler reaches the error middleware by itself. Do not copy the wrapper from an old tutorial.

*When you copy from an old tutorial, do not copy the wrapper. It is not needed any more, and it hides how simple the new code is.*

## SLIDE 20 · Operational vs programmer errors

**ON THE SLIDE**

- Operational
- Programmer
- What
- bad input, a missing record, a duplicate email
- a bug: undefined.title , a typo
- Who is at fault
- the client or the data
- you
- Status
- 400 , 404 , 409
- 500
- What the client sees
- a useful message
- Something went wrong
- What you do
- handle it, tell the client
- log it loudly , fix the bug

*Not all errors are the same kind, and the table separates two kinds. Operational errors come from the outside world: bad input, a missing record, a duplicate. They are normal, so you handle them and give a helpful answer. Programmer errors are bugs: a typo, a value that was not there. They are not normal, so you log them loudly and fix the code, and the client gets only a generic message.*

*The other rows follow: who is at fault, what status, what the client sees, what you do.*

**CLICK**

Appears:

- A stack trace never reaches the client. It leaks file paths and versions. The full error goes to the server log, always, in every environment.

*A stack trace never reaches a client. It reveals your file paths and library versions, which help an attacker. The full error always goes to your log, in every environment.*

## SLIDE 21 · Status codes: use them precisely

**ON THE SLIDE**

| Situation | Code |
|---|---|
| body fails the schema | 400 |
| no such record | 404 |
| duplicate (unique violation) | 409 |
| bug in your code | 500 |
| client sent too many requests | 429 |

*Choose the status carefully, because it is the first thing every client reads. The table maps situations to codes. A body that fails validation is four hundred. A thing that does not exist is four oh four. A duplicate is four oh nine. A bug is five hundred. Too many requests is four twenty-nine. When in doubt, ask whose fault it is: the client's, or yours.*

**CLICK**

Appears:

- Never 200 with an error in the body, and never 500 for the client's mistake. The status is the first thing every client reads.

*Never send a success status with an error inside, and never blame the server for the client's mistake. The status tells the truth first.*

## SLIDE 22 · The browser's rule, not yours

**ON THE SLIDE**

- Page
- :5500
- Browser
- the referee
- API
- :3000
- fetch('http://localhost:3000/books') from http://localhost:5500

Jessie's speech bubble: “CORS is the browser's rule.”

*Now CORS, the browser rule that confuses everyone, so I will walk through it slowly. The picture has three actors: a web page on one address, an API on another, and the browser in the middle acting as a referee. The page tries to read from the API, but they are on different origins, which here means different ports.*

**CLICK**

Appears:

- The server receives it, runs the route and answers 200 with the data.

Jessie's speech bubble: “The request reaches your server.”

*First surprise: the request reaches your server. Your server does its job and answers, successfully.*

**CLICK**

Appears:

- The browser looks for Access-Control-Allow-Origin. Missing. It refuses to give the page the answer: a CORS error.

Jessie's speech bubble: “The browser refuses to hand over the answer.”

*Then the browser, the referee, checks the answer for a permission header. If it is not there, the browser refuses to give the answer to the page and shows an error. The server was not at fault, and the request was not blocked on the way.*

**CLICK**

Appears:

- Access-Control-Allow-Origin: http://localhost:5500 The browser compares it with the page's origin: same. The page gets the answer.

Jessie's speech bubble: “One header allows it.”

*The fix is one header from the server, naming the page's origin. The browser compares it with the page's address, sees a match, and gives the page the answer.*

## SLIDE 23 · Simple requests and preflights

**ON THE SLIDE**

- Simple
- A plain GET , no special headers. Sent straight away. The browser checks Access-Control-Allow-Origin on the response .
- Preflighted
- A JSON Content-Type , or an Authorization header (session 8). The browser first sends an OPTIONS request asking "may I?" , then the real one.

*There are two situations. A simple request, like a plain read, is sent straight away, and the browser checks the permission on the answer. But a request that sends JSON, or carries an Authorization header, is first preceded by a question: may I? That question is a separate request with a special method, and the real request is only sent if the server agrees.*

**CLICK**

Appears:

```text
OPTIONS /books
Origin: http://localhost:5500
Access-Control-Request-Method: POST
Access-Control-Request-Headers: content-type

204 No Content
Access-Control-Allow-Origin: http://localhost:5500
Access-Control-Allow-Headers: content-type
```

*Here is that preliminary question and its answer. The browser describes what it wants to do, and the server replies with what it allows. A library handles this for you, so you only need to understand it when you debug.*

## SLIDE 24 · The cors package

**ON THE SLIDE**

```js
import cors from "cors";

// the ONE origin your frontend runs on
app.use(cors({ origin: "http://localhost:5500" }));
```

- It answers the preflight for you. You give it the allowed origin.
- The server always replies with that one origin; the browser does the comparing.
- Do not use origin: "*" on an API with logins.

*In practice, you install a package, and give it the one origin where your frontend runs. It answers the preliminary question for you. The server always replies with the same allowed origin, and the browser does the comparing.*

*Five five hundred is the port where VS Code's Live Server opens your HTML page, which is how your frontends will run. One trap: Live Server often opens one two seven dot zero dot zero dot one instead of localhost. For the browser those are two different origins, so open the page at localhost, or allow the address it really uses.*

*One warning: do not allow every origin on an API that has logins.*

**CLICK**

Appears:

- CORS is not security for your API. Thunder Client, curl and other servers ignore it. It only tells browsers which pages may read the answers. That is why only a browser can show you this error.

*A very important point: CORS is not security for your API. Tools like Thunder Client, curl, and other servers do not obey it. It only tells browsers which pages may read the answers. That is why you only see this error in a browser.*

## SLIDE 25 · A limit per client, per window

**ON THE SLIDE**

```js
import { rateLimit } from "express-rate-limit";

app.use(rateLimit({ windowMs: 60_000, limit: 100 }));  // 100 per minute
```

*Rate limiting protects you from too many requests: from loops that were written by mistake, from scrapers, from someone guessing passwords. The package counts requests per client within a time window, and the setting here allows a hundred per minute.*

**CLICK**

Appears:

- the 4th request, with limit: 3

```text
HTTP/1.1 429 Too Many Requests
RateLimit-Policy: 3;w=60
RateLimit: limit=3, remaining=0, reset=60
Retry-After: 60
```

*When the limit is exceeded, the client receives a four twenty-nine with headers that say what the limit was, how much is left, and when to retry. With a limit of three, the fourth request gets this answer.*

**CLICK**

Appears:

- It stops accidental loops, scrapers and password guessing from taking the service down.
- Register it before the routes. A limit of 3 is for the demo: set it back, or you lock yourself out.

*Register it before the routes, so it runs first. And a practical warning: a limit of three is only for the demo. Set it back, or you will lock yourself out of your own API.*

## SLIDE 26 · Three limits to know

**ON THE SLIDE**

| Limit | Meaning |
|---|---|
| Counters live in memory | they reset when the server restarts, and are not shared between copies of it |
| Client = IP address | many students behind one network share one limit |
| Behind a proxy | every request looks like it comes from the proxy until the app is told to trust it (Part VIII, hosting) |

*Rate limits have three limitations that are good to know. The counters live in memory, so they reset on restart, and they are not shared between several copies of the server. The client is identified by an address, so many students on one network share the same limit. And behind a proxy, every request appears to come from the proxy, until the app is told to trust it.*

**CLICK**

Appears:

- A good start, not a security system. Session 8 adds a stricter limit on login only.

*So think of it as a good start, not a complete security system. In session eight we add a much stricter limit to the login route only.*

## SLIDE 27 · An undocumented API is a private API

**ON THE SLIDE**

| Method | Path | Body | Success | Errors |
|---|---|---|---|---|
| GET | /books | - | 200 list | 400 bad limit |
| GET | /books/:id | - | 200 book | 400 bad id, 404 |
| POST | /books | { title, author, slug } | 201 book | 400 with field messages |

*An undocumented API is a private API. Nobody can use something they cannot understand. So you document it with a simple table: the method, the path, what to send, what you get on success, and which errors can occur. The three rows shown are enough for a small API.*

**CLICK**

Appears:

- A README table: method, path, body, success status, errors.
- Plus how to run it: install, .env.example , npm run dev .

*Put the table in your README. Add a few lines about how to run the project: install, copy the settings example, and start. That is the whole documentation of a small API.*

---

# SHOW THE REST AFTER THE CODING SESSION

*Stop here. Go to Part 2, the coding session. When the demonstrations are done, come back and show the slides below.*

---

## SLIDE 28 · Your project, with a contract

**ON THE SLIDE**

- Zod on POST: 400 with field messages, one regex rule
- Central error handler: no stack traces in responses
- 404 for missing records
- express-rate-limit on the whole API (before the routes)
- CORS for the origin your frontend runs from
- README endpoint table
- npm run typecheck passes. Push it
- What does "done" look like? →

Jessie's speech bubble: “Your homework!”

*Your homework brings the whole session together. The API validates input and answers clearly when it is wrong. It has one error handler that never leaks stack traces. Missing things give a four oh four. It has a rate limit. It allows the origin of your frontend. And it has a README table. Do the items in order and check each in Thunder Client.*

**CLICK**

Appears:

- ✓

Jessie's speech bubble: “Zod validation with field messages.”

*First, validation with clear messages.*

**CLICK**

Appears:

Jessie's speech bubble: “A regex rule.”

*One field with a pattern rule.*

**CLICK**

Appears:

Jessie's speech bubble: “The error handler, no stack traces.”

*One error handler, and no stack traces.*

**CLICK**

Appears:

Jessie's speech bubble: “404 and a rate limiter.”

*A four oh four for missing things, and the rate limiter.*

**CLICK**

Appears:

Jessie's speech bubble: “CORS for your frontend's origin.”

*Your frontend's origin for CORS.*

**CLICK**

Appears:

Jessie's speech bubble: “The README table.”

*The README table.*

**CLICK**

Appears:

Jessie's speech bubble: “That is what done looks like.”

*And this is what done looks like: all the items complete, the type check clean, and a final push.*

## SLIDE 29 · Six myths, busted

**ON THE SLIDE**

- myth
- “CORS protects my API.”
- truth
- It only tells browsers which pages may read answers. curl ignores it.
- myth
- “A regex without anchors is fine.”
- truth
- abc123 passes a letters-only check. Anchor with ^ and $.
- myth
- “I will write my own email regex.”
- truth
- Use z.email(). Clever patterns are wrong and can hang.
- myth
- “200 with an error inside is fine.”
- truth
- Use 400, 404, 500. The status is the first thing read.
- myth
- “Send the stack trace, it helps.”
- truth
- It helps attackers. Log it, send a generic message.
- myth
- “req.body as NewBook is typed.”
- truth
- A cast promises. A schema checks. Parse, then use the result.
- Click to flip the myths →

Jessie's speech bubble: “Think you know?”

*Six myths. Say the truth to yourself before I flip each card.*

**CLICK**

Appears:

Jessie's speech bubble: “Myth one…”

*CORS protects browsers, not your API. A tool like curl ignores it.*

**CLICK**

Appears:

Jessie's speech bubble: “Myth two…”

*A pattern without anchors accepts strings that only contain the right part.*

**CLICK**

Appears:

Jessie's speech bubble: “Myth three…”

*Do not write your own email pattern. Use the built-in check.*

**CLICK**

Appears:

Jessie's speech bubble: “Myth four…”

*A success status with an error inside is a lie. Use a real status.*

**CLICK**

Appears:

Jessie's speech bubble: “Myth five…”

*A stack trace helps attackers. Log it, and send a generic message.*

**CLICK**

Appears:

Jessie's speech bubble: “Six myths, busted!”

*A cast promises, a schema checks. Parse the body, then use the result.*

## SLIDE 30 · You made it! Session 6 ✓

**ON THE SLIDE**

- Push your project and post it in #homework as S6
- Stuck? Tag me: @Jessie
- Next: PostgreSQL (install it before Tuesday)

*You made it! Push your project and post it in the homework channel with S six. Next time: PostgreSQL. Please install it before Tuesday. Thank you!*


---

# Questions students often ask

**IF A STUDENT ASKS** *"What is Zod?"*

*A library for describing the shape of data, and checking real data against it, at runtime. Plus, it can give you the TypeScript type for that shape. There are other libraries that do the same, but Zod is very popular with TypeScript.*

**IF A STUDENT ASKS** *"What does safeParse do differently from parse?"*

*Parse throws an error if the data is invalid. Safe parse never throws: it returns an object with success true and data, or success false and an error. We use safe parse because we want to build our own response.*

**IF A STUDENT ASKS** *"What is a class? What is extends?"*

*A class is a blueprint for objects. Extends makes a new class that inherits everything from another class and adds more. App error extends Error, so it is an Error, plus a status and details.*

**IF A STUDENT ASKS** *"What is a stack trace?"*

*The list of function calls that led to the error, with file names and line numbers, from the place where the error happened back to the start. It is gold for the developer, and dangerous for strangers.*

**IF A STUDENT ASKS** *"Is the rate limiter enough to protect login?"*

*It helps, but it is not enough alone. Session eight adds a stricter limit just for login, plus slow password hashing, so guessing is expensive.*

**IF A STUDENT ASKS** *"Why can't I just put star for CORS origin?"*

*A star allows every website to read the answers. For a public read-only API that may be fine. For an API with logins, it removes the browser's protection, so you list the specific origins.*

**IF A STUDENT ASKS** *"What is an HTTP method called OPTIONS?"*

*A method used to ask the server what is allowed. The browser sends it automatically for the preflight, and the cors package answers it. You do not write that route yourself.*

---

