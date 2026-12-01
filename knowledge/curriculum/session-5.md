# Session 5 — Express, in TypeScript

**Pinned idea:** Express is a thin layer over what you built last session. Nothing magic happened.

**Objective:** build a structured Express application in TypeScript, run it with `tsx` and check it with `tsc`, explain what Express replaced, and organise the project so it can be tested.

**Concepts**
- TypeScript in ten minutes: *tsx runs it, tsc checks it.* Types are annotations that are removed before the code runs; `tsx` removes them and runs the file, `tsc --noEmit` checks them and runs nothing. Node does not check types when it runs TypeScript, so `npm run typecheck` is a habit. Five ideas are enough: annotations and inference; `interface` and `type` (an interface is also a contract: `Store` lists what a store must offer); unions and narrowing; `unknown` against `any`; generics, read only (`Promise<Item[]>`).
- Why TypeScript earns its place on a back end: the boundary between a route and a store breaks quietly, and the compiler checks it for free. It does not replace tests, and it cannot see what a client sends.
- Express as a thin layer over `http`, and what changed in Express 5 (a rejected promise in an `async` handler reaches the error middleware by itself; wildcard routes need a name).
- Routing: `app.get`, `app.post`, `app.patch`, `app.delete`, route parameters, query strings, `express.Router()`.
- Middleware as a pipeline, and why order is everything. `express.json()`. What happens when `next()` is forgotten.
- Express's types (`npm install -D @types/express`): `Request`, `Response`, `NextFunction`. `req.params.id` is a `string`; `req.query.limit` is not just a string (it can be a list, an object or `undefined`); `req.body` is `any`, because no type system can know what a client sent. Session 6 closes that gap with a schema.
- A structure built for testing: `src/app.ts` exports `createApp(...)` and does not listen, `src/index.ts` creates the real repository and calls `listen`, and the `BookRepository` interface is the agreement between the service and storage. The port comes from `process.env.PORT`.
- Layer-based architecture: routes (which URL goes where), controllers (HTTP in and out, status codes, validation), services (the rules of the application, no HTTP), repositories (the only code that knows where data lives; the repository interface is the `Store`). Each layer only calls the one below; `createApp` wires them from the bottom up, which is what lets tests slide a fake repository underneath. Compared with feature-based folders (one folder per subject: `books/`, `auth/`): same layers, different folding. Layers fit small APIs and one team; features fit large apps and several teams.

**Live build (the Books API, sessions 5 to 9):** the project starts from the instructor's template (github.com/GeorgeShani/express-ts-template: Express 5, TypeScript, tsx, Vitest and supertest, `src/app.ts` and `src/index.ts`, scripts `dev`, `typecheck`, `test`, `build`, `check`); imports between own files end in `.js` (NodeNext). It is built in four layers: `repositories/book.repository.ts` (the `Book`, `NewBook` and `BookRepository` types), `repositories/book.file-repository.ts`, `services/book.service.ts`, `controllers/book.controller.ts`, `routes/book.routes.ts`, a logger in `middleware/logger.ts`, all wired in `createApp({ books })`. The presentation's version: TypeScript from the template (its `tsconfig.json` and the five lines that matter: `strict`, `noUncheckedIndexedAccess`, `module` and `moduleResolution` set to `NodeNext`, `outDir`; scripts `dev`, `build`, `start`, `check`); `store.js` converted to `store.ts` with `interface Item` and `interface Store`, and a type error that `tsc` catches while `tsx` would have run it anyway; session 4's server ported to Express with about eighty percent of the code deleted; the split into `app.ts` and `index.ts` (this becomes the project skeleton for everyone's own subject); a typed logging middleware that works, then stops working when moved below the routes; a request that hangs because `next()` was forgotten (`tsc` cannot see it); the routes wired to the store (`GET /items` reads, `POST /items` reads, pushes, writes and answers 201) and the data surviving a restart; `GET /items/:id` with a 404, and a compiler error on `const limit: number = req.query.limit`, narrowed with `typeof`.

**Homework — TypeScript, and your project skeleton:** convert your own `store.js` and `try-store.js` to TypeScript, typed honestly: an `Item` type and a `Store` interface for your subject, no `any`, no `as` cast to make an error go away; `npm run typecheck` reports zero errors and `tsx src/try-store.ts` still prints the three cases (about 25 minutes). Then set up your project skeleton: confirm your subject from your project brief (one main resource and one related resource); `src/app.ts` with `createApp({ store })`, `src/index.ts`, the port from `process.env.PORT`; implement `GET` (list), `GET` (one, with a 404) and `POST` (create) for your main resource; persist data through your store (about 50 minutes).
**Acceptance:** all three endpoints work from an API client, `express.json()` is registered before the routes, `app.ts` does not call `listen`, data survives a server restart, `npm run typecheck` passes, and the subject is appropriately small.

**Common mistakes**
- `express.json()` registered after the routes: an hour of debugging "undefined body".
- Middleware that neither responds nor calls `next()`.
- Forgetting `await` on `writeAll`: the response goes out before the file is written.
- Calling `listen` inside `app.ts`: it works today and blocks testing in session 9.
- Business logic inside route handlers: fine for now, something to fix later.
- Assuming Express does something clever. It does something convenient.
- Copying Express 4 code from an old tutorial: if it behaves oddly, check the version first.
- Believing `tsx` checks types. It runs the code; `npm run typecheck` is the check, and session 9 adds `npm test` beside it.
- Silencing the compiler with `any` or `as`: that removes the red line, not the bug. `const item = req.body as Item` is a promise nothing verifies; session 6 replaces it with validation.
- Typing a handler as `(req: any, res: any)`: it compiles and protects nothing. Import `Request` and `Response`.
- A half-converted project: a `.ts` file importing a `.js` file with no types gives a missing-types error. Convert the folder, not one file.
- An import of your own file without `.js` at the end (`import { createApp } from "./app"`): under NodeNext, `npm run typecheck` says *Relative import paths need explicit file extensions*. Add `.js`, even though the file is `.ts`. Use `import type` for imports that are only types.
- Forgetting `@types/express`, or installing it without `-D`.

**Optional reading:** Introduction to TypeScript; Running TypeScript code with a runner; Anatomy of an HTTP Transaction (again, now that Express sits on top of it); Node.js, the difference between development and production (nodejs.org/learn).
