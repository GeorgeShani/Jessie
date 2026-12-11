# Session 8 coding session: Authentication and JWT

**Part 2 of session 8. You do this after the presentation ([session-08-presentation.md](session-08-presentation.md)).**

**Pinned sentence:** *Authentication asks who you are. Authorization asks what you may do. Mixing them up is how data leaks.*

---

## What this part is

You continue the **Books API** from session 7. Today it gets **accounts**: register, log in, a token, and a guard on every book route. Then the most important rule of the day: **every book belongs to a user, and every query says which user**. The database change arrives the right way, as two **new migrations**, never by editing the first one. Each piece lands in its layer: hashing and tokens in a service, the guard in middleware, ownership in the repository's SQL.

**The rule of this part: never type in silence.** Before each step, say the **CONCEPT**. While typing, say the italic text under the chunk.

| You see | It means |
|---|---|
| **GOAL** | The one thing this step adds. Say it first. |
| **CONCEPT** | The backend idea behind the step. Say it before you type. |
| **TYPE chunk N** | Code to type, one small piece at a time. Type it, do not paste it. |
| **SAY WHILE TYPING** | Italic words for that chunk. Say them as the code appears. |
| **RUN** | A command to run in the VS Code terminal. |
| **SQL EDITOR** | A query to run in Neon's SQL Editor, in the browser. |
| **SEND** | A request to send from Thunder Client. |
| **YOU SEE** | What should appear. |
| **EXPLAIN THE RESULT** | What to say after the output appears. |
| **BREAK IT** | A mistake made on purpose, to show what happens. Undo it after. |
| **ASK THE ROOM** | A question that makes students predict before you run. |
| **IF A STUDENT ASKS** | A ready answer. |

**Time.** About 75 minutes. This is the longest build of the series; if you are behind, type steps 4 and 6 faster and keep the talking for steps 5 and 9.

**Starting point:** `docs/lecture-scripts/labs/session-07/books-api`. **Finished copy:** `docs/lecture-scripts/labs/session-08/books-api`. Every code block below is copied from the finished copy.

## Before the coding session

- [ ] The Books API from session 7 open in VS Code, `npm run check` green, connected to Neon.
- [ ] Neon's SQL Editor open in a browser tab.
- [ ] In Thunder Client, an **Auth** tab you know how to find: Auth → Bearer.

## The build

| # | Step | Backend idea | Core |
|---|---|---|---|
| 1 | Two new migrations | change the database forward; existing rows need a decision | yes |
| 2 | Packages and a secret | a secret from the environment, never in Git | yes |
| 3 | The credentials schema | validate the account input like any other input | yes |
| 4 | Repositories with an owner | ownership lives in the SQL | yes |
| 5 | The auth service | hash, never encrypt; one vague login error; a signed token | yes |
| 6 | The book service | every call says which user is asking | yes |
| 7 | The guard | authentication as a middleware, and a typed `req.user` | yes |
| 8 | Controllers and routes | a stricter limit on login | yes |
| 9 | Wire it, and try it | 401, a tampered token, a second user | yes |

---

## Step 1 · Two new migrations

**GOAL:** *A users table, and an owner for every book, without touching migration 001.*

**CONCEPT**

*Migration 001 already ran, on my Neon database and on every one of yours. If I edited it now, nobody's database would change, because the ledger says it is done. So changes always go forward, as new numbered files. And a change to a table that already has rows needs a decision: what happens to the books that exist today, when every book must have an owner?*

**VS CODE** Create `migrations/002_create_users.sql`.


**TYPE chunk 1**

```sql
-- 002: people who can log in. We store a hash of the password, never the password.

CREATE TABLE users (
  id            integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  email         text NOT NULL UNIQUE,
  password_hash text NOT NULL,
  created_at    timestamptz NOT NULL DEFAULT now()
);
```

**SAY WHILE TYPING**

*A user: an id, an email that must be unique, a password hash, and when the account was created. There is no password column. There will never be one. The name of the column says what is in it: a hash.*

**VS CODE** Create `migrations/003_books_belong_to_users.sql`.


**TYPE chunk 2**

```sql
-- 003: every book now has an owner.

-- The books created before accounts existed have no owner. In this project
-- they are test data, so we delete them. A real product would assign them
-- to someone first, then add the rule.
DELETE FROM books;
```

**SAY WHILE TYPING**

*Here is the decision. The books that exist have no owner, and a user id that is not null cannot be added to rows that have no value for it. In our project those books are test data, so we delete them, and the comment says so for the next reader. On a real product you never do this: you would add the column as optional, assign each old book to someone, and only then make it required. Same idea, three steps.*

**TYPE chunk 3**

```sql
ALTER TABLE books
  ADD COLUMN user_id integer NOT NULL REFERENCES users (id);

-- A slug only has to be unique inside one user's library.
ALTER TABLE books DROP CONSTRAINT books_slug_key;
ALTER TABLE books ADD CONSTRAINT books_user_id_slug_key UNIQUE (user_id, slug);
```

**SAY WHILE TYPING**

*Alter table adds the owner column: required, and a foreign key to users. Then a smarter rule for slugs. Until now a slug was unique in the whole table. But my Dune and your Dune are different books in different libraries. Worse: a global rule would tell you that someone else already has a book called dune, which leaks information about another user. So the old constraint goes, and the new one says: unique per user.*

**RUN**

```bash
npm run db:migrate
```

**YOU SEE**

```
applied: 002_create_users.sql, 003_books_belong_to_users.sql
```

**SQL EDITOR**

```sql
SELECT name, applied_at FROM schema_migrations ORDER BY name;
```

**YOU SEE** three rows, 001, 002 and 003.

*The ledger is the history of our database. Any of you, with an empty database or last week's one, runs the same command and arrives at the same shape.*

---

## Step 2 · Packages and a secret

**GOAL:** *Install the hashing and token libraries, and create the secret that signs tokens.*

**CONCEPT**

*Two libraries, chosen on purpose. Argon two hashes passwords: it is slow and uses a lot of memory on purpose, so guessing millions of passwords is expensive. JSON web token signs and checks tokens. And one new secret: the key that signs tokens. Anyone who has it can make a token for any user, so it is long, random, in dot env, and never committed.*

**RUN**

```bash
npm install -E argon2 jsonwebtoken
npm install -E -D @types/jsonwebtoken
```

**YOU SEE** a warning that `argon2` has an install script that was not run.

**RUN**

```bash
npm install-scripts deny argon2
```

*New versions of npm do not run a package's install scripts unless you allow them, because install scripts are a favourite trick of malicious packages. Argon two's script would compile it from source. We do not need that: it ships ready-made binaries for Windows, Mac and Linux. So we deny it, and the decision is saved in package dot json.*

**RUN** · make a secret.

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

*Thirty-two random bytes, written as sixty-four hex characters. Never a word, never your name.*

**VS CODE** Paste it into `.env` as `JWT_SECRET=...` (projector paused). Add the shape to `.env.example`:

```bash
# 64 random hex characters. Make one with:
# node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
JWT_SECRET=replace-me-with-64-random-hex-characters
```

---

## Step 3 · The credentials schema

**GOAL:** *Check the email and password like any other input.*

**VS CODE** Create `src/schemas/auth.schema.ts`.


**TYPE chunk 1**

```ts
import { z } from "zod";

// What a client sends to register or log in
export const Credentials = z.object({
  email: z.email("enter a valid email"),
  password: z.string().min(10, "use at least 10 characters"),
});

export type Credentials = z.infer<typeof Credentials>;
```

**SAY WHILE TYPING**

*Zod's own email check, not a home-made regular expression: email rules are famously tricky. And a password of at least ten characters. Length beats complexity: a long sentence is stronger than a short word with a symbol in it.*

---

## Step 4 · Repositories with an owner

**GOAL:** *The book contract takes a user, and a new repository stores users.*

**CONCEPT**

*Authorization means: what may this user do? The strongest place to enforce "you only see your own books" is the query itself. If the user id is a required argument of every repository method, no future route can forget it: the compiler will not let it.*

**VS CODE** Replace `src/repositories/book.repository.ts` with:


**TYPE chunk 1**

```ts
import type { NewBook, Page } from "../schemas/book.schema.js";

// The shape of one book, as the API returns it.
export interface Book {
  id: number;
  title: string;
  author: string;
  slug: string;
}

// The repository layer: the only part of the program that knows where books
// are kept. Every method takes the user: a query cannot forget whose books it reads.
export interface BookRepository {
  list(userId: number, page: Page): Promise<Book[]>;
  get(userId: number, id: number): Promise<Book | undefined>;
  create(userId: number, input: NewBook): Promise<Book>;
}
```

**SAY WHILE TYPING**

*Every method now starts with the user id. Read it as: list this user's books, get this user's book number seven, create a book for this user.*

**RUN** `npm run typecheck`

**YOU SEE** nine errors, among them:

```
src/repositories/book.pg-repository.ts(16,18): error TS2339: Property 'limit' does not exist on type 'Number'.
src/repositories/book.pg-repository.ts(40,18): error TS2339: Property 'author' does not exist on type 'number'.
src/services/book.service.ts(9,20): error TS2554: Expected 2 arguments, but got 1.
```

**EXPLAIN THE RESULT**

*The to-do list again: the Postgres repository and the service. Now look for what is missing. Get, in the repository, says async get of id. The compiler is happy with it: the first argument is a number, and it is now called id. But it is the user id. That query would look up the book whose id equals my user id, with no owner check at all. The compiler checks types, not meaning. This is exactly the kind of bug the session 9 tests are for.*

**VS CODE** In `src/repositories/book.pg-repository.ts`, change the three methods:

```ts
  return {
    async list(userId, { limit, offset }) {
      const { rows } = await pool.query<Book>(
        `${SELECT_BOOKS} WHERE b.user_id = $1 ORDER BY b.id LIMIT $2 OFFSET $3`,
        [userId, limit, offset],
      );
      return rows;
    },

    async get(userId, id) {
      const { rows } = await pool.query<Book>(
        `${SELECT_BOOKS} WHERE b.id = $1 AND b.user_id = $2`,
        [id, userId],
      );
      return rows[0];
    },

```

*List and get take the user first. Every query has user id in its where clause, as a parameter. A book that exists but belongs to someone else simply is not found. Read the get query aloud: the book with this id, and this owner.*

**VS CODE** Replace the whole `create` method with this one. Three things change: the `userId` argument, the books `INSERT`, and the 409 message.

```ts
    async create(userId, input) {
      const client = await pool.connect(); // one connection for the whole transaction
      try {
        await client.query("BEGIN");
        const author = await client.query<{ id: number }>(
          `INSERT INTO authors (name) VALUES ($1)
           ON CONFLICT (name) DO UPDATE SET name = EXCLUDED.name
           RETURNING id`,
          [input.author],
        );
        const book = await client.query<{ id: number }>(
          `INSERT INTO books (title, slug, author_id, user_id)
           VALUES ($1, $2, $3, $4)
           RETURNING id`,
          [input.title, input.slug, author.rows[0]!.id, userId], // RETURNING gives exactly one row
        );
        await client.query("COMMIT");
        return { id: book.rows[0]!.id, ...input };
      } catch (err) {
        await client.query("ROLLBACK");
        // Translate the database's language (23505) into the application's
        if (isUniqueViolation(err)) {
          throw new AppError(409, "you already have a book with that slug");
        }
        throw err;
      } finally {
        client.release(); // always give the connection back
      }
    },
  };
}
```

*Create takes the user, and the insert writes it into user id: four columns, so four placeholders. The author step does not change, because authors are shared: if two of us add Dune, there is one Frank Herbert and two books, one for each of us. And the conflict message now says you already have a book with that slug, because the slug is unique per user.*

**VS CODE** Create `src/repositories/user.repository.ts`.


**TYPE chunk 2**

```ts
// A user as the server sees it. The hash never leaves the server.
export interface User {
  id: number;
  email: string;
  passwordHash: string;
}

export interface UserRepository {
  findByEmail(email: string): Promise<User | undefined>;
  // undefined when the email is already registered
  create(
    email: string,
    passwordHash: string,
  ): Promise<{ id: number; email: string } | undefined>;
}
```

**SAY WHILE TYPING**

*A user, as the server sees it, with the hash. The contract: find by email, and create. Create returns only id and email, never the hash, and undefined when the email is taken. The type itself makes it hard to leak the hash: the create result does not have it.*

**VS CODE** Create `src/repositories/user.pg-repository.ts`.


**TYPE chunk 3**

```ts
import type pg from "pg";
import { isUniqueViolation } from "../db/pool.js";
import type { User, UserRepository } from "./user.repository.js";

export function createPgUserRepository(pool: pg.Pool): UserRepository {
  return {
    async findByEmail(email) {
      const { rows } = await pool.query<User>(
        `SELECT id, email, password_hash AS "passwordHash"
         FROM users
         WHERE email = $1`,
        [email],
      );
      return rows[0];
    },
```

**SAY WHILE TYPING**

*Find by email. In SQL the column is password underscore hash, in TypeScript it is password hash in camel case. As, with the name in double quotes, renames it in the query, so the row matches our User type.*

**TYPE chunk 4**

```ts
    async create(email, passwordHash) {
      try {
        const { rows } = await pool.query<{ id: number; email: string }>(
          `INSERT INTO users (email, password_hash)
           VALUES ($1, $2)
           RETURNING id, email`,
          [email, passwordHash],
        );
        return rows[0];
      } catch (err) {
        if (isUniqueViolation(err)) return undefined; // email taken
        throw err;
      }
    },
  };
}
```

**SAY WHILE TYPING**

*Create: insert, and return only id and email. Two people registering the same email at the same moment cannot both pass, because the database's unique rule decides, not our code. That is why we do not check "does this email exist" first: between the check and the insert, someone else could register it. We try, and translate the unique violation into undefined.*

---

## Step 5 · The auth service

**GOAL:** *The rules of accounts: hashing, the login check, and tokens.*

**CONCEPT**

*Three rules. One: never store a password, store a hash. A hash cannot be turned back; at login we hash again and compare. Argon two adds a random salt, so two users with the same password get different hashes. Two: a failed login says as little as possible. "No such email" and "wrong password" give the same answer, or an attacker learns which emails have accounts. Three: after login, the client gets a token, signed with our secret. It is not encrypted: anyone can read it. The signature only proves we made it, and that nobody changed it.*

**VS CODE** Create `src/services/auth.service.ts`.


**TYPE chunk 1**

```ts
import argon2 from "argon2";
import jwt from "jsonwebtoken";
import { AppError } from "../errors.js";
import type { UserRepository } from "../repositories/user.repository.js";
import type { Credentials } from "../schemas/auth.schema.js";

// A signed token that says "this is user 7", valid for one hour
export function signToken(userId: number, secret: string): string {
  return jwt.sign({}, secret, {
    subject: String(userId),
    expiresIn: "1h",
    algorithm: "HS256",
  });
}
```

**SAY WHILE TYPING**

*Sign token. The payload is empty except for the subject: the user id, as a string, because that is what the standard says. It expires in one hour. And the algorithm is named explicitly. There is nothing private in the token: just "user seven, until three o'clock".*

**TYPE chunk 2**

```ts
// The user id inside a valid token. Throws for a bad or expired token.
export function verifyToken(token: string, secret: string): number {
  const payload = jwt.verify(token, secret, { algorithms: ["HS256"] });
  if (typeof payload === "string" || typeof payload.sub !== "string") {
    throw new Error("unexpected payload");
  }
  return Number(payload.sub);
}
```

**SAY WHILE TYPING**

*Verify token. JWT verify checks the signature with our secret and checks the expiry. Look at the algorithms list: we accept only H S two five six. A token that claims another algorithm, including the infamous "none", is refused. If it passes, the payload's type is string or an object, so we narrow: it must be an object with a string subject. No "as" here: the token is untrusted until it is checked.*

**TYPE chunk 3**

```ts
// The rules of accounts: hash on the way in, one vague error on a bad login
export function createAuthService(users: UserRepository, secret: string) {
  return {
    async register({ email, password }: Credentials) {
      const hash = await argon2.hash(password);
      const user = await users.create(email, hash);
      if (!user) throw new AppError(409, "that email is already registered");
      return user; // id and email, never the hash
    },
```

**SAY WHILE TYPING**

*Register. Hash the password. Ask the repository to create the user. Undefined means the email is taken: four oh nine. Return what the repository returned: id and email.*

**TYPE chunk 4**

```ts
    async login({ email, password }: Credentials) {
      const user = await users.findByEmail(email);
      const ok =
        user !== undefined &&
        (await argon2.verify(user.passwordHash, password));
      if (!user || !ok) throw new AppError(401, "wrong email or password");
      return signToken(user.id, secret);
    },
  };
}

export type AuthService = ReturnType<typeof createAuthService>;
```

**SAY WHILE TYPING**

*Login. Find the user. Verify: the stored hash first, the typed password second. Then one condition for both failures: no user, or a wrong password, the same four oh one with the same message. Otherwise, a token. Notice this is pure application logic: no request, no response. A test can call it directly.*

---

## Step 6 · The book service

**GOAL:** *Every book operation knows who is asking.*

**VS CODE** Replace `src/services/book.service.ts` with:


**TYPE chunk 1**

```ts
import { AppError } from "../errors.js";
import type { BookRepository } from "../repositories/book.repository.js";
import type { NewBook, Page } from "../schemas/book.schema.js";

// The service layer: what the application does with books, with no HTTP in it.
// Every call says which user is asking.
export function createBookService(books: BookRepository) {
  return {
    list(userId: number, page: Page) {
      return books.list(userId, page);
    },

    // Someone else's book and a missing book look the same: 404
    async get(userId: number, id: number) {
      const book = await books.get(userId, id);
      if (!book) throw new AppError(404, "book not found");
      return book;
    },

    create(userId: number, input: NewBook) {
      return books.create(userId, input);
    },
  };
}

export type BookService = ReturnType<typeof createBookService>;
```

**SAY WHILE TYPING**

*Each method takes the user id and passes it down. Look at the comment on get: someone else's book and a missing book look the same, four oh four. If we answered four oh three, forbidden, we would confirm that book number seven exists. Four oh four tells a stranger nothing.*

---

## Step 7 · The guard

**GOAL:** *A middleware that lets a request through only with a valid token.*

**CONCEPT**

*Authentication is a middleware: it runs before the book routes, reads the Authorization header, and either rejects the request with four oh one, or attaches the user to the request and calls next. Everything after it can rely on knowing who is asking.*

**VS CODE** Create `src/middleware/require-auth.ts`.


**TYPE chunk 1**

```ts
import type { NextFunction, Request, Response } from "express";
import { AppError } from "../errors.js";
import { verifyToken } from "../services/auth.service.js";

// Teach TypeScript that a request can carry the logged-in user
declare global {
  namespace Express {
    interface Request {
      user?: { id: number };
    }
  }
}
```

**SAY WHILE TYPING**

*Express's Request type has no user field, so we add one. Declare global opens Express's own type definitions and adds an optional user to every request. Optional, because before the guard there is no user.*

**TYPE chunk 2**

```ts
// Middleware: no valid token, no entry
export function requireAuth(secret: string) {
  return (req: Request, _res: Response, next: NextFunction) => {
    const header = req.headers.authorization;
    if (!header?.startsWith("Bearer ")) {
      throw new AppError(401, "login required");
    }
    try {
      req.user = { id: verifyToken(header.slice("Bearer ".length), secret) };
    } catch {
      throw new AppError(401, "invalid or expired token");
    }
    next();
  };
}
```

**SAY WHILE TYPING**

*The guard is made by a function that takes the secret. The header must start with "Bearer" and a space; otherwise, four oh one, login required. Then verify. Any failure, a bad signature, an expired token, a strange payload, becomes the same four oh one: invalid or expired token. On success, the user goes onto the request, and next.*

**TYPE chunk 3**

```ts
// For controllers behind requireAuth: the id of the logged-in user
export function currentUserId(req: Request): number {
  if (!req.user) throw new AppError(401, "login required");
  return req.user.id;
}
```

**SAY WHILE TYPING**

*A helper for controllers. It returns the user id, or throws four oh one if somehow the guard did not run. It saves us from writing req dot user exclamation mark everywhere, which would be a promise nobody checks.*

---

## Step 8 · Controllers and routes

**GOAL:** *HTTP endpoints for register and login, and the book controller passes the user down.*

**VS CODE** Create `src/controllers/auth.controller.ts`.


**TYPE chunk 1**

```ts
import type { Request, Response } from "express";
import { z } from "zod";
import { AppError } from "../errors.js";
import { Credentials } from "../schemas/auth.schema.js";
import type { AuthService } from "../services/auth.service.js";

export function createAuthController(service: AuthService) {
  return {
    // POST /api/auth/register
    async register(req: Request, res: Response) {
      const parsed = Credentials.safeParse(req.body);
      if (!parsed.success) {
        throw new AppError(
          400,
          "invalid input",
          z.flattenError(parsed.error).fieldErrors,
        );
      }
      res.status(201).json(await service.register(parsed.data));
    },
```

**SAY WHILE TYPING**

*Register: validate the credentials, four hundred with field messages if they are wrong, then two hundred and one with the id and email.*

**TYPE chunk 2**

```ts
    // POST /api/auth/login
    async login(req: Request, res: Response) {
      const parsed = Credentials.safeParse(req.body);
      if (!parsed.success) throw new AppError(400, "invalid input");
      res.json({ token: await service.login(parsed.data) });
    },
  };
}

export type AuthController = ReturnType<typeof createAuthController>;
```

**SAY WHILE TYPING**

*Login: validate, but without field details: at login we do not explain anything we do not have to. Then the token, in a JSON object.*

**VS CODE** In `src/controllers/book.controller.ts`, add the import and pass the user to the three service calls:

```ts
import { currentUserId } from "../middleware/require-auth.js";
```

```ts
      res.json(await service.list(currentUserId(req), page.data));
```

```ts
      res.json(await service.get(currentUserId(req), id.data));
```

```ts
      const book = await service.create(currentUserId(req), parsed.data);
```

**VS CODE** Create `src/routes/auth.routes.ts`.


**TYPE chunk 3**

```ts
import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import type { AuthController } from "../controllers/auth.controller.js";

// Mounted at /api/auth
export function authRoutes(controller: AuthController): Router {
  const router = Router();

  // Ten login attempts per fifteen minutes, per client
  const loginLimiter = rateLimit({
    windowMs: 15 * 60_000,
    limit: 10,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: { error: "Too many login attempts, try again later" },
  });

  router.post("/register", controller.register);
  router.post("/login", loginLimiter, controller.login);
  return router;
}
```

**SAY WHILE TYPING**

*Login gets its own limiter, much stricter than the rest of the API: ten attempts per fifteen minutes. Argon two makes each guess slow on our side; this limit makes guessing slow from the attacker's side. Notice it is added to one route only, as an extra middleware between the path and the controller.*

---

## Step 9 · Wire it, and try it

**GOAL:** *Connect the new layers, protect the book routes, and attack our own API.*

**VS CODE** Replace `src/app.ts` with:


**TYPE chunk 1**

```ts
import cors from "cors";
import express from "express";
import { rateLimit } from "express-rate-limit";
import { createAuthController } from "./controllers/auth.controller.js";
import { createBookController } from "./controllers/book.controller.js";
import { errorHandler, notFound } from "./middleware/error-handler.js";
import { logger } from "./middleware/logger.js";
import { requireAuth } from "./middleware/require-auth.js";
import type { BookRepository } from "./repositories/book.repository.js";
import type { UserRepository } from "./repositories/user.repository.js";
import { authRoutes } from "./routes/auth.routes.js";
import { bookRoutes } from "./routes/book.routes.js";
import { createAuthService } from "./services/auth.service.js";
import { createBookService } from "./services/book.service.js";

interface AppOptions {
  books: BookRepository;
  users: UserRepository;
  secret: string; // signs and verifies tokens
  corsOrigin?: string; // the one page allowed to call us from a browser
}

// Wires the layers: repository -> service -> controller -> routes.
// It never calls listen, so tests can use it without opening a port.
export function createApp({ books, users, secret, corsOrigin }: AppOptions) {
```

**SAY WHILE TYPING**

*Create app now needs the user repository and the secret too. It does not read the secret from the environment itself: it is given one. Tests will give it a fake.*

**TYPE chunk 2**

```ts
  const app = express();

  app.use(logger);
  app.use(cors({ origin: corsOrigin ?? false }));
  app.use(
    rateLimit({
      windowMs: 60_000,
      limit: 100,
      standardHeaders: "draft-8",
      legacyHeaders: false,
      message: { error: "Too many requests, try again in a minute" },
    }),
  );
  app.use(express.json({ limit: "10kb" }));

  app.get("/api/health", (_req, res) => {
    res.status(200).json({ status: "ok", message: "API is running" });
  });
```

*Unchanged: the same protections, in the same order.*

**TYPE chunk 3**

```ts
  const authController = createAuthController(createAuthService(users, secret));
  const bookController = createBookController(createBookService(books));

  app.use("/api/auth", authRoutes(authController));
  app.use("/api/books", requireAuth(secret), bookRoutes(bookController));

  app.use(notFound);
  app.use(errorHandler); // always last

  return app;
}
```

**SAY WHILE TYPING**

*Two chains now, built the same way. The auth routes are public: you cannot require a login to log in. The book routes get the guard in front: every request to slash api slash books passes require auth first. One line protects all of them, including routes we add next year.*

**VS CODE** Replace `src/index.ts` with:


**TYPE chunk 4**

```ts
import { createApp } from "./app.js";
import { createPool } from "./db/pool.js";
import { createPgBookRepository } from "./repositories/book.pg-repository.js";
import { createPgUserRepository } from "./repositories/user.pg-repository.js";

const secret = process.env.JWT_SECRET; // string | undefined
if (!secret || secret.length < 32) {
  console.error(
    "JWT_SECRET is missing or too short. Add it to .env (see .env.example).",
  );
  process.exit(1);
}

// The only file that decides where the data really lives.
const pool = createPool();
const app = createApp({
  books: createPgBookRepository(pool),
  users: createPgUserRepository(pool),
  secret,
  corsOrigin: process.env.CORS_ORIGIN,
});

const PORT = Number(process.env.PORT) || 3000;

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
```

**SAY WHILE TYPING**

*Process dot env dot JWT secret is a string or undefined, and the compiler insists we handle undefined. We stop at startup if it is missing or shorter than thirty-two characters. A server that signs tokens with an empty secret is worse than a server that does not start. After the check, TypeScript knows secret is a string.*

**RUN** `npm run typecheck`

**YOU SEE**

```
tests/app.test.ts(9,23): error TS2739: Type '{ books: BookRepository; }' is missing the following properties from type 'AppOptions': users, secret
```

*The old test does not give create app a user repository or a secret. The compiler noticed before any test ran.*

**VS CODE** In `tests/app.test.ts`, replace the top, down to the line that creates `app`, with:

```ts
import pg from "pg";
import { describe, it, expect } from "vitest";
import request from "supertest";
import { createApp } from "../src/app.js";
import { createPgBookRepository } from "../src/repositories/book.pg-repository.js";
import { createPgUserRepository } from "../src/repositories/user.pg-repository.js";

// These tests never reach a route that queries, and a pool only connects on
// its first query. Session 9 replaces this with fake repositories.
const pool = new pg.Pool();
const app = createApp({
  books: createPgBookRepository(pool),
  users: createPgUserRepository(pool),
  secret: "test-secret",
});
```

**RUN** `npm run check`, then make sure `npm run dev` is running.

**SEND** these, in order. For the token steps, use Auth → Bearer and paste the token.

| # | Request | Body | Status | Response |
|---|---|---|---|---|
| 1 | `GET /api/books` (no token) | | 401 | `{"error":"login required"}` |
| 2 | `POST /api/auth/register` | `{ "email": "nino@example.com", "password": "short" }` | 400 | `{"error":"invalid input","details":{"password":["use at least 10 characters"]}}` |
| 3 | `POST /api/auth/register` | `{ "email": "nino@example.com", "password": "correct horse battery" }` | 201 | `{"id":1,"email":"nino@example.com"}` |
| 4 | the same again | | 409 | `{"error":"that email is already registered"}` |
| 5 | `POST /api/auth/login` | Nino's email, `"wrong password!!"` | 401 | `{"error":"wrong email or password"}` |
| 6 | `POST /api/auth/login` | `"nobody@example.com"`, `"wrong password!!"` | 401 | `{"error":"wrong email or password"}` |
| 7 | `POST /api/auth/login` | Nino's real credentials | 200 | `{"token":"eyJhbGciOiJIUzI1NiIs..."}` |
| 8 | `POST /api/books` with Nino's token | `{ "title": "Dune", "author": "Frank Herbert", "slug": "dune" }` | 201 | the book |
| 9 | `GET /api/books` with Nino's token | | 200 | `[` the Dune book `]` |

**EXPLAIN THE RESULT** (after 5 and 6)

*Requests five and six get the same answer, word for word. From outside, nobody can tell whether nino at example dot com has an account. That is the point.*

**SQL EDITOR**

```sql
SELECT email, password_hash FROM users;
```

**YOU SEE** `nino@example.com | $argon2id$v=19$m=65536,t=3,p=4$...`

*The hash says which algorithm made it, with its settings: sixty-four megabytes of memory, three passes. Then the salt, then the hash. The password itself is nowhere in our database.*

**RUN** · read the token. Paste Nino's token in place of `TOKEN`:

```bash
node -e "for (const p of process.argv[1].split('.').slice(0, 2)) console.log(Buffer.from(p, 'base64url').toString())" TOKEN
```

**YOU SEE**

```
{"alg":"HS256","typ":"JWT"}
{"iat":1795699224,"exp":1795702824,"sub":"1"}
```

*Anyone can read a token: no key needed. Issued at, expires one hour later, subject user one. That is why nothing private ever goes in a token.*

**BREAK IT** · a tampered token. Add one letter at the end of Nino's token and send `GET /api/books`.

**YOU SEE** `401` `{"error":"invalid or expired token"}`

*Change one character, and the signature no longer matches. Without our secret, nobody can make a valid one.*

**SEND** · a second user.

| # | Request | Body | Status | Response |
|---|---|---|---|---|
| 10 | `POST /api/auth/register` | `{ "email": "luka@example.com", "password": "another long password" }` | 201 | `{"id":3,"email":"luka@example.com"}` |
| 11 | `POST /api/auth/login` | Luka's credentials | 200 | a token |
| 12 | `GET /api/books` with Luka's token | | 200 | `[]` |
| 13 | `GET /api/books/<Nino's book id>` with Luka's token | | 404 | `{"error":"book not found"}` |
| 14 | `POST /api/books` with Luka's token | the same Dune body | 201 | a new book, Luka's own |

**EXPLAIN THE RESULT**

*Luka is logged in: authentication passes. But he asks for Nino's book, and the query says "this id and this owner", so it finds nothing: four oh four. That is authorization, in the SQL. And Luka can have his own Dune with the same slug, because the rule is per user now. Why is Luka user three, not two? The duplicate registration in request four used id two, and a failed insert does not give its id back.*

**ASK THE ROOM** *What would happen if `get` in the repository forgot `AND b.user_id = $2`?* (Luka would read Nino's book. Every test with one user would still pass. Session 9 writes the test with two.)

**RUN**

```bash
git add .
git commit -m "Session 08: accounts, tokens, ownership"
git tag session-08
git push origin main --tags
```

*Commit, tag, push. Notice the two new migration files in the diff, and that migration one is untouched.*

---

## After the build

- Say: *your homework: a users table as a new migration, register and login, the guard on every route that touches user data, and ownership in every query. Check it the way we just did: with two users.*
- Finished copy: `docs/lecture-scripts/labs/session-08/books-api`.
- Go back to the deck for the homework slides.

## If it goes wrong

| Symptom | Likely cause | Fix |
|---|---|---|
| `JWT_SECRET is missing or too short` | not in `.env`, or shorter than 32 characters | generate one (Step 2) |
| `migration 003_books_belong_to_users.sql failed` | the constraint name differs (`books_slug_key`) | check the name in Neon (Tables → books → Indexes); fix 003 before it ever ran |
| `Cannot find module 'argon2'` or a native build error | the install script was approved and failed, or a partial install | `npm install-scripts deny argon2`, delete `node_modules`, `npm install` |
| every protected request gives 401 | the header is not `Bearer <token>`, or the token expired (one hour) | Auth → Bearer in Thunder Client; log in again |
| login always 401 | `argon2.verify` arguments swapped | the stored hash first, the typed password second |
| one user sees another's books | a query without `user_id` | every book query has `AND b.user_id = $n` |
