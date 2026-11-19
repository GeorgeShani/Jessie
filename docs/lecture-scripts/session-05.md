# Session 5 script: Express, in TypeScript

**Tuesday 1 December, 20:00 · up to 90 minutes · the deck: `presentations/sessions/05-express-in-typescript`**

**Pinned sentence:** *Express is a thin layer over what you built last session. Nothing magic happened.*

> **The heaviest first half of the series.** TypeScript and Express in one session. Go slowly in the concept part, and use the deep dives. The live build is short because most of it is deleting code.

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

**Time warning.** With the deep dives this fills the whole 90 minutes. Drop the **IF TIME** blocks when you are behind.

**Rules for nerves.** Short sentences, one breath each. You may read everything.

---

## Before the session (15 minutes before)

- [ ] Deck: `cd presentations`, `node scripts/run.mjs dev 5`, press **F**.
- [ ] VS Code: a new folder `session-05`. Terminal ready. Large font. Thunder Client open.
- [ ] Make sure everyone installed the TypeScript tools from the message after session 4 (a quick check: `npx tsx --version`).
- [ ] A finished copy: `docs/demo/s05`. `tsconfig.json` is also in the shared repository.
- [ ] Copy your session 4 `store.js` and `data/books.json` into `session-05` so you can convert it.

## The map of the 90 minutes

| Minutes | What | Slides | VS Code |
|---|---|---|---|
| 0 to 10 | Review: the "most annoying things" lists | 1 to 3 | none |
| 10 to 20 | TypeScript in ten minutes | 4 to 10 | none |
| 20 to 35 | Express, middleware, types, structure | 14 to 25 | none |
| 35 to 41 | Set TypeScript up | 11, 12 | V1 |
| 41 to 46 | Convert the store. **Pause at 45** | 13 | V2 |
| 46 to 51 | Port session 4 to Express, split the files | 22, 23 | V3, V4 |
| 51 to 57 | Middleware, and the failure | 17, 18 | V5, V6 |
| 57 to 65 | Routes wired to the store, a compiler failure | 16, 19, 20, 21, 24 | V7, V8 |
| 65 to 85 | **Classwork** (you stay quiet) | 26 | none |
| 85 to 90 | Wrap-up | 26 to 28 | `git tag` |

If you fall behind: drop every **IF TIME** block, say the Router split and the static files instead of showing them. **Never cut** the compiler failure or forgetting `next()`.

---

# 0 to 10 minutes · Review

## SLIDE 1 · Cover

*Welcome back. This is session five: Express, in TypeScript.*

*The pinned sentence: Express is a thin layer over what you built last session. Nothing magic happened.*

## SLIDE 2 · What we'll do

**CLICK** five times.

**CLICK** *One: TypeScript in five ideas. Tsx runs, tsc checks.*

**CLICK** *Two: Express over http. Routing, Express five, and what changed.*

**CLICK** *Three: middleware. A pipeline, and why order is everything.*

**CLICK** *Four: Express's types. Request, Response, and why req dot body is any.*

**CLICK** *Five: a structure built for testing. Create app with a store, and three files.*

**DO:** *Before we start, I will read out some of your lists of the most annoying things you wrote by hand last session.*

*Read two or three from the homework channel.* Then say:

*Routing. Reading the body. Status codes. Headers. That is exactly today. Express removes most of that list.*

---

# 10 to 20 minutes · TypeScript in ten minutes

## SLIDE 3 · "Does tsx check your types?"

*A question. Does tsx check your types?*

**ASK** Wait.

**CLICK** *Nope.*

**CLICK** *Tsx strips the types and runs the file. Only tsc checks them. Node itself never does.*

**DEEP DIVE · CORE** *First, what is TypeScript?*

*TypeScript is JavaScript with types added. A type is a label that says what kind of value something is: a number, a piece of text, a list of books. You write the labels in your code. A program called the compiler reads your code, checks that you use every value according to its label, and reports mistakes before you run anything.*

*Here is the important part: the types exist only while you write and check. When the code runs, the types are gone. They are erased. What runs is plain JavaScript. So TypeScript does not make your program faster, and it does not protect you at runtime from bad data that arrives from outside. It protects you from your own mistakes while you write.*

*Why add it? Because most beginner bugs are of one kind: you assumed a value was one thing, and it was another. A typo in a property name. A function that expects a number, and you gave it text. A value that might be undefined, and you forgot. TypeScript finds these at once, in the editor, with a red line, instead of in front of a user.*

## SLIDE 4 · tsx runs it. tsc checks it.

*Two tools, two jobs.*

*Tsx runs your TypeScript. It removes the types and runs the file. It is fast. It checks nothing. A type error still starts the server.*

*Tsc checks. It reads every file, reports every type error, writes no files, and runs nothing. That is the dash dash no emit flag.*

**CLICK** *Two different jobs. Run npm run typecheck as a habit, before you push.*

**DEEP DIVE · CORE** *Why two tools?*

*Node cannot read TypeScript on its own, at least not the complete language. So we need something to turn it into JavaScript. Tsx does that. It uses a very fast tool that simply deletes the type labels, and then it hands the clean JavaScript to Node. Deleting is quick, which is why tsx is quick. But it means tsx never looks at whether your types are right.*

*Tsc is the real TypeScript compiler. It does the slow and careful work: it analyses how every value flows through every file. That is the check. It can also write JavaScript files, but we turn that off with no emit, because tsx runs the code for us.*

*So your daily routine: tsx runs your code while you develop. And you run the check, npm run typecheck, regularly. Many editors run the check in the background and show the red lines as you type.*

## SLIDE 5 · Idea 1: annotations and inference

*Idea one. Annotations and inference.*

**CLICK** *Port colon number is an annotation. I tell TypeScript the type. Name equals Jessie is inference. TypeScript works out it is a string.*

**CLICK** *A function with typed parameters and a typed result. Add two and three is five.*

**CLICK** *But add the string two and three is an error. A string is not assignable to a number.*

**CLICK** *Annotate function parameters and the edges of your code. Where the compiler can infer, leave it out.*

**DEEP DIVE · CORE** *Let us read the example slowly.*

*Const port, colon, number, equals three thousand. The colon and the word number is the annotation. I am saying: port is a number. Later, if I try to put text into port, the compiler refuses.*

*Const name equals Jessie. No annotation. But TypeScript looks at the value, a piece of text, and infers that name is a string. You get the safety without writing the label. This is called type inference, and it works in most places.*

*The function add takes a colon number and b colon number, and after the brackets, colon number again. That last one is the return type. So: add takes two numbers, and gives back a number.*

*The call add of two and three is fine. But add of the text two, and three, is an error: the argument of type string is not assignable to the parameter of type number. The compiler stops you, and the error is at the exact place.*

*The rule of thumb: always write the types of function parameters, because there TypeScript cannot guess. Leave out the types where it can infer, like the type of a variable that you set to a value.*

## SLIDE 6 · Idea 2: interface, a contract

*Idea two. An interface is a contract.*

**CLICK** *A Book has an id, a title, an author.*

**CLICK** *A Store has three methods: list, get, and create.*

**CLICK** *An interface names a shape. Store is also a promise: anything that does not offer these three methods is rejected, at compile time.*

**DEEP DIVE · CORE** *What is an interface?*

*An interface describes the shape of an object: which properties it has, and which types they are. Book says: an object with an id that is a number, a title that is a text, and an author that is a text. Once I have written it, I can say that a function takes a Book, and the compiler checks every use.*

*An interface can also describe methods. Store says: an object with a method list that takes nothing and returns a promise of an array of books. A method get that takes an id, a number, and returns a promise of a book or undefined. And a method create that takes a new book and returns a promise of the stored book.*

*Two important facts. First: TypeScript checks the shape, not the name. Any object that has these three methods counts as a Store, whether it comes from a file, from a database, or from a test. This is called structural typing, and it is what makes our design work. Second: an interface exists only for the compiler. It disappears when the code runs.*

*That is why this is a contract. Anyone who wants to be a store must offer those three methods, or the compiler says no.*

## SLIDE 7 · Idea 3: unions and narrowing

*Idea three. Unions and narrowing.*

**CLICK** *A book or undefined. Inside the function, book dot title would be an error: it might be undefined.*

**CLICK** *So I check. If the book is undefined, return not found. After that check, TypeScript knows it is a Book.*

**CLICK** *And a string or a number. If type of value is string, use string methods. Otherwise it has narrowed to a number.*

**CLICK** *A pipe B means one of them. A check tells the compiler which one it is now.*

**DEEP DIVE · CORE** *A union is a type made of alternatives. The vertical bar means "or". Book or undefined means: this value is either a Book, or it is undefined. That is the honest type of a lookup that may find nothing.*

*Now, if I try to read the title of a value that might be undefined, the compiler stops me. Because at runtime that would crash with: cannot read properties of undefined. TypeScript found the crash before it happened. This single feature, the strict checking of undefined, prevents a huge number of real bugs.*

*How do I use the value then? I check. If book equals equals equals undefined, I return. After that if, in the rest of the function, TypeScript knows that book cannot be undefined, so it must be a Book. The type became narrower. That is called narrowing.*

*Narrowing works with several checks. Type of value equals equals equals string narrows to string. Checking against undefined or null narrows the others. Inside the if, the type is the narrow one. After it, TypeScript keeps track.*

## SLIDE 8 · Idea 4: unknown, not any

*Idea four. Unknown, not any.*

*Any switches the checker off. You can do anything with it. A typo like titel gives no error. The bug moves to runtime.*

*Unknown says: I do not know yet. The compiler forces you to check before you use it.*

**CLICK** *JSON dot parse and req dot body are exactly where this matters. Session six closes the gap with a schema.*

**DEEP DIVE · CORE** *Let us compare them with a story.*

*Any is a box with no label, and a sign that says: trust me, do whatever you want with what is inside. You can call any method on it, read any property, pass it anywhere. TypeScript stops checking. If you misspell a property, nothing warns you. The error appears at runtime, in front of a user.*

*Unknown is a box with a label that says: contents not known. You can put anything in. But you cannot use what is inside until you have checked what it is. If you try to read a property of an unknown value, the compiler refuses. You must first check, for example with type of, and then the type narrows.*

*Where do unknown things come from? Everything from outside your program. JSON dot parse returns any, which is a danger, so we put it into unknown on purpose. A request body. A file. A network answer. All of them are unknown until verified.*

*The habit: when you do not know the type, say unknown, and check. Never say any to silence a red line. Any hides the bug. It does not fix it.*

## SLIDE 9 · Idea 5: generics, read only

*Idea five. Generics. We only read them.*

**CLICK** *Promise of Book array. A promise that resolves to a list of books.*

**CLICK** *Maybe of T. A type that takes another type.*

**CLICK** *Set of number. Map of string and Book. The angle brackets are the type inside.*

*Nobody writes generics today. Everybody reads them.*

**DEEP DIVE · CORE** *What is the idea?*

*A generic is a type with a gap, and you fill the gap with another type. A box that can hold anything, but you say what, when you use it.*

*Promise of Book array: a promise, whose value, when it arrives, is an array of Books. The angle brackets say what is inside the promise.*

*Set of number: a set that holds numbers. Map of string and Book: a map whose keys are strings and whose values are Books.*

*You will see generics everywhere in libraries and in error messages. Today you only need to read them: the thing in angle brackets is the type inside. Writing your own generics is for later, and it is on the where-to-go-next list.*

## SLIDE 10 · What it earns, and what it can't

*Why TypeScript on a back end?*

*Routes and storage meet at a boundary. Change one side, and the other breaks quietly. The compiler checks that boundary for free.*

**CLICK** *And what it cannot do. It does not replace tests. It cannot see what a client sends. Req dot body is whatever the network delivered.*

**DEEP DIVE · CORE** *Imagine the route calls store dot create with a title and an author. Next month you rename author to writer in the store. Without types, everything still runs, and the data silently gets undefined authors. With types, the compiler immediately shows a red line in every place that still says author.*

*But here is the limit, and I want you to remember it. TypeScript checks your code against your declarations. It cannot check the real world. If a client sends a body without a title, TypeScript has no idea. The types describe what you hope arrives. Only validation, which we do next session, checks what actually arrived.*

---

# 20 to 35 minutes · Express and structure

## SLIDE 14 · A thin layer over http

*Now Express.*

*On the left, session four, by hand: parse the URL, match the route, send errors, read chunks, parse JSON.*

*On the right, Express. App dot get books, and res dot json of await store dot list.*

**CLICK** *App dot listen returns the same http server you built last session. Nothing magic happened.*

**DEEP DIVE · CORE** *What is Express?*

*Express is a library, a package of code, that sits on top of Node's http module. It does not replace it. It gives you a nicer way to do the things you did by hand: matching routes, reading the body, sending JSON, handling errors.*

*It is a framework in the sense that it organizes the shape of your program: you register routes and middleware, and Express calls them for you. But it is small. Under the hood, app dot listen creates the same http dot create server you wrote last session, and passes it a function that runs Express's logic.*

*Why use it at all? Because the hard way takes more code, and every project repeats the same work. A tool that thousands of developers share has been tested, documented, and has many ready-made helpers. It is the most widely used Node web framework, so what you learn here you will meet everywhere.*

## SLIDE 15 · Which Express? Version 5

*Which Express? Version five.*

*Npm install express now installs Express five. Many old tutorials show Express four.*

*One: async errors. In five, a rejected promise, or an error thrown in an async handler, reaches the error middleware by itself. Tutorials for four teach a wrapper function. You do not need it.*

*Two: wildcards need a name. Slash star splat, not just a star.*

*Three: req dot body is undefined until a body parser runs. In four it was an empty object.*

**CLICK** *If a tutorial's code behaves differently from what is on screen, check which version it was written for.*

## SLIDE 16 · Verbs, paths, parameters

**CLICK** *Three routes. First: app dot get health.*

**CLICK** *Second: app dot get books slash colon id. A route parameter. It is always a string, so I convert it and check.*

**CLICK** *Third: app dot get books. The query string. It can be a string, or something else, so I check its type.*

**CLICK** *Get, post, patch, delete: one method each. A wrong method on a known path is answered for you. Express dot Router splits routes across files. Today, optional.*

**DEEP DIVE · CORE** *Let us read the first three routes slowly.*

*App dot get takes a path and a function. It says: when a get request arrives for this path, call this function. The function receives req and res, the same two objects as in plain Node, but Express has added helpful things to them.*

*Res dot json takes an object, converts it to JSON text, sets the content type header to application slash JSON, and sends it. That replaces our whole send helper in one call.*

*Notice the underscore in underscore req. When a function receives a parameter that it does not use, a common convention is to start its name with an underscore. It tells the reader, and the compiler, that I know I am not using it.*

*The second route has a colon in the path: slash books slash colon id. The colon marks a route parameter: a part of the path that changes. A request for slash books slash seven matches, and Express puts the text seven into req dot params dot id. It is always a string. So I convert it with Number, and check Number dot is integer, as in session four. If it is not a whole number, I answer four hundred with res dot status of four hundred dot json. The status call sets the code and returns the response, so I can chain json after it.*

*The third route reads the query string, which Express parses for me into req dot query. If limit is a string, I convert it. Otherwise it is undefined. I will explain in a moment why it can be something other than a string.*

*What did Express do for me, compared with last session? It matched the method and the path, parsed the query, and gave me json and status helpers. And a wrong method on a known path gets a four oh four or a four oh five without my help.*

## SLIDE 17 · A pipeline, and order

*Middleware. A pipeline, and order.*

**CLICK** *In the right order: logger, then express dot json, then the route. Each does its job, then calls next. The route answers last.*

**CLICK** *Now, express dot json registered after the routes. The route runs first. Req dot body is undefined.*

**CLICK** *And a middleware that forgets next. The request stops there. Nobody answers. The client waits until it gives up. TypeScript cannot see this.*

**DEEP DIVE · CORE** *What is middleware?*

*Middleware is a function that sits in the middle of the road between the request and your final route. Express keeps a list of such functions, in the order you registered them. When a request arrives, Express calls the first one. When that one finishes its job, it calls next, and Express calls the second one. And so on, until some function sends a response, which ends the journey.*

*Think of an airport. Passport control, security check, boarding gate. Every passenger goes through them in order. Each station either lets you through, or stops you. If a station forgets to let you through, you wait there forever.*

*A middleware gets three things: the request, the response, and next. It can look at the request or change it. For example, a body parser reads the body and puts the result into req dot body. It can send a response itself and stop the chain, for example to refuse a request. Or it can call next to pass the request on.*

*Order is everything. If you register the body parser after your routes, the route already ran, and the body was not parsed yet. If you register the logger after the routes, requests that a route already answered never reach it.*

*And the one rule: a middleware must either send a response or call next. If it does neither, the request hangs, and the client waits until a timeout. There is no error anywhere, which makes it hard to find.*

## SLIDE 18 · Write one: (req, res, next)

**CLICK** *This is a middleware. Three arguments. It logs, then calls next.*

**CLICK** *The order matters: logger first, then the body parser, then the routes, then the error handler last. That is session six.*

*A middleware either responds, or calls next. Never neither. It runs for every request that reaches it, in the order you registered it.*

## SLIDE 19 · express.json() replaces twenty lines

*Session four, we wrote chunks, joined, parsed, and handled bad JSON. Session five: app dot use express dot json. And now there is req dot body.*

**CLICK** *It limits the body to one hundred kilobytes by default. A security decision someone already made for you. A bad JSON body becomes a four hundred before your route runs.*

*And if you register it after the routes, req dot body is undefined. The most common Express beginner bug. Watch for it.*

**DEEP DIVE · CORE** *Express dot json is itself a middleware. It checks whether the request has a content type of JSON. If so, it reads the stream of chunks, joins them, parses the text, and stores the object in req dot body. Exactly what we wrote by hand. Then it calls next.*

*Why the hundred kilobyte limit? Imagine a stranger sends you a body of five gigabytes. If the server tried to read it all into memory, it would crash. A default limit protects you. If you need more, you can raise it on purpose.*

*And if the body is not valid JSON, the parser throws an error, and Express answers with four hundred before your route is called. That saves you from writing the try and catch.*

## SLIDE 20 · Three facts, three places

*Express's types. Three facts.*

**CLICK** *Req dot params dot id is a string. Convert it, and check for NaN.*

**CLICK** *Req dot query dot limit is a string, or an array, or an object, or undefined. A client can send limit equals one and limit equals two.*

**CLICK** *Req dot body is any. No type system can know what a client sent. Session six turns it into a checked type.*

**CLICK** *Writing const limit colon number equals req dot query dot limit is a compile error. Read the long message aloud. Last session's limit equals abc bug now has a type.*

**DEEP DIVE · CORE** *Why is req dot query so complicated?*

*A query string can repeat a name. Slash books question mark limit equals one ampersand limit equals two. What should limit be? The library that parses it gives you an array with both values. And a query can even have nested forms, like limit open bracket a close bracket equals one, which becomes an object. So the honest type is: a string, or an array of strings, or an object, or an array of objects, or undefined. That long type with ParsedQs in it is the compiler telling the truth about what a stranger could send.*

*This is a wonderful example of TypeScript catching a real bug. Last session, our code did Number of the limit. If someone sent two limits, we would convert an array to a number, which gives NaN. Today the compiler stops us from ignoring that case.*

*Req dot body is any, because nobody can know what a stranger sends. TypeScript gives up here and says any. That is a gap, and we close it next session.*

## SLIDE 21 · Import the types, honestly

*Import types honestly.*

*Use import type for anything that is only a type. If you forget, TypeScript says: Book is a type, and must be imported using a type-only import.*

*The wrong ways: any, which protects nothing. And as Book, which removes the red line, not the bug.*

**CLICK** *Any and as silence the compiler. They do not fix anything. Session six replaces the as Book with real validation.*

**DEEP DIVE · CORE** *Two things.*

*Import type. Types do not exist at runtime. If you import something that is only a type with a normal import, the compiler would have to guess whether to keep or delete the import. With the setting verbatim module syntax, we remove the guess: a normal import is always kept, and an import type is always deleted. So types must be imported with import type. It is a small habit, and the compiler reminds you.*

*The word as. It is called a type assertion. Writing req dot body as Book tells the compiler: trust me, this is a Book. But a client can send anything. If it is not a Book, the compiler will not notice, and the bug appears later. A cast is a promise that nothing verifies. It makes the red line disappear. It does not make the code correct.*

## SLIDE 22 · Three files, one idea

*The structure. Three files.*

*Store dot ts: the Book and Store types, and the only code that touches data. It knows nothing about HTTP.*

*App dot ts: create app with a store. It builds and returns the Express app. It does not call listen.*

*Server dot ts: creates the real store, calls create app, calls listen. No routes.*

**CLICK** *Because app dot ts never listens, session nine can test the whole app without opening a port. Because the store is passed in, session seven can swap files for PostgreSQL without touching a route.*

**DEEP DIVE · CORE** *This structure has a name, and a reason. The principle is: separate the parts that change for different reasons.*

*The store changes when we change how data is saved. The app changes when we change the routes. The server file changes when we change how it starts. Keeping them apart means a change in one does not break the others.*

*Passing the store into create app, instead of letting the app create it, is called dependency injection. It sounds big, but it means only this: the app does not decide which store it uses. Whoever builds the app decides. Today we give it a file store. In session seven we give it a database store. In session nine we give it a fake store for tests. And the app code never changes.*

*This is the most important design idea in the series. Remember it.*

## SLIDE 23 · createApp({ store })

**CLICK** *In app dot ts: create app takes a store, builds an Express app, adds the logger and express dot json, adds routes that call the store, and returns it.*

**CLICK** *In server dot ts: build the data path from the file's own folder, create the store, create the app, and listen on a port from the environment.*

*Port comes from the environment, with a default for your laptop. One line now, and it matters on any host.*

## SLIDE 24 · The Store contract

**CLICK** *The Store interface. List, get, create.*

**CLICK** *Today it is a JSON file. Session seven is PostgreSQL. Same three methods.*

*Routes ask for what they need, not how it is stored. Leave one method out and typecheck refuses. And await the store calls: a missing await on a write answers the client before the file is written.*

## SLIDE 25 · The usual failures

*Five usual failures, with the fix for each. Look at them later. Remember two: express dot json after the routes, and listen inside app dot ts.*

---

# 35 to 41 minutes · Set TypeScript up

## SLIDE 11 · Set it up once

**VS CODE** Open the empty `session-05` folder.

**RUN**

```
npm init -y
npm pkg set type=module
npm install express
npm install -D typescript tsx @types/node @types/express
```

**WALK THROUGH THE CODE**

*Line one creates package dot json, as in session one.*

*Line two. Npm pkg set changes a field in package dot json from the command line. Here it sets type to module. Same as editing the file by hand.*

*Line three installs Express. It goes under dependencies, because the running program needs it.*

*Line four installs four things, with dash capital D, which means dev dependencies: things needed only while developing. Typescript is the compiler. Tsx is the runner. And two packages whose names start with at types. These are type definitions. Node and Express are written in JavaScript, which has no types. The community writes separate packages that describe their types, in a project called DefinitelyTyped. Types node describes Node's modules, and types express describes Express. They contain only type information, no code.*

*Why dev dependencies? Types are for you, while writing. The running program does not need them.*

*Npm eleven may print install scripts warnings. They are not errors.*

**VS CODE** Add the scripts to `package.json`.

**TYPE**

```json
"scripts": {
  "dev": "tsx watch --env-file=.env src/server.ts",
  "start": "tsx src/server.ts",
  "typecheck": "tsc --noEmit"
}
```

**WALK THROUGH THE CODE**

*Three scripts.*

*Dev: tsx watch runs the file and restarts it every time a file changes. Dash dash env dash file loads the dot env file, as in session one. We will need that for the port. Dev is what you use all the time while developing.*

*Start: tsx, without watch. Runs once. That is how a simple server would start in production.*

*Typecheck: tsc, dash dash no emit. Check the types, write nothing.*

## SLIDE 12 · tsconfig: five lines that matter

**VS CODE** Create `tsconfig.json`.

**TYPE**

```json
{
  "compilerOptions": {
    "target": "es2022",
    "module": "esnext",
    "moduleResolution": "bundler",
    "strict": true,
    "noEmit": true,
    "skipLibCheck": true,
    "erasableSyntaxOnly": true,
    "verbatimModuleSyntax": true,
    "types": ["node"]
  },
  "include": ["src"]
}
```

**WALK THROUGH THE CODE**

*Tsconfig dot json is the settings file for the compiler. Each line is one setting.*

*Target es2022: which version of JavaScript the code may use. Module esnext: use the modern import and export. These two matter little, because we do not output code anyway.*

*Module resolution bundler: how the compiler finds imported files. With bundler, we can write import from dot slash store without the dot js at the end. It is friendlier.*

*Strict true: the big switch. It turns on the full set of safety checks, including the check for undefined and null, and the rule that every parameter needs a type. Always leave it on.*

*No emit true: the compiler only checks and writes no files.*

*Skip lib check: do not check the type files inside node modules. Saves time, avoids errors that are not yours.*

*Erasable syntax only: forbids a few TypeScript features that cannot be simply erased, like enum, namespace, and shortcut constructors. It keeps TypeScript as just JavaScript with labels on top. That is exactly the design for tsx and Node.*

*Verbatim module syntax: the import type rule we talked about.*

*Types, node: include the Node type definitions. And include src: check the files in the src folder.*

*Five lines matter: strict, no emit, module resolution bundler, and the pair erasable syntax only and verbatim module syntax.*

---

# 41 to 46 minutes · Convert the store

## SLIDE 13 · The compiler, live

**VS CODE** Create a folder `src`. Move `store.js` into it and rename it `store.ts`. Replace its content.

**TYPE** `src/store.ts`

```ts
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

export interface Book {
  id: number;
  title: string;
  author: string;
}

export interface NewBook {
  title: string;
  author: string;
}

// What the routes need from storage. A file today, PostgreSQL in session 7.
export interface Store {
  list(): Promise<Book[]>;
  get(id: number): Promise<Book | undefined>;
  create(input: NewBook): Promise<Book>;
}

export function createStore(filePath: string): Store {
  async function readAll(): Promise<Book[]> {
    try {
      return JSON.parse(await readFile(filePath, "utf-8"));
    } catch (err) {
      if (err instanceof Error && "code" in err && err.code === "ENOENT") return [];
      if (err instanceof SyntaxError) throw new Error(`${filePath} does not contain valid JSON`);
      throw err;
    }
  }

  async function writeAll(books: Book[]): Promise<void> {
    await mkdir(path.dirname(filePath), { recursive: true });
    await writeFile(filePath, JSON.stringify(books, null, 2));
  }

  return {
    list: readAll,
    async get(id) {
      return (await readAll()).find((book) => book.id === id);
    },
    async create(input) {
      const books = await readAll();
      const book: Book = { id: Math.max(0, ...books.map((b) => b.id)) + 1, ...input };
      books.push(book);
      await writeAll(books);
      return book;
    },
  };
}
```

**WALK THROUGH THE CODE**

*Same store as session three, with types. Let us go through what is new.*

*The three interfaces. Book: id, title, author. New book: the same without the id, because the store creates the id. Store: the three methods, with promises, since file access is async. Notice get returns a promise of Book or undefined: it may find nothing.*

*Create store takes a file path of type string, and returns a Store. The compiler will check that the object I return really has those three methods, with the right types.*

*Inside, two private helper functions. Read all returns a promise of an array of Books. In the catch, the error is of unknown type, so I cannot just read err dot code. I narrow it: first, is it an Error? Does it have a property called code? Only then can I compare the code. This is the unknown habit from earlier. Write all takes the books and writes them.*

*The returned object. List is simply read all. Get reads all and uses dot find, which returns the first book whose id matches, or undefined. And create reads all, makes the new book, and saves.*

*The new id. Math dot max of zero and then three dots and books dot map of b arrow b dot id. Books dot map gives the list of all ids. The three dots spread that list into separate arguments for Math dot max. I include a zero so that, if there are no books, the maximum is zero rather than minus infinity. Then plus one. So the new id is one more than the highest existing id. That is better than counting the books, because it does not break after a deletion.*

*Then the new book is the id, followed by three dots and input, which copies title and author into it. Push, write, and return the book.*

**RUN**

```
npm run typecheck
```

**YOU SEE** no output. No output means no errors.

*No output is the good result. The compiler says nothing when everything is fine.*

*Now the scripted failure.*

**VS CODE** Create `src/oops.ts`.

**TYPE**

```ts
import { createStore } from "./store";
await createStore("x.json").create(42);
```

**WALK THROUGH THE CODE**

*I create a store, and I call create with the number forty-two. But create expects a new book object, with a title and an author. A number is not a book. This is a mistake, on purpose.*

**RUN**

```
npm run typecheck
```

**YOU SEE** `Argument of type 'number' is not assignable to parameter of type 'NewBook'.`

**CLICK** *Read it aloud with me. Argument of type number is not assignable to parameter of type NewBook. The compiler found it before I ran anything.*

**RUN**

```
npx tsx src/oops.ts
```

**CLICK** *But tsx runs the broken line anyway. It even writes an x dot json. Only tsc checks.*

**DO:** Delete `src/oops.ts` and `x.json`.

**PAUSE at 45 minutes.** *Two minutes. Questions in the text channel.*

---

# 46 to 51 minutes · Port session 4 to Express

## SLIDE 22 · Three files (go back)

**VS CODE** Create `src/app.ts`.

**TYPE**

```ts
import express from "express";
import type { Store } from "./store";

export function createApp({ store }: { store: Store }) {
  const app = express();
  app.use(express.json());

  app.get("/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  return app;
}
```

**WALK THROUGH THE CODE**

*Line one imports Express, a normal import. Line two imports only the type Store, with import type, because it is only a type.*

*Create app is an exported function. Its parameter is written in a special way: curly brackets with store inside. That is destructuring: the function receives an object, and takes the property store out of it. After the colon, the type of that parameter: an object with a property store of type Store.*

*Inside: express with brackets creates the application, the thing that holds your routes. App dot use of express dot json registers the body parser middleware.*

*Then the first route. App dot get, the path slash health, and a function. Res dot json sends the object status ok as JSON, with the right content type. One line replaces our whole send helper.*

*And finally, return app. Create app builds the app and gives it back. It does not start listening. Somebody else decides when.*

*Look how short this is. About eighty percent of the manual code is gone.*

*Notice import type. If I forget, TypeScript says: Store is a type and must be imported using a type-only import.*

## SLIDE 23 · createApp({ store })

**VS CODE** Create `src/server.ts`.

**TYPE**

```ts
import path from "node:path";
import { createApp } from "./app";
import { createStore } from "./store";

const store = createStore(path.join(import.meta.dirname, "..", "data", "books.json"));
const app = createApp({ store });

const port = Number(process.env.PORT ?? 3000);
app.listen(port, () => console.log(`http://localhost:${port}`));
```

**WALK THROUGH THE CODE**

*This file builds the real pieces and connects them.*

*Create the real store, pointing at the data file, built from this file's own folder, as we learned. Create the app, and give it the store. Notice the curly brackets: I pass an object with the property store, matching the destructuring in create app. Because the variable is also called store, I write it once.*

*The port. Process dot env dot PORT is the value of the variable PORT, as text, or undefined if it is not set. The two question marks mean: if it is undefined, use three thousand. Number converts the result to a number. On your laptop, the port is three thousand. On a hosting service, the service sets PORT, and the same code works without edits.*

*App dot listen starts listening, and returns the same http server from last session. The function prints the address.*

*App dot ts never calls listen, so session nine can test it without a port.*

*This is the skeleton. Everyone builds their own version of it.*

**RUN**

```
npm run dev
```

**YOU SEE** `http://localhost:3000`

**DO:** Open `http://localhost:3000/health` in Thunder Client.

**YOU SEE** `{ "status": "ok" }`

---

# 51 to 57 minutes · Middleware, and the failure

## SLIDE 18 · Write one: (req, res, next)

**VS CODE** In `src/app.ts`, add the import and the function above `createApp`.

**TYPE**

```ts
import type { NextFunction, Request, Response } from "express";

function logger(req: Request, _res: Response, next: NextFunction) {
  console.log(`${req.method} ${req.url}`);
  next();
}
```

**WALK THROUGH THE CODE**

*I import three types from Express, with import type: the request, the response, and the next function. They are only for the compiler.*

*Logger is a normal function with three parameters. Req of type Request, underscore res of type Response, with an underscore because I do not use it, and next of type NextFunction.*

*Inside: console dot log prints the method and the url of every request, for example get slash health. Then next, with brackets. This is the line that passes the request on to the next middleware. Without it, the request would stop here.*

**TYPE** (first line inside `createApp`, before `app.use(express.json())`)

```ts
  app.use(logger);
```

*App dot use registers a middleware for every request. Now every request is logged.*

**DO:** Open `/health` again. Watch the terminal log `GET /health`.

*Now watch what order does.*

**DO:** Move `app.use(logger);` **below** the routes. Open `/health`. The log stops.

*It stopped logging. The request was answered by the route before it reached the logger. Order.*

**DO:** Move it back to the top.

*Now the scripted failure.*

**DO:** Delete `next();` from `logger`, save, and open `/health`.

**YOU SEE** the request hangs until the client gives up. No answer, no error anywhere.

*The request hangs. No answer. No error. TypeScript cannot see this one. This is the exact bug from the slides: a middleware that neither answers nor calls next.*

**DO:** Put `next();` back.

---

# 57 to 65 minutes · Routes, a parameter, a compiler failure

## SLIDE 16 · Verbs, paths, parameters

**VS CODE** Replace the routes after `express.json()` with:

**TYPE**

```ts
  app.get("/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  app.get("/books", async (req, res) => {
    const books = await store.list();
    const limit = typeof req.query.limit === "string" ? Number(req.query.limit) : books.length;
    res.json(books.slice(0, limit));
  });

  app.get("/books/:id", async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      res.status(400).json({ error: "id must be a whole number" });
      return;
    }
    const book = await store.get(id);
    if (!book) {
      res.status(404).json({ error: "book not found" });
      return;
    }
    res.json(book);
  });

  app.post("/books", async (req, res) => {
    const book = await store.create({ title: req.body.title, author: req.body.author });
    res.status(201).json(book);
  });
```

**WALK THROUGH THE CODE**

*Health. As before.*

*Get books. It is async, because the store is async. I await store dot list, and get all the books. Then the limit. Type of req dot query dot limit equals equals equals string is a check: is the limit a text? If yes, I convert it with Number. If not, I use books dot length, which means: everything. This question-mark-and-colon is the ternary operator. Then I send books dot slice of zero and limit, the first limit books.*

*Notice that I check the type with typeof. That is narrowing: inside the true branch, TypeScript knows it is a string, so Number accepts it.*

*Get books by id. Req dot params dot id is the part of the path that matched colon id. It is a string, so Number converts it. If it is not a whole number, I answer four hundred. Notice the word return after sending: without it, the code would continue and try to send twice. Express has no return needed at the end, but I stop early.*

*Then I await store dot get of id. It returns a book or undefined. If not book, which means undefined, I answer four oh four, book not found, and return. After that if, TypeScript knows book is a Book, so I send it with res dot json.*

*Post books. I create a book from req dot body dot title and req dot body dot author. Req dot body is any, so TypeScript allows this, but nothing checks that they exist. Session six closes that gap. I answer two oh one, with the created book.*

*Remember: req dot params dot id is a string, which is why Number and the check. Route, then store. Session seven replaces only the store.*

**DO:** In Thunder Client:

```
GET  http://localhost:3000/books          -> the books
GET  http://localhost:3000/books?limit=1  -> one book
GET  http://localhost:3000/books/99       -> 404
GET  http://localhost:3000/books/abc      -> 400
POST http://localhost:3000/books  { "title": "Hyperion", "author": "Dan Simmons" } -> 201
```

**DO:** Stop the server (Control and C), start again (`npm run dev`), list again.

**YOU SEE** the data survived the restart.

*The data is in the file, so it survives a restart.*

## SLIDE 20 · A compiler failure

**VS CODE** In the `GET /books` handler, temporarily write:

**TYPE**

```ts
    const limit: number = req.query.limit;
```

**DO:** Hover the red line. Then:

**RUN**

```
npm run typecheck
```

**YOU SEE** `Type 'string | (string | ParsedQs)[] | ParsedQs | undefined' is not assignable to type 'number'.`

*Read the long union aloud. A client can send limit equals one and limit equals two, so it is not a string. It can be a string, or an array, or an object, or nothing.*

*The compiler has just found the bug that session four's limit equals abc exposed.*

**DO:** Restore the line that uses `typeof`.

*If time is short, say the Router split and static files instead of showing them.*

---

# 65 to 85 minutes · Classwork

## SLIDE 26 · Homework (the checklist on screen)

*Twenty minutes. Start your own skeleton now, before you leave.*

*On top of the converted store: create src slash app dot ts with create app, and src slash server dot ts. Register express dot json, and add one get health route. Done when health returns the object with status two hundred, express dot json is registered above it, and npm run typecheck reports no errors.*

*Then add get items, reading from your store. Done when it returns the stored array, and the server restarts without losing data.*

*Finishing this live means the homework starts from a working file, not a blank one.*

**DO:** Go quiet. Watch the text channel.

---

# 85 to 90 minutes · Wrap-up

## SLIDE 26 · Homework

*Your homework. About an hour and a quarter. Two parts.*

**CLICK** *First, convert your own store dot js and try store dot js to TypeScript. About twenty-five minutes.*

**CLICK** *Typed honestly. An Item type and a Store interface for your subject. No any. No as cast to make an error go away.*

**CLICK** *Then your skeleton: app dot ts with create app, server dot ts.*

**CLICK** *Get list, get one with a 404, and post create.*

**CLICK** *The port from process dot env dot PORT. And data survives a restart.*

**CLICK** *Npm run typecheck with zero errors. Push it.*

*Remember: your university courses come first. The homework is extra. If you are short on time, send me a message and we will make it smaller.*

## SLIDE 27 · Six myths, busted (skip if short)

**CLICK** six times.

*Tsx checks my types: no. Any fixes the red line: it removes the line, not the bug. Express does something clever: something convenient. Express four code works in five: mostly, but check. A middleware can just log: it must answer or call next. Req dot body is typed: it is any.*

## SLIDE 28 · Checkpoint

*You made it. Session five is done.*

*Push your skeleton and post it in the homework channel as S5.*

*Next session: REST, validation, errors, and API safety. Thank you.*

---

# After the session

**RUN**

```
git tag session-05
git push --tags
```

- [ ] Post the recording and the homework spec.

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

## If it goes wrong

| Problem | What to do |
|---|---|
| `tsx` is not found | `npm install -D tsx`. Or use `npx tsx`. |
| `typecheck` complains about `.js` imports | Remove the extension from the import. |
| A red line you cannot explain | *"Let us read it together. The last line of the message usually says what it wanted."* |
| `req.body` is undefined | `express.json()` is registered after the routes. Move it up. |
| You blank | *"Let me read the next point from my notes."* |
