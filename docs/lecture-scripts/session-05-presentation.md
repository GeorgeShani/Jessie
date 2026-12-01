# Session 5 presentation script: Express, in TypeScript

**Tuesday 1 December, 20:00 · up to 90 minutes · the deck: `presentations/sessions/05-express-in-typescript`**
**Pinned sentence:** *Express is a thin layer over what you built last session. Nothing magic happened.*
> **The heaviest first half of the series.** TypeScript and Express in one session. Go slowly in the concept part, and use the deep dives. The live build is short because most of it is deleting code.

**This is Part 1: the presentation.** You only explain. You show the slides, and where a slide has code, you explain what the code does. You type nothing. The live coding demonstrations come later, in Part 2: [session-05-coding.md](session-05-coding.md).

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

**Order of the day.** 1. Present slides 1 to 28. 2. Do the coding session (Part 2). 3. Finish with slides 29 to 31 (homework, checkpoint).

**Time.** The presentation has no fixed length. With the deep dives it takes roughly 45 to 60 minutes. Drop every **IF TIME** block when you are behind.

## Before the presentation

- [ ] Deck open: `cd presentations`, then `node scripts/run.mjs dev 5`, open the address it prints, press **F** for full screen.
- [ ] Discord: voice channel joined, screen share working, text channel open on a second screen.

## The slides in this part

| Slide | Topic |
|---|---|
| 1 | Cover |
| 2 | What we'll do |
| 3 | Does tsx check your types? |
| 4 | tsx runs it. tsc checks it. |
| 5 | Idea 1: annotations and inference |
| 6 | Idea 2: interface, a contract |
| 7 | Idea 3: unions and narrowing |
| 8 | Idea 4: unknown, not any |
| 9 | Idea 5: generics, read only |
| 10 | What it earns, and what it can't |
| 11 | Set it up once |
| 12 | tsconfig: five lines that matter |
| 13 | The compiler, live |
| 14 | A thin layer over http |
| 15 | Which Express? Version 5 |
| 16 | Verbs, paths, parameters |
| 17 | A pipeline, and order |
| 18 | Write one: (req, res, next) |
| 19 | express.json() replaces twenty lines |
| 20 | Three facts, three places the compiler tells the truth |
| 21 | Import the types, honestly |
| 22 | Three files, one idea |
| 23 | createApp({ books }) |
| 24 | The repository contract |
| 25 | Two ways to fold a project |
| 26 | Layers or features: the trade |
| 27 | One request, four layers |
| 28 | The usual failures |
| 29 | TypeScript, and your skeleton |
| 30 | Six myths, busted |
| 31 | You made it! Session 5 ✓ |

---

## SLIDE 1 · Cover

**ON THE SLIDE**

- Node.js · JavaScript on the server
- Session 5
- Express, in TypeScript
- Tue 1 Dec · 20:00
- CS534 · optional workshop

*Welcome to session five. Today we move to TypeScript, and we meet Express, which takes away most of the hard work from last time.*

**CLICK**

Appears:

- Express is a thin layer over what you built last session. Nothing magic happened.

*The sentence for today: Express is a thin layer over what you built last session. Nothing magic happened. Keep that in mind whenever a framework feels mysterious.*

## SLIDE 2 · What we'll do

**ON THE SLIDE**

Jessie's speech bubble: “Welcome back!”

*Welcome back! Here is the plan.*

**CLICK**

Appears:

- 1
- TypeScript, five ideas
- tsx runs, tsc checks

Jessie's speech bubble: “First: TypeScript, in ten minutes.”

*First, TypeScript in ten minutes. Five ideas, enough for everything we do in this course.*

**CLICK**

Appears:

- 2
- Express over http
- routing, Express 5, what changed

Jessie's speech bubble: “Then: Express over http.”

*Then Express, which is a nicer way to write what you already wrote by hand.*

**CLICK**

Appears:

- 3
- Middleware
- a pipeline, and why order is everything

Jessie's speech bubble: “Then: middleware and order.”

*Then middleware, which is the idea that makes Express flexible, and which has one rule about order.*

**CLICK**

Appears:

- 4
- Express's types
- Request , Response , req.body is any

Jessie's speech bubble: “Then: types for Express.”

*Then how the types for Express work, and where they cannot help you.*

**CLICK**

Appears:

- 5
- A structure built for testing
- createApp({ books }) , four layers

Jessie's speech bubble: “Then: structure for testing.”

*And finally a structure for your project that makes testing possible later.*

## SLIDE 3 · Does tsx check your types?

**ON THE SLIDE**

Jessie's speech bubble: “Does tsx check your types?”

*A question. Does tsx check your types?*

**ASK** *Type yes or no in the chat.* Wait.

**CLICK**

Appears:

- Nope.

Jessie's speech bubble: “Nope!”

*No.*

**CLICK**

Appears:

- tsx strips the types and runs the file. Only tsc checks them. Node itself never does.

Jessie's speech bubble: “It only runs your code.”

*Tsx removes the types and runs your file. It never checks them. Only the TypeScript compiler checks types, and Node itself never does. So running your program successfully does not mean your types are correct.*

## SLIDE 4 · tsx runs it. tsc checks it.

**ON THE SLIDE**

- tsx: run

```text
npx tsx src/index.ts
npm run dev    # tsx watch
```

- Removes the types and runs the file. Fast. Checks nothing . A type error still starts the server.
- tsc: check

```text
npm run typecheck
# tsc --noEmit
```

- Reads every file, reports every type error, writes no files ( --noEmit ). Runs nothing.

*This is the first thing to understand about TypeScript tooling. There are two tools with two different jobs, and mixing them up causes confusion.*

*The first one runs your code. It quickly erases the type annotations, since Node does not understand them, and runs what remains. It is fast, and it will happily run code with type errors. The second one only checks. It reads all your files, reports every mistake, and produces nothing. So during development you run with the first, and you check with the second, regularly.*

**CLICK**

Appears:

- Two different jobs. Run npm run typecheck as a habit, before you push.

*Make a habit: run the check before every push. Many editors also run it in the background and underline problems as you type, which gives you the same information earlier.*

## SLIDE 5 · Idea 1: annotations and inference

**ON THE SLIDE**

```ts
const port: number = 3000;           // annotation: you say the type
const name = "Jessie";               // inference: TS works it out (string)

function add(a: number, b: number): number {
  return a + b;
}

add(2, 3);        // 5
add("2", 3);      // error: string is not assignable to number
```

Highlighted now: lines 1-2

*The first idea of TypeScript: you can label values with their types, and TypeScript can often work them out itself. I will walk through the example in three steps, using the highlights.*

*In the first two lines, one variable is labelled explicitly, and the other is left without a label. Both end up with a known type. The first is an annotation: you said it. The second is inference: TypeScript looked at the value and deduced it. Inference is why TypeScript code is not as heavy as people fear.*

**CLICK**

Highlighted now: lines 4-6

*Now a function. Functions are where labels matter most. Here the inputs are labelled, and so is the result. This is a contract: give me two numbers, I give you a number.*

**CLICK**

Highlighted now: lines 8-9

*And now the payoff: calling the function with a text where a number is expected is an error, flagged at the exact line, before you run anything. The mistake that would have become a strange bug at runtime is caught while you type.*

**CLICK**

Appears:

- Annotate function parameters and public boundaries. Where the compiler can infer, leave it out.

*A useful rule: always label function parameters, because there TypeScript cannot guess. Leave out labels where it can infer.*

## SLIDE 6 · Idea 2: interface, a contract

**ON THE SLIDE**

```ts
interface Book {
  id: number;
  title: string;
  author: string;
}

interface BookRepository {
  list(): Promise<Book[]>;
  get(id: number): Promise<Book | undefined>;
  create(input: NewBook): Promise<Book>;
}
```

Highlighted now: lines 1-5

*The second idea: an interface is a contract that describes the shape of an object. Start with the first one: a book has a number id and text for the title and the author. It is not code that runs. It is a description that the compiler uses.*

**CLICK**

Highlighted now: lines 7-11

*The second interface is more interesting. It describes a book repository: the part of the program that keeps the books, with three abilities: list them, find one by id, and create one. Notice that it says what a repository can do, not how it does it. A promise of a book or undefined means: the book might not exist.*

**CLICK**

Highlighted now: all the lines

*Put together, these are a contract. Anything that offers these three abilities is a book repository. Today ours reads a file. In session seven it will read a database. The rest of the application only depends on the contract, so changing the repository will not break anything above it.*

**CLICK**

Appears:

- An interface names a shape. BookRepository is also a promise: anything that does not offer these three methods is rejected, at compile time.

*Notice the last words: at compile time. If a repository is missing a method, or returns the wrong thing, the editor tells you before the program ever runs. The contract is checked, not just written down.*

## SLIDE 7 · Idea 3: unions and narrowing

**ON THE SLIDE**

```ts
function title(book: Book | undefined): string {
  // book.title here would be an error: it might be undefined
  if (book === undefined) {
    return "(not found)";
  }
  return book.title;       // TS now knows: a Book
}

function show(value: string | number) {
  if (typeof value === "string") return value.toUpperCase();
  return value.toFixed(2);   // narrowed to number
}
```

Highlighted now: lines 1-2

*The third idea: a union. A value that can be one of several types. The function on the slide receives a book, or maybe nothing at all. The comment warns us that using it directly would be an error, because it might be missing.*

**CLICK**

Highlighted now: lines 3-7

*The cure is to check. After we have excluded the missing case, TypeScript knows we have a book, so it allows us to use it. This is called narrowing: your checks teach the compiler what is safe.*

**CLICK**

Highlighted now: lines 9-12

*The second function receives text or a number. If we check which one it is, TypeScript narrows inside each branch, and we can use the right operations: text operations in one, number operations in the other. The compiler follows your logic.*

**CLICK**

Appears:

- A | B means one of them. A check (typeof, === undefined) tells the compiler which one it is now.

*So whenever you see a vertical bar in a type, expect to write a check before you use the value. That check is not extra work for the compiler: it is the same check your program needs anyway.*

## SLIDE 8 · Idea 4: unknown, not any

**ON THE SLIDE**

- any: checker off

```js
const data: any = JSON.parse(text);
data.titel.toUpperCase(); // typo, no error
```

- You can do anything with it. Bugs move to runtime.
- unknown: check first

```js
const data: unknown = JSON.parse(text);
data.title;                    // error
if (typeof data === "object" && data !== null) { /* now narrow */ }
```

- "I do not know yet." The compiler forces a check before use.

*The fourth idea is one that protects you from yourself. When you parse JSON, the result could be anything. You have two choices. Calling it any switches the checker off: you can do anything, including typos, and bugs move to runtime. Calling it unknown means: I do not know yet. Then the compiler forces you to check before using it.*

*Compare the two boxes. With the first, a typo in a property name is silently accepted. With the second, using the value without a check is an error.*

**CLICK**

Appears:

- JSON.parse and req.body are exactly where this matters. Session 6 closes the gap with a schema.

*This matters a lot, because data from the network is exactly this case. Today we only learn the mindset. In session six, a schema will do the checking for us.*

## SLIDE 9 · Idea 5: generics, read only

**ON THE SLIDE**

```ts
const all: Promise<Book[]> = books.list();

type Maybe<T> = T | undefined;

const ids = new Set<number>();      // a Set of numbers
const map = new Map<string, Book>();
```

- Promise<Book[]> : a promise that resolves to a list of books
- Array<T> , Set<T> , Map<K, V> : the angle brackets are the type "inside"
- Nobody writes generics today. Everybody reads them.

Highlighted now: lines 1

*The fifth idea is only about reading, not writing. Angle brackets in a type mean: this type is built around another type. A promise of a list of books is a promise that will produce a list of books. A set of numbers, and a map from text to books, are the same idea. You will see these in every library, so recognise them even if you never create your own. First the promise.*

**CLICK**

Highlighted now: lines 3

*The second line defines a type that means a value or nothing. It shows that a type can take a parameter, like a function takes an argument.*

**CLICK**

Highlighted now: lines 5-6

*And the last two show the built-in containers with their contents declared. That tells the compiler what can go in, and what comes out.*

## SLIDE 10 · What it earns, and what it can't

**ON THE SLIDE**

- Routes and storage meet at a boundary . Change one side and the other breaks quietly. The compiler checks that boundary for free.
- Typos, wrong argument types, a missing method, a possibly- undefined value: caught before you run.

Jessie's speech bubble: “Why TypeScript on a back end?”

*Why bother with all this on a back end? Because your routes and your storage meet at a boundary, and when one side changes, the other can break without any error message. Types make the compiler check that boundary for you. Typos, wrong argument types, missing methods, values that might be undefined: all caught before you run.*

**CLICK**

Appears:

- It does not replace tests, and it cannot see what a client sends. req.body is whatever the network delivered.

Jessie's speech bubble: “The boundary between two layers breaks quietly.”

*But be honest about the limits. Types do not replace tests, and they cannot see what a client really sends over the network. The request body is whatever arrived.*

**CLICK**

Appears:

Jessie's speech bubble: “The compiler checks it for free, but not what clients send.”

*So types protect the inside of your program. For the outside, the boundary with the network, we need validation, which is next session.*

## SLIDE 11 · Set it up once

**ON THE SLIDE**

```text
git clone https://github.com/GeorgeShani/express-ts-template books-api
cd books-api
npm install
```

```text
"scripts": {
  "dev": "tsx watch --env-file=.env src/index.ts",
  "build": "tsc",
  "start": "node dist/index.js",
  "check": "npm run typecheck && npm run test && npm run build"
}
```

*Setting up TypeScript by hand takes an hour and is easy to get wrong, so we start from a template that already runs: clone it, and install. You will start your own project the same way.*

*And these scripts make everything one command. Dev runs the server with tsx and restarts it on every save. Build compiles to plain JavaScript in a dist folder, and start runs that build, which is how a server runs in production. And check runs the type check, the tests and the build together: the one command to run before every push.*

**CLICK**

Appears:

- Every version is pinned exactly, with no ^ . typescript , tsx and the @types packages are dev dependencies: types are for you, not for the host.

*Two details in package dot json. The versions have no little hat in front: each one is pinned, so the project installs the same way on every laptop and on a server next year. And the TypeScript tools and type packages are development dependencies, because types are for you, not for the host.*

## SLIDE 12 · tsconfig: five lines that matter

**ON THE SLIDE**

```json
{
  "compilerOptions": {
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "outDir": "./dist"
  }
}
```

| Option | What it does |
|---|---|
| strict | the full set of safety checks. Leave it on |
| noUncheckedIndexedAccess | list[0] might not exist: check before you use it |
| module , moduleResolution | Node's own rules: imports of your own files end in .js |
| outDir | where npm run build writes the JavaScript |

Highlighted now: lines 3-4

*The configuration file can have a hundred options. These five lines, from our template, are the ones that matter today. First, strict mode, which switches on all the safety checks. Leave it on, always. Second, no unchecked indexed access: when you read an item from a list by its position, the compiler reminds you that it might not exist, so you check before you use it.*

**CLICK**

Highlighted now: lines 5-7

*Then two lines that go together: module and module resolution, both node next. That means Node's own rules for modules, and one consequence you will see all day: in imports between our own files, we write dot j s at the end, even though the file is dot t s. That is the name the file will have after the build. And the last line says where the build goes: a dist folder of plain JavaScript, which is what a server runs in production.*

## SLIDE 13 · The compiler, live

**ON THE SLIDE**

```js
// src/oops.ts
import { createStore } from "./store.js";
await createStore("x.json").create(42);
```

Jessie's speech bubble: “Convert store.js to store.ts.”

*Let us see the compiler catch a real mistake. The file calls the store with a number where a new book is expected. We converted the store file to TypeScript first, so the contract exists.*

**CLICK**

Appears:

- npm run typecheck : Argument of type 'number' is not assignable to parameter of type 'NewBook'.

Jessie's speech bubble: “Pass a number where a NewBook is expected.”

*Now we run the check, and the compiler says exactly what is wrong: a number is not a new book. The error names the argument and the expected type.*

**CLICK**

Appears:

- npx tsx src/oops.ts : runs the broken line anyway. Only tsc checks.

Jessie's speech bubble: “tsc names the problem.”

*Good. The compiler names the problem.*

**CLICK**

Appears:

Jessie's speech bubble: “But tsx would have run it anyway!”

*But watch this: running the file with tsx works anyway, and runs the broken line. This is the reason to run the check as a habit. A program that starts is not a program that is correct.*

## SLIDE 14 · A thin layer over http

**ON THE SLIDE**

- Session 4: by hand

```js
const url = new URL(req.url, "http://localhost");
const match = matchRoute(req.method, url.pathname);
if (match.status === 404) return send(res, 404, {...});
// ...read chunks, JSON.parse, status, headers
```

- Express

```js
app.get("/api/books", async (req, res) => {
  res.json(await books.list());
});
```

Jessie's speech bubble: “What is Express?”

*Now Express. Compare the two boxes. On the left is what we wrote last session: parse the address, ask the router, handle the not-found case, then read chunks, parse, set the status and headers. On the right is the Express version of listing books: a route, and one line that sends the list as JSON. Express decides the status and the content type for you.*

**CLICK**

Appears:

- app.listen() returns the same http.Server you built last session. Say it early, repeat it.

Jessie's speech bubble: “The same server object as last session.”

*And remember what lies underneath: Express does not replace the http module. Its listen function returns the very same server object you made last week. Say it early and say it often: no magic.*

**CLICK**

Appears:

Jessie's speech bubble: “Nothing magic happened.”

*Everything Express does is a convenience layer. Nothing magic happened.*

## SLIDE 15 · Which Express? Version 5

**ON THE SLIDE**

- npm install express now installs Express 5 . Many old tutorials show Express 4.
- Async errors: in 5, a rejected promise or an error thrown in an async handler reaches the error middleware by itself . Tutorials for 4 teach a wrapper function. You do not need it.
- Wildcards need a name: /*splat , not * .
- req.body is undefined until a body parser runs (4 gave {} ).

*A practical warning about versions. Express five is what npm gives you today, and most tutorials on the internet were written for Express four. The differences matter to you in four ways. First, errors in async handlers reach the error middleware automatically, and old tutorials teach a wrapper that you no longer need. Second, wildcard routes need a name. Third, the request body is undefined until a body parser runs, where version four gave an empty object. So code that works in a tutorial may behave differently here.*

**CLICK**

Appears:

- If a tutorial's code behaves differently from what is on screen, check which version it was written for.

*When a tutorial's code behaves differently from what you see on screen, the first thing to check is which Express version it was written for.*

## SLIDE 16 · Verbs, paths, parameters

**ON THE SLIDE**

```js
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.get("/api/books/:id", async (req, res) => {
  const id = Number(req.params.id);       // always a string: convert and check
  if (!Number.isInteger(id)) {
    res.status(400).json({ error: "id must be a whole number" });
    return;
  }
  // ...404 when the book does not exist
});

app.get("/api/books", async (req, res) => {
  const limit = typeof req.query.limit === "string"
    ? Number(req.query.limit)
    : undefined;
  // ?limit=2 -> "2"
});
```

Highlighted now: lines 1-3

*Routes. Start with the simplest: when a client asks for the health path, answer with a small JSON saying everything is fine. That is a complete route: a method, a path, and a function.*

**CLICK**

Highlighted now: lines 5-12

*The second route has a parameter, the part after the colon. Express fills it with whatever the client wrote in that position. And an important detail from session four: it is always text. So we convert it to a number and check it. If it is not a whole number, we answer with a four hundred and stop. Another comment reminds us of the missing case: a four oh four when the book does not exist.*

**CLICK**

Highlighted now: lines 14-19

*The third route reads an optional value from the query string. The compiler knows a query value could be many things, so we check that it is text before converting it. The pattern is the same as in the previous session: values from outside are untrusted until checked.*

**CLICK**

Appears:

- app.get, app.post, app.patch, app.delete: one method each. A wrong method on a known path is answered for you.
- express.Router() keeps a group of routes in its own file. The Books API mounts one at /api/books .

*Each method has its own function. And if a client sends, say, a delete to a path that only has a get, Express answers for us. And a router keeps a group of routes in a file of their own. Our Books API has one router for books, mounted at slash API slash books: you will write it in the coding session.*

## SLIDE 17 · A pipeline, and order

**ON THE SLIDE**

- registered in the right order
- Client
- ▶
- logger
- ▶
- express.json()
- ▶
- route
- ▶
- Response
- Each middleware does its job, then calls next(). The route answers last.

Jessie's speech bubble: “Middleware is a pipeline.”

*Middleware is the central idea of Express, and the picture shows it well. A request enters from the left and passes through a chain of functions, each doing one job, until a route finally answers. Think of a security check at an airport: each station does one thing and either lets you pass or stops you.*

**CLICK**

Appears:

Jessie's speech bubble: “Each one gets req, res and next.”

*Every middleware receives the request, the response, and a function called next. Calling next means: I am done, pass it to the next station.*

**CLICK**

Appears:

- express.json() registered AFTER the routes
- The route runs first: req.body is undefined. express.json() never gets its turn for this request.

Jessie's speech bubble: “Order is everything.”

*Order is everything. If the body parser is registered after the routes, then the route runs first, and the body does not exist yet. The parser never gets its turn for that request.*

**CLICK**

Appears:

- logger forgets next()
- The request stops at the logger. Nobody answers. The client waits until it gives up. tsc cannot see this.

Jessie's speech bubble: “Forget next() and the request hangs.”

*And the other classic bug: a middleware that forgets to call next. The request stops there, nobody answers, and the client waits until it gives up. The compiler cannot see this, so it is up to you.*

## SLIDE 18 · Write one: (req, res, next)

**ON THE SLIDE**

```js
function logger(req: Request, _res: Response, next: NextFunction) {
  console.log(`${req.method} ${req.url}`);
  next();                    // pass the request along
}

app.use(logger);             // first
app.use(express.json());     // then the body parser
app.get("/health", (_req, res) => res.json({ status: "ok" }));  // routes
app.use(errorHandler);       // last (session 6)
```

Highlighted now: lines 1-4

*This is a complete middleware, and it is only four lines, so you can see that there is no secret in it. It takes the request, ignores the response, and takes next. It prints the method and the address, so you get a log line for every request. Then it calls next, which passes the request along.*

**CLICK**

Highlighted now: lines 6-9

*And this is how the order is arranged. The logger comes first, so it sees every request. Then the parser, so the body exists. Then the routes. And at the end a special handler for errors, which we write in session six.*

**CLICK**

Highlighted now: all the lines

*The whole chain, in order. Read it from top to bottom as the path a request takes.*

**CLICK**

Appears:

- A middleware either responds (res.json(...)) or calls next(). Never neither.
- It runs for every request that reaches it, in the order you registered it.
- app.use(...) before the routes it should affect.

*Two rules to keep. A middleware either answers or calls next, never neither, or the request hangs. And it runs in the order you registered it, so register it above the routes it should affect.*

## SLIDE 19 · express.json() replaces twenty lines

**ON THE SLIDE**

- Session 4

```js
const chunks = [];
for await (const chunk of req) chunks.push(chunk);
const body = JSON.parse(Buffer.concat(chunks).toString());
// + try/catch for bad JSON
```

- Session 5

```text
app.use(express.json());
// now: req.body
```

*Compare the two boxes. Last session, reading a body took a loop, joining, parsing, and error handling, about twenty lines in total. Now it takes one line, which registers a ready-made parser. After that line, the body is available on the request.*

**CLICK**

Appears:

- It limits the body to 100 kilobytes by default: a security decision someone already made for you.
- A bad JSON body becomes a 400 error before your route runs.
- Registered after the routes, req.body is undefined . The most common Express beginner bug.

*Three consequences to know. It limits the body to about a hundred kilobytes by default: a safety decision someone already made for you. If the JSON is invalid, it answers a four hundred before your route even runs. And if you register it after the routes, the body will be undefined, which is the most common Express beginner bug.*

## SLIDE 20 · Three facts, three places the compiler tells the truth

**ON THE SLIDE**

```text
req.params.id      // string. Convert it: Number(req.params.id), then check for NaN

req.query.limit    // string | string[] | ParsedQs | ParsedQs[] | undefined
                   // a client can send ?limit=1&limit=2, so it is NOT just a string

req.body           // any. No type system can know what a client sent.
                   // Session 6 turns it into a checked type with a schema.
```

Highlighted now: line 1

*Now, what Express's types can and cannot tell you. There are three facts, and each is a place where the compiler tells the truth. Start with the path parameters: always text. If you need a number, convert and check.*

**CLICK**

Highlighted now: lines 3-4

*The query values are more surprising. A client can send the same name twice, so the type is a long list of possibilities, not just text. The compiler is being honest: you must handle all of them.*

**CLICK**

Highlighted now: lines 6-7

*And the body is any. No type system can know what a client will send, so the compiler gives up. Session six replaces this with a schema that actually checks the data.*

**CLICK**

Appears:

- `const limit: number = req.query.limit` is a compile error: Type 'string | (string | ParsedQs)[] | ParsedQs | undefined' is not assignable to type 'number'. Last session's `?limit=abc` bug now has a type.

*Here is the second fact at work. Put the query value straight into a number, and the compiler refuses, and it lists every shape the value could have. Last session, the limit equals a-b-c bug only showed up when we ran the server and sent the request. Now the editor underlines it before we run anything.*

## SLIDE 21 · Import the types, honestly

**ON THE SLIDE**

```ts
import express from "express";
import type { NextFunction, Request, Response } from "express";

function logger(req: Request, _res: Response, next: NextFunction) {
  next();
}
```

```js
// protects nothing
function logger(req: any, res: any, next: any) {}

// removes the red line, not the bug
const book = req.body as Book;

// tsc refuses: no .js at the end
import { createApp } from "./app";
```

*This slide is about honesty with the compiler. On the left is the correct way: import the types explicitly with a type-only import, and use them to describe the middleware's parameters.*

*On the right are three tempting shortcuts. Typing everything as any removes the protection. Casting the body to a book makes the red line go away without making the data safe: you only promised something the compiler cannot verify. The first two silence the compiler without fixing anything. And the third is the mistake you will make most today: an import of our own file without dot j s at the end. Under node next, the compiler refuses it.*

**CLICK**

Appears:

- import type for anything that is only a type. Imports of your own files end in .js : Relative import paths need explicit file extensions… Did you mean './app.js'?
- any and as silence the compiler. They do not fix anything. Session 6 replaces the as Book with real validation.

*Use import type for anything that is only a type: it tells the reader, and it disappears from the built JavaScript. When the compiler complains about a relative import path, it even suggests the fix: add dot j s. And remember that any and casts hide problems, they do not solve them. In session six we replace the cast with real validation.*

## SLIDE 22 · Three files, one idea

**ON THE SLIDE**

| File | Does | Does not |
|---|---|---|
| src/repositories/book.repository.ts | the Book and BookRepository types: the contract for data | know about HTTP |
| src/app.ts | createApp({ books }) : wires the layers, returns the Express app | call listen |
| src/index.ts | creates the real repository, calls createApp , calls listen | contain any routes |

Jessie's speech bubble: “A structure built for testing.”

*Structure matters, and I want you to think about it as a division of responsibility. Three files, three jobs. The first is the repository contract: the book type, and the promise of the only code that touches data. It knows nothing about HTTP. The second builds the Express application from a repository, and it never starts listening. The third, the index file, creates the real repository, builds the app, and starts listening, with no routes of its own.*

**CLICK**

Appears:

- Because app.ts never listens, session 9 can test the whole app without opening a port. Because the repository is passed in, session 7 can swap files for PostgreSQL without touching a route.

Jessie's speech bubble: “app.ts builds the app and does not listen.”

*Why this strange arrangement? Because the app never listens, session nine can test the entire application without opening a port. And because the repository is handed in rather than created inside, session seven can swap a file for a database without touching a single route.*

**CLICK**

Appears:

Jessie's speech bubble: “index.ts creates the real repository and listens.”

*The index file is the only one that knows about the real world: the real repository, the real port.*

**CLICK**

Appears:

Jessie's speech bubble: “Passing the repository in is what makes it testable.”

*Passing the repository in, instead of creating it inside, is what makes the app testable. It is a simple trick with a big payoff.*

## SLIDE 23 · createApp({ books })

**ON THE SLIDE**

```ts
// src/app.ts
export function createApp({ books }: { books: BookRepository }) {
  const app = express();
  app.use(logger);
  app.use(express.json());
  const bookController = createBookController(createBookService(books));
  app.use("/api/books", bookRoutes(bookController));
  return app;
}

// src/index.ts
const file = path.join(import.meta.dirname, "..", "data", "books.json");
const app = createApp({ books: createFileBookRepository(file) });

const PORT = Number(process.env.PORT) || 3000;
app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
```

Highlighted now: lines 1-9

*Here is that structure in code, as you will write it today. The first part is the application file. Its function takes a book repository and builds the Express app: the logger, the parser, and then the layers, wired from the bottom up. The service gets the repository, the controller gets the service, and the routes get the controller, mounted at slash API slash books. Notice that it never starts a server.*

**CLICK**

Highlighted now: lines 11-16

*The second part is the index file. It builds the path to the data file, creates the real repository, builds the app from it, reads the port from the environment with a default, and only then starts listening. This is the only file that actually starts anything.*

**CLICK**

Highlighted now: all the lines

*Both files together. The app is a function of a repository, and the index file wires the real pieces to it.*

**CLICK**

Appears:

- PORT comes from the environment, with a default for your laptop. One line now, and it matters on any host.
- import.meta.dirname builds the data path from the file's own folder (session 3).

*Two details in the index file. The port comes from the environment, because on a hosting platform the platform decides the port, not us. And the data path is built from the file's own folder, as in session three, so it works no matter where you start the program from.*

## SLIDE 24 · The repository contract

**ON THE SLIDE**

```ts
interface BookRepository {
  list(): Promise<Book[]>;
  get(id: number): Promise<Book | undefined>;
  create(input: NewBook): Promise<Book>;
}

createFileBookRepository(file): BookRepository  // today: a JSON file
createPgBookRepository(pool): BookRepository    // session 7: PostgreSQL
```

Highlighted now: lines 1-5

*This is the contract between the service and storage, and it is the most important type of the session. It lists the three things a book repository must be able to do. Everything the service needs is here, and nothing else.*

**CLICK**

Highlighted now: lines 7-8

*Two implementations will satisfy it. Today, one that reads a file. In session seven, one that talks to PostgreSQL with the same three methods. The service will not know the difference.*

**CLICK**

Highlighted now: all the lines

*That is a contract: the service depends on the promise, not on the implementation. That is why a change inside the repository cannot break the service, or any route above it.*

**CLICK**

Appears:

- The service asks for what it needs (list, get, create), not how it is stored.
- Leave one method out of a repository and npm run typecheck refuses: Property 'create' is missing in type … but required in type 'BookRepository'.
- await the repository calls. A missing await on a write answers the client before the file is written.

*Two consequences. The service asks only for what it needs, three abilities, and never how the data is stored. And the contract is enforced: leave one method out of a repository, and typecheck refuses and names the missing method. One more habit: every repository call is awaited. Forget the await on a write, and the client gets its answer before the file is even written.*

## SLIDE 25 · Two ways to fold a project

**ON THE SLIDE**

Left panel, **Layer-based: by job**

```text
src/
  routes/        book.routes.ts   auth.routes.ts
  controllers/   book.controller.ts   auth.controller.ts
  services/      book.service.ts   auth.service.ts
  repositories/  book.repository.ts   user.repository.ts
  middleware/    logger.ts   error-handler.ts
```

One folder per **kind of work**. All the HTTP code sits together, all the storage code sits together.

*Three files are enough today, but a real API grows to thirty. Before it does, you have to decide how to fold it into folders. There are two common answers, and you will meet both in real jobs.*

*The first one sorts files by the job they do. Every file that deals with URLs lives in routes. Every file that reads a request and picks a status code lives in controllers. Services hold the rules of the application. Repositories are the only files that touch storage. Look at the file names: the subject, book or auth, appears in every folder.*

**CLICK**

Appears:

Right panel, **Feature-based: by subject**

```text
src/
  books/   book.routes.ts   book.controller.ts
           book.service.ts   book.repository.ts
  auth/    auth.routes.ts   auth.controller.ts
           auth.service.ts   user.repository.ts
  shared/  logger.ts   error-handler.ts
```

One folder per **part of the product**. Everything about books sits together.

*The second one sorts the same files by subject. Everything about books lives in one folder, everything about accounts in another, and the pieces everyone uses go into shared. Notice: these are exactly the same files with exactly the same names. Only the folders changed.*

## SLIDE 26 · Layers or features: the trade

**ON THE SLIDE**

| | Layer-based | Feature-based |
|---|---|---|
| A new feature (say, reviews) | one file in each layer folder | one new folder |
| A change to one feature touches | several folders | one folder |
| What it teaches | what each layer may and may not do | where a feature begins and ends |
| Fits best | small APIs, one team, few features | large apps, many features, several teams |
| How it goes wrong | folders with hundreds of files | features reaching into each other's insides |

Jessie's speech bubble: “Same files, different folders.”

*So which one is right? Neither, in general. Read the table as a list of costs. Imagine we add reviews to our API. With layers, you open four folders and add one file in each. With features, you create one reviews folder and work inside it.*

*The second row is the everyday cost. With layers, fixing one bug in books can mean jumping between four folders. With features, you stay in one. That is why big teams like features: one team can own one folder.*

*But each style also fails in its own way. Layers fail when a project has fifty features, and the services folder has two hundred files. Features fail when the books folder starts calling the private functions of the auth folder, and the borders disappear.*

**CLICK**

Appears:

The layers are the same in both. Only the folders change. Feature folders still have a controller, a service and a repository inside.

Jessie's speech bubble: “Each one has a cost.”

*This is the part people get wrong. Feature-based is not the opposite of layers. Inside the books folder you still have a controller, a service and a repository, with the same rules. The choice is only about which way you slice first: by job, or by subject.*

**CLICK**

Appears:

Our Books API uses layers: one resource, one team, and you can see each layer's job. Switching later is moving files, not rewriting them.

Jessie's speech bubble: “For a small API, layers are the clearer start.”

*For our Books API we use layers, for two reasons. It is small: books and, later, users. And for learning, layers make each job visible: you will always know which folder a line of code belongs in. If the project grew, you could move to features by moving files. The code inside them would not change.*

**IF A STUDENT ASKS** *"Which one does my project need?"* *Layers. Your project has one main resource and one related resource. Features start to pay off when there are many subjects and several people working on them.*

## SLIDE 27 · One request, four layers

**ON THE SLIDE**

```text
GET /api/books/7
  routes        book.routes.ts       GET /:id  ->  controller.get
  controllers   book.controller.ts   read req.params.id, check it, pick the status code
  services      book.service.ts      the rule: a missing book is a 404
  repositories  book.repository.ts   the only code that knows where books live
```

*Let us follow one request down through the layers. A client asks for book seven. The routes file only matches: GET with an id goes to the controller's get function. It makes no decisions.*

*The controller is the only layer that speaks HTTP. It reads the id out of the URL, which is text, checks that it is a whole number, and later decides between 200 and 404. The service holds the rule of the application, with no HTTP in it: a book that does not exist is an error. And the repository is the only code that knows whether books live in a file or in a database.*

**CLICK**

Appears:

- Each layer only calls **the one below** it. A controller never runs SQL; a repository never sees `req`.
- The repository layer is the **`BookRepository`** contract from the last slides: a file version today, a PostgreSQL version in session 7.

*The rule that keeps this honest is one sentence: each layer only calls the one below it. If you ever see SQL in a controller, or req inside a repository, a layer has leaked. And the repository is not a new idea: it is the contract from three slides ago, now in its own layer.*

**CLICK**

Appears:

createApp builds the chain from the bottom up: repository, then service, then controller, then routes. That is why a test can slide a fake repository underneath.

*Here is why we bother. The pieces are connected in one place, createApp, from the bottom up. The repository is handed to the service, the service to the controller, the controller to the routes. Because the bottom piece is handed in, session nine can hand in a fake one, made of an array, and test everything above it without a database.*

## SLIDE 28 · The usual failures

**ON THE SLIDE**

| Symptom | Cause | Fix |
|---|---|---|
| req.body is undefined | express.json() registered after the routes | register it before |
| the request hangs, no error | a middleware neither answers nor calls next() | call next() |
| stale data on the next request | writeAll / create not awaited | await it |
| session 9 tests cannot start | app.listen() inside app.ts | move it to index.ts |
| Relative import paths need explicit file extensions | an own import without .js | add .js |

Jessie's speech bubble: “Four ways this goes wrong.”

*These are the failures to look out for. Four of them are worth a story. Symptom: the body is undefined. Cause: the parser is registered after the routes. Fix: register it first.*

**CLICK**

Appears:

Jessie's speech bubble: “json after the routes.”

*Symptom: the request hangs and there is no error. Cause: a middleware that neither answers nor calls next. Fix: always do one of the two.*

**CLICK**

Appears:

Jessie's speech bubble: “A middleware with no next.”

*Symptom: tests cannot start in session nine. Cause: listen was called inside the app file. Fix: move it to the index file.*

**CLICK**

Appears:

Jessie's speech bubble: “listen inside app.ts.”

*The other two are quick. Stale data on the next request usually means a write was not awaited. And an error about relative import paths means an import of our own file without dot j s at the end.*

---

# SHOW THE REST AFTER THE CODING SESSION

*Stop here. Go to Part 2, the coding session. When the demonstrations are done, come back and show the slides below.*

---

## SLIDE 29 · TypeScript, and your skeleton

**ON THE SLIDE**

- Convert store.js and try-store.js to TypeScript
- Typed honestly: Item + Repo types, no any, no as cast
- Your subject, in four layers
- GET list, GET one (404 if missing), POST create
- Port from process.env.PORT; data survives a restart
- npm run typecheck: zero errors. Push it
- What does "done" look like? →

Jessie's speech bubble: “Your homework, in two parts!”

*Your homework has two parts, and the second one grows from the first. First, convert your store and its check to TypeScript, and be honest with the types: your own item type, no any, no casts. This converted store becomes the file repository of your project. Second, build your project in the four layers from the coding session, starting from the template: the repository, a service, a controller, and a router, wired together by the app file, with the index file starting the server. Three routes under slash API and your subject: list everything, get one with a four oh four if it is missing, and create.*

*Then the port comes from the environment, and your data survives a restart. And finally the type check has zero errors.*

**CLICK**

Appears:

- ✓

Jessie's speech bubble: “Convert store.js to TypeScript.”

*Start with the conversion.*

**CLICK**

Appears:

Jessie's speech bubble: “Typed honestly: no any.”

*Keep the types honest: no any, no casts.*

**CLICK**

Appears:

Jessie's speech bubble: “Set up your skeleton.”

*Then the skeleton.*

**CLICK**

Appears:

Jessie's speech bubble: “GET list, GET one with a 404, POST.”

*Three routes: list, get with a four oh four, and create.*

**CLICK**

Appears:

Jessie's speech bubble: “Push it!”

*And push it.*

**CLICK**

Appears:

Jessie's speech bubble: “That is what done looks like.”

*When it is done, the check shows zero errors, the server starts, a missing book returns four oh four, and the data is still there after you stop and start the server.*

## SLIDE 30 · Six myths, busted

**ON THE SLIDE**

- myth
- “tsx checks my types.”
- truth
- It only runs the code. npm run typecheck is the check.
- myth
- “any fixes the red line.”
- truth
- It removes the line, not the bug. Use unknown and narrow.
- myth
- “Express does something clever.”
- truth
- Something convenient. app.listen() is still http.
- myth
- “Express 4 code works in 5.”
- truth
- Mostly, but async errors and wildcards changed. Check the tutorial version.
- myth
- “A middleware can just log.”
- truth
- It must answer or call next(), or the request hangs.
- myth
- “req.body is typed.”
- truth
- It is any. A cast is a promise nothing verifies.
- Click to flip the myths →

Jessie's speech bubble: “Think you know?”

*Six myths. Say the correction in your head before I show it.*

**CLICK**

Appears:

Jessie's speech bubble: “Myth one…”

*The runner does not check types. The check command does.*

**CLICK**

Appears:

Jessie's speech bubble: “Myth two…”

*Any removes the red line, not the bug. Use unknown, and narrow.*

**CLICK**

Appears:

Jessie's speech bubble: “Myth three…”

*Express is not clever. It is convenient. The listen call is still the same http server.*

**CLICK**

Appears:

Jessie's speech bubble: “Myth four…”

*Express four code mostly works in five, but async errors and wildcards changed.*

**CLICK**

Appears:

Jessie's speech bubble: “Myth five…”

*A middleware must answer or call next. Logging alone leaves the request hanging.*

**CLICK**

Appears:

Jessie's speech bubble: “Six myths, busted!”

*The request body is not typed. A cast is only a promise that nothing verifies.*

## SLIDE 31 · You made it! Session 5 ✓

**ON THE SLIDE**

- Push your skeleton and post it in #homework as S5
- Stuck? Tag me: @Jessie
- Next: REST, validation, errors and API safety

*You made it! Push your skeleton and post it in the homework channel with S five. Next time: REST, validation, errors, and API safety. Thank you!*


---

# Questions students often ask

**IF A STUDENT ASKS** *"Is TypeScript a different language?"*

*It is a superset of JavaScript: every valid JavaScript file is almost valid TypeScript, and TypeScript adds type labels on top. After the check, the labels are removed, and plain JavaScript remains.*

**IF A STUDENT ASKS** *"What is the difference between interface and type?"*

*For describing the shape of objects they are almost the same. An interface can be extended and merged in more ways, and a type alias can name any type, including unions. For this series we use interface for object shapes. You can use either.*

**IF A STUDENT ASKS** *"What does the question mark after a property mean?"*

*An optional property: it may be present or absent. For example details question mark colon unknown, in an error class. It means the type is unknown or undefined.*

**IF A STUDENT ASKS** *"What is the exclamation mark after a value, like req dot user exclamation mark?"*

*The non-null assertion. It tells the compiler: I know this is not undefined. Like as, it is a promise that nothing verifies. Use it only when you are certain, for example right after middleware has set the value.*

**IF A STUDENT ASKS** *"What does the underscore in underscore req mean?"*

*Just a naming convention for a parameter that the function receives but does not use. The compiler and other developers understand it as intentional.*

**IF A STUDENT ASKS** *"Why Express and not something newer?"*

*Express is the most widely used and documented. Newer tools like Fastify and NestJS are on the where-to-go-next list. Everything you learn here transfers: routes, middleware, and request and response objects exist in all of them.*

**IF A STUDENT ASKS** *"What is npx?"*

*Npx runs a package's command without installing it permanently, or runs one that is installed in the project. We used it for tsx.*

**IF A STUDENT ASKS** *"Do I need to compile before deploying?"*

*Not in this series: we run through tsx. Larger teams often compile to JavaScript with tsc and run the plain JavaScript. That is on the where-to-go-next list.*

---

