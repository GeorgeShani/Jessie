# Session 6 script: REST Design, Validation, Errors, and API Safety

**Thursday 3 December, 20:00 · up to 90 minutes · the deck: `presentations/sessions/06-rest-design-validation-and-errors`**

**Pinned sentence:** *Every field from a client is hostile until you check it.*

> **The heaviest session of the series.** There is a lot here. This script alternates: a few slides, then you type. That keeps you moving and keeps them awake. If you are behind, drop every IF TIME block, then the Documentation slide and the regex rules slide.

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
| **WALK THROUGH THE CODE** | After you type code, explain it line by line. The explanation is in italics. **Never skip this.** |
| **DEEP DIVE · CORE** | A deeper explanation of the topic. Say it. |
| **DEEP DIVE · IF TIME** | An even deeper layer. Say it only if you are on schedule. |
| **IF A STUDENT ASKS** | A ready answer to a common question. |
| **ASK** | Ask the room, then count to five in your head. |

**Time warning.** This session is tight even without deep dives. Say the CORE ones, and drop all IF TIME blocks unless you are clearly ahead.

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

If you fall behind: drop every **IF TIME** block, say CORS and rate limiting instead of showing them. **Never cut** the schema, the anchors, or the error handler.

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

**DEEP DIVE · CORE** *What does REST mean?*

*REST stands for representational state transfer. It is a way of thinking about web APIs that comes from a research paper from the year two thousand. The idea: your API is a collection of things, called resources, each with an address, and clients use the standard HTTP verbs to work with them.*

*The paper has many strict rules, and almost no real API follows all of them. So when someone says a REST API, they usually mean: an API that uses URLs for things, HTTP methods for actions, and status codes for results. Three simple habits, which we learn now.*

## SLIDE 4 · Three things that actually matter

**CLICK** *One: resources are nouns. A book. A user. A review. The URL names the thing: slash books slash seven.*

**CLICK** *Two: HTTP methods are the verbs. Get reads. Post creates. Patch changes. Delete removes. The URL never contains the verb.*

**CLICK** *Three: status codes carry meaning. Two oh one, created. Four oh four, not found. Four hundred, your input was wrong. The client reads the number before the body.*

**DEEP DIVE · CORE** *Let us go through each with an example.*

*Nouns. Imagine a library application. The things are books, authors, members. Each type of thing gets a path: slash books, slash authors, slash members. A single book is slash books slash seven. The path says what, never how.*

*Verbs. The action is not in the path, it is in the method. To read the book: get slash books slash seven. To create a book: post slash books. To change a field of book seven: patch slash books slash seven. To remove it: delete slash books slash seven. Same path, four different actions. You do not need paths like get book, create book, or delete book. The method already says it.*

*Status codes. The result of every action is a number, and the number has a standard meaning. A client can react without reading the body: show a success message, show a not found page, ask the user to log in. That is why we chose them carefully last session.*

## SLIDE 5 · URL design: nouns, plural, shallow

*Here are bad and good URLs.*

*Get slash get books: the method already says get. Use get slash books.*

*Post slash create book: same. Use post slash books.*

*Slash book slash seven: use plural. Slash books slash seven.*

*Get book reviews with a query: nest the relation. Slash books slash seven slash reviews.*

*A long chain of authors, books, reviews, likes: nest at most two levels. Slash reviews slash three slash likes.*

*And delete slash books slash seven slash delete: the verb is in the URL again.*

**CLICK** *A client developer should guess your URLs without opening the docs.*

**DEEP DIVE · CORE** *Why plural? Because slash books is the collection, and slash books slash seven is one member of it. If you write book in some places and books in others, nobody can guess. Pick plural and keep it.*

*Why shallow? A path like authors, one, books, seven, reviews, three, likes is long, fragile, and hard to use. Every extra level adds a piece the client must know. The rule: nest to show a relationship, at most two levels. If a thing has its own identity, give it its own top-level path: slash reviews slash three.*

*A good test: could a developer who has never seen your API guess the URL for the reviews of a book? If yes, the design is good.*

## SLIDE 6 · Methods: safe and idempotent

*Two words. Safe: it changes nothing. Idempotent: doing it twice is the same as doing it once.*

*Get is both. Post is neither: a repeated post creates a second book. Put and delete are idempotent. Patch is usually.*

*Success statuses: two hundred, two oh one for post, two oh four with no body for delete.*

**CLICK** *This matters when the network retries. A repeated post creates a second book. A repeated delete leaves the same result.*

**DEEP DIVE · CORE** *Let us make these two words clear.*

*Safe means: calling it does not change anything on the server. Get is safe. A browser or a search engine can call get any number of times, and no data changes. That is why you must never change data in a get handler.*

*Idempotent means: calling it many times has the same effect as calling it once. Delete is idempotent: after the first call the book is gone, and further calls leave it gone. Put replaces the whole thing with the same content, so repeating it changes nothing further.*

*Post is not idempotent. Each call creates another new thing. Why does this matter? Networks fail. A client sends a post, the connection drops, and it does not know if the server received it. A client can safely retry an idempotent request. If it retries a post, it may create a duplicate. Real systems add special ids to protect against that, but now you know why.*

## SLIDE 7 · Lists: never return a million rows

*One more REST point. Lists.*

*Limit and offset let the client ask for a page. Without them, one request can load your whole table.*

*Validate them too. Limit equals abc is NaN. Limit equals minus five makes no sense. Answer four hundred.*

*And cap the maximum, for example a hundred, even when the client asks for more.*

**DEEP DIVE · IF TIME** *This is called pagination. Limit is how many items to return. Offset is how many to skip. Limit twenty, offset forty means: skip forty, return the next twenty, which is the third page of twenty.*

*Why cap the maximum? If a client can ask for limit equals one billion, one request can load your whole table into memory and freeze the server. A maximum, say a hundred, makes sure no single request can be too big.*

## SLIDE 8 · A perimeter, not a courtesy

*Now validation.*

*Everything from outside is untrusted. The body, the query string, the headers, the URL parameters.*

*Validate at one boundary, once. Inside it, the data is trusted and typed. Validating in three places means three places to forget.*

**CLICK** *A field you did not check is a field the client controls.*

**DEEP DIVE · CORE** *Imagine a castle with a wall. Inside the wall, everything is safe. All the guards stand at one gate, at the wall, and check everyone who enters. Once inside, nobody checks again. That is a perimeter.*

*Your API is the castle. The gate is the place where data enters: the route handler, right after the request arrives. There, one schema checks everything. If the data passes, the rest of the code can trust it, and TypeScript knows its type. If it fails, we answer four hundred, and nothing reaches the inside.*

*The opposite is checking a little here, a little there. A check in the route, a check in the store, a forgotten check in a new route. A stranger finds the one place that was forgotten. And a field you did not check is a field the client controls. They can make a title a million characters long, or an object instead of a text, or a negative number.*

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

**WALK THROUGH THE CODE**

*Look at how this works. First: is there a title? Req dot body with a question mark and dot title. The question mark protects against a missing body: if req dot body is undefined, it stops and gives undefined instead of crashing. If there is no title, answer four hundred.*

*Second: is the title a string? A client could send a number or an object. Third: is it too long? Fourth: is there an author?*

*Four lines for two fields. And each line repeats the same pattern: check, answer, return. Add the slug, a price, a date, and it gets longer and longer. And I have not even checked the type of the author, or the length.*

*Now the real way.*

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

**WALK THROUGH THE CODE**

*Line one imports z from Zod. Z is the object that holds all the tools.*

*New book is a schema: a description of what a valid new book looks like. Z dot object says: an object with these fields. Each field has its own rule.*

*Title: z dot string means it must be text. Dot min of one with a message: at least one character, and if it fails, the message is "title is required". Dot max of a hundred: at most a hundred characters. Notice you chain rules, one after another.*

*Author: text, at least one character.*

*Slug: text that matches a regular expression. A slug is the url-friendly name of a book, like dune dash messiah. Dot regex takes the pattern and a message. We will explain the pattern in a few minutes.*

*The last line is a clever trick. Z dot infer of type of new book asks Zod: what TypeScript type does this schema describe? And it gives it back, as a type with the same name. So the type is generated from the schema. I write the rules once, and I get both the runtime check and the compile time type. They can never disagree.*

**CLICK** *One definition. It checks at runtime, and gives a type at compile time.*

**CLICK** *In the route, req dot body was any. It becomes a trusted NewBook only after safe parse succeeds.*

*Here is how it is used in a route. Safe parse takes any value. It returns an object with a property success. If success is true, the object has data, which is typed as NewBook. If success is false, the object has an error, with all the problems.*

**VS CODE** In `src/store.ts`, add `slug: string;` to `Book` and replace `NewBook` with:

**TYPE**

```ts
export type NewBook = Omit<Book, "id">;
```

*Omit is a built-in helper type. Omit of Book and the key id means: a Book, without the id. So a new book has every property of Book except the id. If I add a property to Book, new book gets it automatically.*

**RUN**

```
npm run typecheck
```

**YOU SEE** an error in `try-store.ts`: `create` now needs a slug.

*That is the compiler doing its job. A property was added, and every place that creates a book must now supply it. I fix it.*

**VS CODE** Add `slug: "dune"` to the call in `src/try-store.ts`.

## SLIDE 11 · Field-level messages

**CLICK** *If the check fails, I throw an app error four hundred, with the flattened field errors.*

**CLICK** *The client gets one message per field. Title, author, slug.*

**CLICK** *The frontend can show each next to its input. Custom messages are the second argument of a rule.*

**DEEP DIVE · CORE** *What does flatten error do? Zod's error contains a list of every problem, each with a path and a message. Z dot flatten error turns it into a simple object: field errors maps each field name to a list of messages. For example title, with the message "title is required". A frontend developer can show each message next to the right input box. That is much more useful than a single message saying invalid.*

*Notice also the message for the author field in the example: Invalid input: expected string, received undefined. That is Zod's default message, because we did not write a custom one for the type check. Custom messages are the second argument of a rule, as we did.*

---

# 30 to 45 minutes · Regex, and ReDoS

## SLIDE 12 · Five ideas cover most API needs

*Regular expressions. Five ideas.*

*Literal characters: abc matches exactly abc. A character class: a to z and zero to nine, one lowercase letter or digit. A quantifier: plus, one or more. Star, zero or more. A group, in parentheses. And anchors: caret for start, dollar for end. The whole string.*

**CLICK** *The slug rule: caret, letters and digits, optionally joined by single hyphens, dollar. Read it with me.*

**DEEP DIVE · CORE** *A regular expression, or regex, is a small pattern language for describing text. You give it a pattern, and it tells you whether a text matches.*

*Let us read the slug rule one piece at a time. Caret: start of the text. Open square bracket a dash z zero dash nine close bracket: one character, lowercase letter or digit. Plus: one or more of those. So far: at least one letter or digit.*

*Then a group in parentheses with a question mark and colon at the start. The question mark colon just means: group, but do not remember it. Inside the group: a hyphen, then one or more letters or digits. And after the group, a star: zero or more times. So: any number of pieces of the form hyphen plus letters.*

*Finally, dollar: end of the text.*

*Put together: letters and digits, optionally followed by hyphen-and-more-letters, repeated. Dune matches. Dune dash messiah matches. Dune dash dash messiah, with two hyphens, does not, because after a hyphen there must be at least one letter. A leading hyphen does not match, because the text must start with a letter or digit. A trailing hyphen does not match either.*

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

**WALK THROUGH THE CODE**

*I import the schema. Then a list of test values: three good ones, and five bad ones, including a space, a trailing hyphen, a leading hyphen, a double hyphen, and an empty text.*

*Then the table. For each value, I create an object with two properties: the value, and valid. New book dot shape gives access to the schemas of the individual fields. So new book dot shape dot slug is just the slug rule by itself. Safe parse of the value returns an object, and I read its success property: true or false.*

*So the table shows each value and whether the slug rule accepts it.*

**RUN**

```
npx tsx src/slug-table.ts
```

**YOU SEE** the first three `true`, the rest `false`.

*Now I delete the caret and the dollar from the pattern.*

**DO:** Edit the regex in `schema.ts`, removing `^` and `$`. Run the table again.

**YOU SEE** `Bad Slug` now passes.

*Bad Slug passes. Without the anchors, the pattern is satisfied by a piece of the text: it finds the letters bad inside, and says yes. The space and the capital are ignored. Put them back.*

**DO:** Restore the anchors.

**CLICK** *Print a table of valid and invalid values. Use a regex for a field with a fixed shape: a slug, a postcode, a phone number. For things with real standards, use the built-in. Never write your own email regex.*

*In session nine, this table becomes a real test.*

**IF A STUDENT ASKS** *"Why not write my own email regex?"*

*Because the real rules for an email address are surprisingly complicated, and almost every home-made pattern rejects some valid addresses and accepts some invalid ones. Worse, a clever pattern can be slow, as we will see. Use the built-in, z dot email, written by people who thought about it.*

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

**WALK THROUGH THE CODE**

*Inside the loop, for the numbers twenty-two, twenty-four, twenty-six and twenty-eight: I note the time. Then I test the pattern caret, open paren, a plus, close paren, plus, dollar, against a text made of n letters a, followed by an exclamation mark. A repeat of n gives a string with the letter a, n times. Then I print n and how many milliseconds the test took.*

*The pattern says: one or more groups, each made of one or more a letters, until the end. A text of all a letters matches easily. But the exclamation mark at the end cannot match, so the engine must conclude: no match. And to be sure, it tries every possible way to split the a letters into groups. That number of ways doubles with each extra letter.*

*After the loop, I test the real slug pattern on the same nasty input, and time it.*

**RUN**

```
node redos.js
```

**YOU SEE** about 200 milliseconds at 22, about 400 at 26, over a second at 28. The slug pattern takes 0.

**CLICK** *The table on the slide shows the numbers from the checked machine. Twenty-two characters: one hundred ninety-eight milliseconds. Twenty-eight: sixteen hundred forty-four. The slug pattern: zero.*

**CLICK** *Nested repetition, like a plus inside a plus, takes exponential time on a nasty input. The regex runs on the one thread from session two: one request can freeze every user.*

*Your numbers will differ. The curve climbs.*

**DEEP DIVE · CORE** *Why does this happen?*

*Most regex engines work by trying. They try to match, and if a path fails, they go back and try another. This is called backtracking. For simple patterns, there are only a few paths. But a pattern with a repetition inside a repetition, like a plus inside a plus, has an enormous number of ways to divide the same text. On an input that cannot match, the engine tries every single way before giving up. The number of ways grows exponentially: add one character, and the time doubles.*

*This kind of attack is called ReDoS, regular expression denial of service. An attacker sends a short text, thirty characters, that makes your server spin for minutes. And remember session two: the regex runs on the single thread. While it spins, nobody else is served.*

*The safe slug pattern does not nest repetitions in an ambiguous way, so it takes no time at all, even on the same nasty input.*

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

**WALK THROUGH THE CODE**

*Let us start with the class. App error extends Error. Extends means: it is a special kind of Error. It has everything an Error has, like a message and a stack trace, and I add things.*

*It declares two extra properties. Status: a number, the HTTP status to use. And details with a question mark: optional, of the unknown type. It is where field messages go.*

*The constructor runs when you create one with new. It receives the status, a message, and optional details. The first line must be super of message, which calls the Error constructor and sets the message. Then I store the status and the details.*

*So now I can write: throw new app error four oh four, book not found. One line, with a status and a message.*

*I write the fields out, instead of the shortcut with public in the constructor, because erasable syntax only forbids the shortcut.*

*Now the error handler. It is a normal function with four parameters. Error of the unknown type, because anything can be thrown. Then request, response, next.*

*If the error is an instance of app error, it is one of ours, an expected problem. So I answer with its status, and a JSON body with the error message and the details.*

*Otherwise, it is something unexpected, a bug. I print the whole error with console dot error, so I can see it in my terminal. And I answer five hundred with a generic message: something went wrong. The client never sees the real error.*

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

**WALK THROUGH THE CODE**

*Safe parse checks the body. If it did not succeed, I throw an app error with status four hundred, the message invalid book, and the details: the field errors from Zod. I do not answer myself. I throw. The error goes to the error handler, which builds the response.*

*If it succeeded, parsed dot data is typed as NewBook, trusted. I give it to the store, and answer two oh one.*

*Notice there is no try and catch. In Express five, an error thrown in an async handler reaches the error handler by itself.*

**TYPE** (in `GET /books/:id`, replace the two early returns)

```ts
    if (!Number.isInteger(id)) throw new AppError(400, "id must be a whole number");
    const book = await store.get(id);
    if (!book) throw new AppError(404, "book not found");
```

*The same style: instead of building a response, throw an app error with the right status.*

**TYPE** (the last line before `return app;`)

```ts
  app.use(errorHandler);
```

*The error handler is registered last, after all routes. Errors travel down the chain until they find an error handler.*

**DO:** In Thunder Client post `{ "title": "" }`.

**YOU SEE** `400` with `{ "error": "invalid book", "details": { "title": [...], "author": [...], "slug": [...] } }`.

## SLIDE 18 · The signature is the registration

*A trap. Four parameters.*

**CLICK** *With four parameters, Express knows it is an error middleware.*

**CLICK** *With three, Express treats it as an ordinary middleware, and ignores the error. The client gets Express's own HTML error page.*

*TypeScript does not flag the three-parameter version. Register the error handler as the last app dot use.*

**DEEP DIVE · CORE** *How does Express know a function is an error handler? By counting its parameters. A function with four parameters is an error handler. This is a very unusual design, and it surprises everyone.*

*If you remove the fourth parameter, even though you do not use it, Express sees three and treats the function as an ordinary middleware. Ordinary middleware is called for normal requests, with the request first, not the error. So your error handler is never called for errors, and Express falls back to its own default page, an ugly HTML page. And TypeScript cannot warn you, because a function with fewer parameters is valid.*

*That is why we keep the underscore next parameter, even though we do not use it. The parameter exists to be counted.*

**DO (scripted failure):** Delete `_next: NextFunction` from `errorHandler`, save, and request a route that throws. See Express's own HTML error page. Put the fourth parameter back.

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

**WALK THROUGH THE CODE**

*A route that does nothing but throw a normal Error. Not an app error. It simulates a bug in my own code.*

**DO:** Request `/boom`.

**YOU SEE** `{"error":"Something went wrong"}` in the client. The full stack in the terminal.

*The client sees only a generic message. The terminal shows the full stack, with file names and line numbers. That is exactly what we want: the details for me, silence for the client.*

## SLIDE 20 · Operational vs programmer errors

*Two kinds of errors.*

*Operational: bad input, a missing record, a duplicate. The client or the data is at fault. Status four hundred, four oh four, four oh nine. The client sees a useful message. You handle it.*

*Programmer: a bug. You are at fault. Status five hundred. The client sees: something went wrong. You log it loudly, and fix the bug.*

**CLICK** *A stack trace never reaches the client. It leaks file paths and versions. The full error goes to the server log, always.*

**DEEP DIVE · CORE** *Why does the client not get the stack trace? A stack trace shows the file names, the folder structure of your server, the names of your functions, and the versions of libraries. An attacker reads that like a map. It tells them exactly what software you run, and where to look for weaknesses.*

*So we separate the two audiences. The client gets a short, safe message. The developer, in the server log, gets everything. And we never switch that on or off by environment: it is always the same.*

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

**DEEP DIVE · CORE** *Let us understand why CORS exists, step by step.*

*An origin is the combination of three things: the scheme, the host, and the port. The page at http colon slash slash localhost colon five five zero zero has the origin localhost, port five five zero zero. Your API at localhost, port three thousand, is a different origin, because the port is different. Even a different port makes a different origin.*

*Browsers have a security rule called the same-origin policy. A page may freely talk to its own origin. But when a page tries to read an answer from a different origin, the browser stops it, unless that other server says it is okay.*

*Why? Imagine you are logged in to your bank in one tab. You open a malicious page in another tab. Without this rule, that page could send requests to your bank, with your login, and read your account. The rule protects you.*

*CORS, cross-origin resource sharing, is how a server says: I allow this origin. It does it with a response header called Access control allow origin. The browser reads the header, and if the page's origin matches, it hands over the answer.*

*An important detail: the request still reaches your server, and your server still runs the code. It is the browser that refuses to give the answer to the page. We will see that in the Network tab.*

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

**WALK THROUGH THE CODE**

*This is a small web page. Two buttons and a text area.*

*Const api is the address of my API: localhost three thousand. Const out finds the text area by its id.*

*The function call takes a path and some options, and sends a fetch to the API. Inside a try, I await the response, and put the status and the text of the answer into the text area. If fetch fails, in a catch, I show the message that the browser blocked it. When the browser refuses a cross-origin answer, fetch throws an error.*

*The first button calls slash books with a get. The second calls slash books with a post, a JSON content type header, and a JSON body: a valid new book.*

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

**WALK THROUGH THE CODE**

*Cors is a middleware, from the cors package. I call it with an options object. Origin is the one address that is allowed to read my answers: the page's address, localhost five five zero zero. The middleware adds the allow origin header to every response, and it also answers the preflight requests for me.*

**DO:** Restart if needed. Press **GET** again: it works. Press **POST**.

**YOU SEE** in the Network tab an **OPTIONS** request first, the preflight.

## SLIDE 23 · Simple requests and preflights

**CLICK** *A simple request: a plain get with no special headers. Sent straight away. The browser checks the allow origin header on the response.*

*A preflighted request: a JSON content type, or an authorization header in session eight. The browser first sends an options request asking: may I? Then the real one.*

**CLICK** *This is the preflight. Options slash books, with the origin, and the method it wants. The server answers two oh four, with the allowed origin and headers.*

**DEEP DIVE · CORE** *Why a preflight?*

*Some requests could change things on the server, for example a post with JSON, or a delete. Before sending one, the browser asks the server first, with a harmless request using the OPTIONS method: I want to send a post, from this origin, with these headers. Is that okay? The server answers with the list of what it allows. If the answer is yes, the browser sends the real request. If not, it never sends it.*

*Simple requests, like a plain get, are sent immediately, and only the response is checked.*

*This is a good thing to see in the Network tab. When you press the post button, there are two requests: the options, and then the post.*

## SLIDE 24 · The cors package

*The cors package answers the preflight for you. You give it the allowed origin. The server always replies with that one origin. The browser does the comparing. Do not use a star on an API with logins.*

**CLICK** *Now what CORS is not. It is not security for your API. Thunder Client, curl, and other servers ignore it. It only tells browsers which pages may read the answers. That is why only a browser can show you this error.*

**IF A STUDENT ASKS** *"So can anyone call my API?"*

*Yes. CORS is only a browser rule. A script, curl, or any other program can call your API without any restriction. Protecting the API is the job of authentication, which we do in session eight, and of validation and rate limits. CORS only decides which web pages are allowed to read the answers in a browser.*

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

**WALK THROUGH THE CODE**

*Rate limit is a middleware. I call it with options.*

*Window ms is the length of the time window, in milliseconds. Sixty thousand milliseconds is one minute. The underscore is just a digit separator for readability.*

*Limit is how many requests one client may make in that window. For the demo I use three. A normal value would be a hundred.*

*Standard headers draft seven tells it to add the modern rate limit headers to responses. Legacy headers false turns off the old style ones.*

*Every client is counted by its network address. Each request adds one to its counter. When the counter passes the limit, the middleware answers with a four twenty-nine, without calling the route.*

**DO:** Send `GET /health` four times from Thunder Client.

**YOU SEE** the fourth is `429 Too Many Requests`, with `RateLimit-Policy: 3;w=60`, `RateLimit: limit=3, remaining=0, reset=60`, `Retry-After: 60`.

**CLICK** *This is the response of the fourth request with limit three.*

*Look at the headers. Rate limit policy: three per sixty seconds. Rate limit: the limit is three, none remaining, and it resets in sixty seconds. And retry after: sixty, the standard header that tells a client how long to wait.*

**CLICK** *It stops accidental loops, scrapers, and password guessing from taking the service down. Register it before the routes.*

**DO:** Change the limit back to `100`.

*A limit of three is for the demo. Leaving it there in development is how you lock yourself out. I say it before it happens.*

## SLIDE 26 · Three limits to know

*Three limits to know.*

*Counters live in memory. They reset when the server restarts, and are not shared between copies of it.*

*The client is an IP address. Many students behind one network share one limit.*

*Behind a proxy, every request looks like it comes from the proxy, until the app is told to trust it.*

**CLICK** *A good start, not a security system. Session eight adds a stricter limit on login only.*

**DEEP DIVE · IF TIME** *Let us explain the three.*

*In memory: the counters are kept in the server's own memory. If you restart the server, everyone's counter is zero again. And if you run two copies of your server for more capacity, each copy counts separately, so a client could use the limit twice.*

*By address: a limit per client means per IP address. If a whole university shares one network, all of its students share one limit, and one heavy user can block the others.*

*Behind a proxy: many hosting services put a proxy in front of your server. Every request then arrives from the proxy's address. Without telling Express to trust the proxy and read the real address from a header, every user looks like the same one. We mention this again when we talk about hosting.*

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

*If nobody can learn how to use your API without asking you, it is a private API. Documentation is not a luxury. It is part of the product. In the demonstration session, I will want to see this table.*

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

## If it goes wrong

| Problem | What to do |
|---|---|
| Live Server is not on port 5500 | Check the status bar. Change the `origin` in `cors` to match. |
| You are rate limited | You left the limit at 3. Restart the server after changing it back. |
| `z.flattenError` is not found | The Zod version is old. `npm install zod@latest`. |
| The error handler is not called | It has three parameters instead of four, or it is registered before the routes. |
| You blank | *"Let me read the next point from my notes."* |
