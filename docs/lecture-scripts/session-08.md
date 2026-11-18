# Session 8 script: Authentication and JWT

**Thursday 10 December, 20:00 · up to 90 minutes · the deck: `presentations/sessions/08-authentication-and-jwt`**

**Pinned sentence:** *Authentication asks who you are. Authorization asks what you may do. Mixing them up is how data leaks.*

> **Why this session exists.** Almost every real API needs login, and almost every beginner implementation is unsafe. The aim is not to make security engineers. It is to make them do four things correctly: hash passwords, sign and verify tokens, check ownership, and limit login attempts. **Do not cut the tampered token or the ownership demo.**

---

## How to read this script

| You see | It means |
|---|---|
| *Text in italics* | **Say this out loud**, word for word. Everything else is an instruction to you. |
| **SLIDE 5** | Go to that slide (number in the bottom right). |
| **CLICK** | Press the right arrow once. |
| **VS CODE** | Switch to VS Code and do the thing described. |
| **TYPE** | Type this code. Do not paste it. |
| **RUN** | Run this command in the terminal. |
| **YOU SEE** | What should appear. |
| **ASK** | Ask the room, then count to five in your head. |

**Rules for nerves.** Short sentences, one breath each. You may read everything.

---

## Before the session (15 minutes before)

- [ ] Deck: `cd presentations`, `node scripts/run.mjs dev 8`, press **F**.
- [ ] Your session 7 project open, PostgreSQL running, `.env` working.
- [ ] Packages installed: `npm install argon2 jsonwebtoken` and `npm install -D @types/jsonwebtoken`. (If `argon2` fails, use `bcryptjs`: the lesson is identical, the function names are `hash` and `compare`.)
- [ ] `psql` open for the stored-hash demo. Thunder Client open.
- [ ] A finished copy: `docs/demo/s08`. `scripts/auth-check.ts` there runs the whole story.
- [ ] npm 11 may print `install-scripts` warnings for some packages. It is not an error: `argon2` loads and hashes anyway.

## The map of the 90 minutes

| Minutes | What | Slides | VS Code |
|---|---|---|---|
| 0 to 10 | Review of session 7 | 1, 2 | student repos |
| 10 to 35 | Concept | 3 to 19 | none |
| 35 to 40 | The `users` table, and registration | 20 to 25 | V1, V2 |
| 40 to 44 | Look at what was stored | 26 | V3 |
| 44 to 46 | **Pause** | stay put | none |
| 46 to 51 | Login, and reading the token | 27, 28, 12 | V4, V5 |
| 51 to 55 | `requireAuth` | 29 to 31 | V6 |
| 55 to 58 | The scripted failure: a tampered token | 32 | V7 |
| 58 to 63 | Ownership | 33 | V8 |
| 63 to 65 | A stricter limit on login | 34, 19 | V9 |
| 65 to 85 | **Classwork** (you stay quiet) | 36 | none |
| 85 to 90 | Wrap-up | 35 to 38 | `git tag` |

If you fall behind: say the login limit instead of showing it. **Do not cut** the tampered token or ownership.

---

# 0 to 10 minutes · Review

## SLIDE 1 · Cover

*Welcome back. This is session eight: authentication and JWT.*

*The pinned sentence: authentication asks who you are. Authorization asks what you may do. Mixing them up is how data leaks.*

*Miranda asked for this session, and it is the right call.*

## SLIDE 2 · What we'll do

**CLICK** six times.

**CLICK** *One: authentication against authorization. Who are you, and what may you do.*

**CLICK** *Two: passwords. Never stored, hashed with argon2, and a generic error.*

**CLICK** *Three: JWT. Three parts, signed, not encrypted, the rules, and the limits.*

**CLICK** *Four: protect routes. Require auth, and four status codes.*

**CLICK** *Five: ownership. The check beginners forget.*

**CLICK** *Six: the login rate limit. Then we build the whole thing live.*

*A quick review of session seven. I check three things: the schema file is present, queries are parameterized, and database URL comes from the environment.*

**VS CODE** Open a student repo and check these.

*I usually find one or two string-concatenated queries. Let me show the injection demo again, in thirty seconds.*

**RUN**

```
npx tsx --env-file=.env scripts/sql-demo.ts
```

*Every book returned. That is why we always use dollar one.*

*Please make sure you ran npm install argon2 jsonwebtoken. If argon2 fails, switch to bcryptjs. The lesson is the same.*

---

# 10 to 35 minutes · Concept

## SLIDE 3 · "If you are logged in, may you see everything?"

*A question. If you are logged in, may you see everything?*

**ASK** Wait.

**CLICK** *Nope.*

**CLICK** *Logged in answers one question. There is a second one.*

## SLIDE 4 · Two questions, two words

*Two questions, two words.*

*Authentication: who is this? Login answers it. The result: this request comes from user seven. A failure is a four oh one.*

*Authorization: may this person do this? Every route that touches data must answer it. The result: user seven may read book twelve, or may not. A failure is a four oh three or a four oh four.*

**CLICK** *Mixing them up is how data leaks. The app knows who you are, and then forgets to ask what you may do.*

## SLIDE 5 · Never store passwords

*Never store passwords.*

*On the left, stored as typed. A leaked database is a leaked password list. People reuse passwords. Every other site of theirs is now open.*

**CLICK** *On the right, stored as a hash. A hash is a one-way function of the password. A leak reveals hashes, not passwords.*

**CLICK** *At login: hash what the user typed, and compare it with the stored hash. The password itself is never saved, never logged, never returned.*

## SLIDE 6 · Not any hash

*Not any hash.*

*SHA-256 is built for checksums and signatures. It is very fast. Billions of tries per second.*

*Argon2 is built for password storage. It is deliberately slow, about a tenth of a second. It has a random salt built in. Each try costs real time and memory.*

**CLICK** *A fast hash is also fast to guess against. Slowness is the feature. Never invent your own scheme. Never use SHA-256, MD5, or encryption for passwords.*

## SLIDE 7 · The salt

*The salt.*

*Two users, same password. Two different hashes. Look at the part in the middle: that is the salt.*

**CLICK** *A salt is random data mixed in before hashing. Identical passwords give different hashes. So one cracked hash cracks nobody else. And precomputed tables are useless.*

## SLIDE 8 · Anatomy of an argon2 hash

*Anatomy of an argon2 hash.*

*Dollar argon2id: the variant. OWASP recommends it first. V equals nineteen: the algorithm version. M equals sixty-five thousand five hundred thirty-six: memory cost, sixty-four mebibytes per hash. T equals three, P equals four: passes, and parallelism. Then the random salt, then the hash.*

**CLICK** *The settings travel inside the string, so verify needs no extra arguments. Alternatives: Node's built-in crypto scrypt, with no install. Or bcryptjs if argon2 will not install. Same idea, same function names: hash and compare.*

## SLIDE 9 · Hash and verify

*In code.*

*Argon2 dot hash of the password at registration. Store this, never the password.*

*Argon2 dot verify, the stored hash first, what was typed second, at login.*

**CLICK** *Three notes. Both are async: hashing is slow on purpose, so it must not block the event loop. That is session two. The order of arguments is hash, then password: swapped, it just returns false. And never compare hashes with triple equals yourself. Verify does it correctly.*

## SLIDE 10 · A login error says as little as possible

*A login error says as little as possible.*

*Two login attempts. An unknown email. And a wrong password. Both get a four oh one, and the same message: wrong email or password.*

**CLICK** *No such user for one, and wrong password for the other, would tell an attacker which emails have accounts. Same status. Same message. Every time.*

## SLIDE 11 · What a JWT is

*What a JWT is. A real token, built live from three parts.*

**CLICK** *First part: the header. It says which algorithm signed it. HS256.*

**CLICK** *Second part: the payload. The claims. The user, sub. When it was issued, iat. When it dies, exp. Anyone can read this.*

**CLICK** *Third part: the signature. Made with a secret. Only the server can produce it. So only the server can check it.*

*Three parts separated by dots. Header, payload, signature.*

## SLIDE 12 · Signed is not encrypted

*Signed is not encrypted.*

*Look at this command. It takes the middle part of the token, and decodes it.*

*And look at the output. The user id, in plain text. No secret needed.*

**CLICK** *The payload is only encoded. Never put a password, a hash, or anything private in a token. The signature proves nobody changed it. It does not prove nobody can read it.*

## SLIDE 13 · Why tampering fails

*Why tampering fails.*

**CLICK** *Step one: login as user one. The server gives a token with signature S.*

**CLICK** *Step two: someone edits the payload to user two, hoping to become user two. They keep the old signature.*

**CLICK** *Step three: the server recomputes the signature over the new payload with its secret. It no longer equals S.*

*Result: JSON web token error, invalid signature. And a four oh one. Without the secret, nobody can produce a matching signature.*

*The secret is the whole security of the system. Anyone who has it can mint a token for any user.*

## SLIDE 14 · Four rules for safe use

*Four rules for safe use.*

*One: the secret comes from the environment. JWT secret. Long, random, never in Git.*

*Two: pin the algorithm when verifying. Algorithms: HS256. A token must not choose its own. None included.*

*Three: every token has an expiry. About an hour here. A token without one is valid forever.*

*Four: nothing private goes inside. The payload is readable by anyone holding it.*

**CLICK** *Rotating the secret invalidates every token ever issued. That is the fix after a leak.*

## SLIDE 15 · What a JWT cannot do

*What a JWT cannot do.*

*The server stores nothing. It only checks the signature. So it cannot cancel a token before it expires. A stolen token works until its expiry. That is why the expiry is short.*

**CLICK** *The usual answer in real systems: a short-lived access token plus a longer-lived refresh token. That is beyond this series. Know it exists, so you never think the problem is solved.*

**CLICK** *Logout with plain JWTs is a client-side act: forget the token. There is nothing for the server to delete.*

## SLIDE 16 · Where the client keeps it

*Where does the client keep it?*

*Option one: local storage, plus an authorization header. Simple, works for any client. But any script on the page can read it. An XSS bug leaks it.*

*Option two: an httpOnly cookie. Scripts cannot read it. But the server must now defend against cross-site request forgery.*

**CLICK** *This course sends the token in a header: Authorization, Bearer, token. Neither choice is free. State the trade-off and move on. The header also makes the browser preflight every request. Session six's CORS setup already allows it.*

## SLIDE 17 · Four codes, used precisely

*Four codes, used precisely.*

*Four hundred: the request itself is malformed. The Zod check from session six.*

*Four oh one: I do not know who you are. No token, a bad token, an expired one.*

*Four oh three: I know who you are, and no.*

*Four oh four: for someone else's record, often better than four oh three. It does not even confirm it exists.*

**CLICK** *Four oh one is not not allowed. It means unauthenticated. I know you, and no, is four oh three.*

## SLIDE 18 · Logged in is not enough

*Ownership. Logged in is not enough.*

*On the left: select from books where id equals dollar one. Any logged-in user can read any book by guessing ids.*

**CLICK** *On the right: where id equals dollar one and user id equals dollar two. Someone else's book looks exactly like a book that does not exist.*

**CLICK** *The most serious mistake in the series. Every select, update and delete on user data carries the user, enforced in the SQL, not remembered in the route.*

## SLIDE 19 · A stricter limiter on login

*One more concept. A stricter limiter on login.*

*Session six's rate limiter, but low, and on this route only. Fifteen minutes, ten attempts.*

**CLICK** *It slows password guessing to a crawl. The whole-API limiter still applies as well.*

---

# 35 to 40 minutes · The users table, and registration

## SLIDE 20 · Nine steps, typed live

*Now we build it. Nine steps. We type everything.*

*One: a users table. Two: register. Three: look at what was stored. Four: login. Five: read the token. Six: require auth. Seven: a tampered token. Eight: ownership. Nine: a login rate limit.*

## SLIDE 21 · The users table

**VS CODE** Open `schema.sql`. Add the users table and `user_id` on books. Drop in the right order, children first.

**TYPE**

```sql
DROP TABLE IF EXISTS books;
DROP TABLE IF EXISTS authors;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
  id            integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  email         text NOT NULL UNIQUE,
  password_hash text NOT NULL,
  created_at    timestamptz NOT NULL DEFAULT now()
);
```

*Authors is unchanged. And in the books table, add one line.*

**TYPE** (inside `CREATE TABLE books`)

```sql
  user_id    integer NOT NULL REFERENCES users (id),
```

**RUN**

```
npm run db:init
```

**CLICK** *In development the data is fake, so we drop and recreate. Real data would need a migration.*

## SLIDE 22 · The Store changes shape

**VS CODE** In `src/store.ts`, change the interface.

**TYPE**

```ts
export interface Book {
  id: number;
  title: string;
  author: string;
  slug: string;
}

export type NewBook = Omit<Book, "id">;

// What the routes need from storage. Every method takes the user: a user only ever sees their own books.
export interface Store {
  list(userId: number): Promise<Book[]>;
  get(userId: number, id: number): Promise<Book | undefined>;
  create(userId: number, input: NewBook): Promise<Book>;
}
```

**VS CODE** In `src/pg-store.ts`: `list` becomes `... WHERE b.user_id = $1 ORDER BY b.id`. `get` becomes `... WHERE b.id = $1 AND b.user_id = $2` with `[id, userId]`. And `create` inserts `user_id` as the first column: `INSERT INTO books (user_id, title, slug, author_id) VALUES ($1, $2, $3, $4)`.

**RUN**

```
npm run typecheck
```

**YOU SEE** a list of every route that must change.

**CLICK** *The compiler now lists every route that must change. That is the interface doing its job.*

## SLIDE 23 · Credentials and the user store

**RUN** (if not installed)

```
npm install argon2 jsonwebtoken
npm install -D @types/jsonwebtoken
```

**VS CODE** In `src/schema.ts`, add:

**TYPE**

```ts
export const Credentials = z.object({
  email: z.email("enter a valid email"),
  password: z.string().min(10, "use at least 10 characters"),
});
```

**VS CODE** Create `src/users.ts`.

**TYPE**

```ts
import type { Pool } from "pg";

export interface User {
  id: number;
  email: string;
  passwordHash: string;
}

export interface UserStore {
  findByEmail(email: string): Promise<User | undefined>;
  // Returns undefined when the email is already taken.
  create(email: string, passwordHash: string): Promise<{ id: number; email: string } | undefined>;
}

export function createPgUserStore(pool: Pool): UserStore {
  return {
    async findByEmail(email) {
      const { rows } = await pool.query<{ id: number; email: string; password_hash: string }>(
        "SELECT id, email, password_hash FROM users WHERE email = $1",
        [email],
      );
      const row = rows[0];
      return row && { id: row.id, email: row.email, passwordHash: row.password_hash };
    },

    async create(email, passwordHash) {
      try {
        const { rows } = await pool.query<{ id: number; email: string }>(
          "INSERT INTO users (email, password_hash) VALUES ($1, $2) RETURNING id, email",
          [email, passwordHash],
        );
        return rows[0];
      } catch (err) {
        if (err instanceof Error && "code" in err && err.code === "23505") return undefined; // unique_violation
        throw err;
      }
    },
  };
}
```

**CLICK** *Create returns undefined when the email is taken.*

## SLIDE 24 · A duplicate email, caught by the database

*Look at the catch.*

*If the error code is twenty-three five zero five, a unique violation, I return undefined.*

**CLICK** *The unique constraint does the work. PostgreSQL error twenty-three five zero five becomes undefined, and the route turns that into a four oh nine. Two requests at once cannot both win. This is what the database is for.*

## SLIDE 25 · The register route

**VS CODE** In `src/app.ts`, add `import argon2 from "argon2";`. Change `createApp` to take `users` and `secret` as well as `store`. (The finished file is in `docs/demo/s08/src/app.ts`.) Then add the route.

**TYPE**

```ts
  app.post("/auth/register", async (req, res) => {
    const parsed = Credentials.safeParse(req.body);
    if (!parsed.success) throw new AppError(400, "invalid input", z.flattenError(parsed.error).fieldErrors);

    const user = await users.create(parsed.data.email, await argon2.hash(parsed.data.password));
    if (!user) throw new AppError(409, "that email is already registered");
    res.status(201).json({ id: user.id, email: user.email }); // never the hash
  });
```

*Say what the response object is: built by hand, never the row.*

**DO:** In Thunder Client:

```
POST /auth/register  { "email": "nino@example.com", "password": "a long enough password" }  -> 201 {"id":1,"email":"nino@example.com"}
POST /auth/register  (the same again)                                                       -> 409
POST /auth/register  { "email": "nope", "password": "short" }                               -> 400, one message per field
```

**CLICK** *The response object is built by hand, never the database row. Valid: two oh one. Same email again: four oh nine. Bad input: four hundred, one message per field.*

---

# 40 to 44 minutes · Look at what was stored

## SLIDE 26 · Look at what was stored

**DO:** In `psql`:

**TYPE**

```sql
SELECT email, password_hash FROM users;
```

**YOU SEE** a hash starting `$argon2id$v=19$m=65536,t=3,p=4$`.

*It starts with dollar argon2id. The algorithm, its settings, the salt, then the hash.*

**DO:** Register a second user with the **same password**.

**TYPE** in `psql` again

```sql
SELECT email, password_hash FROM users;
```

**YOU SEE** two different hashes.

**CLICK** *Same password, different hashes. That is the salt. One hash takes about a tenth of a second, and that cost is the feature.*

---

# 44 to 46 minutes · Pause

*Two minutes. Questions in the text channel.*

**IF NO QUESTIONS:** *Here is one. Why is an unknown email and a wrong password the same message?* (Answer: so an attacker cannot learn which emails have accounts.)

---

# 46 to 51 minutes · Login, and reading the token

## SLIDE 27 · Login and signing

**VS CODE** Create `src/auth.ts`, first the signing.

**TYPE**

```ts
import jwt from "jsonwebtoken";

export function signToken(userId: number, secret: string): string {
  return jwt.sign({}, secret, { subject: String(userId), expiresIn: "1h", algorithm: "HS256" });
}
```

**VS CODE** In `app.ts`, add `import { signToken } from "./auth";` and the route.

**TYPE**

```ts
  app.post("/auth/login", async (req, res) => {
    const parsed = Credentials.safeParse(req.body);
    if (!parsed.success) throw new AppError(400, "invalid input", z.flattenError(parsed.error).fieldErrors);

    const user = await users.findByEmail(parsed.data.email);
    const ok = user !== undefined && (await argon2.verify(user.passwordHash, parsed.data.password));
    if (!user || !ok) throw new AppError(401, "wrong email or password"); // the same answer for both
    res.json({ token: signToken(user.id, secret) });
  });
```

**CLICK** *Subject is the user id. Expiry, one hour. Algorithm, named. The same four oh one and message for an unknown email and for a wrong password.*

**DO:** In Thunder Client, try an unknown email and a wrong password. Show the same message.

## SLIDE 28 · JWT_SECRET: a real one, or no start

*We need a real secret. Let me generate one.*

**RUN**

```
node -e "console.log('JWT_SECRET=' + require('crypto').randomBytes(32).toString('hex'))"
```

**YOU SEE** `JWT_SECRET=` and 64 hex characters.

**VS CODE** Copy that line into `.env`. Put `JWT_SECRET=` with no value in `.env.example`.

**CLICK** *Sixty-four hex characters. Goes in dot env, never in Git.*

**VS CODE** In `src/server.ts`, add:

**TYPE**

```ts
import { createPgUserStore } from "./users";

const secret = process.env.JWT_SECRET;
if (!secret) {
  console.error("JWT_SECRET is not set. Add it to .env (see .env.example).");
  process.exit(1);
}
```

and pass `users: createPgUserStore(pool)` and `secret` to `createApp`.

**CLICK** *Process dot env dot JWT secret is string or undefined. The compiler asks what happens when it is missing. The answer is: stop at startup with a clear message. Never sign tokens with undefined.*

## SLIDE 12 · Signed is not encrypted (go back)

*Now read the token.*

**DO:** Log in in Thunder Client. Copy the token.

**RUN**

```
node -e "console.log(Buffer.from(process.argv[1].split('.')[1], 'base64url').toString())" PASTE_THE_TOKEN_HERE
```

**YOU SEE** `{"iat":...,"exp":...,"sub":"1"}`

*There is your user id, in plain text. No secret needed. This is the clearest way to remember: signed is not encrypted.*

---

# 51 to 55 minutes · requireAuth

## SLIDE 29 · requireAuth

**VS CODE** Complete `src/auth.ts`.

**TYPE**

```ts
import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { AppError } from "./errors";

// Adds req.user to Express's Request type. It is only a type: it disappears before the code runs.
declare global {
  namespace Express {
    interface Request {
      user?: { id: number };
    }
  }
}

export function signToken(userId: number, secret: string): string {
  return jwt.sign({}, secret, { subject: String(userId), expiresIn: "1h", algorithm: "HS256" });
}

export function requireAuth(secret: string) {
  return (req: Request, _res: Response, next: NextFunction) => {
    const header = req.headers.authorization;
    if (!header?.startsWith("Bearer ")) throw new AppError(401, "login required");

    try {
      const payload = jwt.verify(header.slice("Bearer ".length), secret, { algorithms: ["HS256"] });
      if (typeof payload === "string" || typeof payload.sub !== "string") throw new Error("unexpected payload");
      req.user = { id: Number(payload.sub) };
      next();
    } catch {
      throw new AppError(401, "invalid or expired token");
    }
  };
}
```

**CLICK** *A factory: it takes the secret and returns the middleware. Anything wrong is a four oh one. Next only when the token is verified.*

## SLIDE 30 · Two TypeScript points, said aloud

**CLICK** *One: jwt dot verify returns string or JwtPayload. The token is untrusted until it is verified, and its shape is checked. A string payload is a four oh one. Never as object with id.*

**CLICK** *Two: req dot user needs a declaration. This declare global block adds user to Express's Request.*

*It is only a type. It is erased before the code runs. So it passes erasable syntax only. Next to require auth, it adds user to Express's Request.*

## SLIDE 31 · On the routes

**VS CODE** In `app.ts`, add `import { requireAuth, signToken } from "./auth";` and write:

**TYPE**

```ts
  const authenticated = requireAuth(secret);

  app.get("/books", authenticated, async (req, res) => {
    const books = await store.list(req.user!.id);
    res.json(books);
  });
```

*Do the same for the `GET /books/:id` and `POST /books` routes, passing `req.user!.id` to the store.*

**DO:** In Thunder Client:

```
GET /books  (no Authorization header)                      -> 401 {"error":"login required"}
GET /books  (Authorization: Bearer <token>)                -> 200
```

**CLICK** *No header: four oh one, login required. With the token: two hundred, and the user's own books.*

---

# 55 to 58 minutes · The scripted failure: a tampered token

## SLIDE 32 · Two forged tokens

**DO:** Take a valid token. Decode the middle part. Change `"sub":"1"` to `"sub":"2"`. Encode it back. Keep the old signature. (The script `docs/demo/s08/scripts/auth-check.ts` builds it in six lines.)

**DO:** Call a protected route with the forged token.

**YOU SEE** `401 {"error":"invalid or expired token"}`, and in the terminal `JsonWebTokenError: invalid signature`.

*Rejected. Invalid signature.*

*Now a token whose header says alg none. The real payload, and an empty signature.*

**DO:** Call a protected route with the `alg: none` token.

**YOU SEE** `401`.

**CLICK** *Both are rejected. Without the algorithm pin, the second one is a real, historic vulnerability.*

*And one more thing: jwt dot decode would accept both. It reads a token without checking it. It looks identical on screen and protects nothing. Always use verify.*

---

# 58 to 63 minutes · Ownership

## SLIDE 33 · Ownership, live

*Now the most important demo.*

**DO:** Create a book as user A (`POST /books`, `201`).

**DO:** Register a user B, log in as B.

*First, I show the problem. I remove the user id condition from the get query.*

**VS CODE** In `pg-store.ts`, temporarily remove `AND b.user_id = $2` from `get`.

**DO:** As user B, `GET /books/1`.

**YOU SEE** `200` and A's book.

*User B reads user A's data. Let that land.*

**CLICK** *Condition removed. B reads A's data.*

**VS CODE** Put the condition back.

**DO:** As user B, `GET /books/1`, then `GET /books`.

**YOU SEE** `404 {"error":"book not found"}`, then `200 []`.

**CLICK** *Condition restored. B cannot even tell the book exists. B's own list is empty.*

**CLICK** *Say the pinned sentence again: authentication asks who you are, authorization asks what you may do, mixing them up is how data leaks.*

---

# 63 to 65 minutes · A stricter limit on login

## SLIDE 34 · Hit the login limit

**VS CODE** In `app.ts`:

**TYPE**

```ts
  const loginLimiter = rateLimit({ windowMs: 15 * 60_000, limit: 10, standardHeaders: "draft-7", legacyHeaders: false });

  app.post("/auth/login", loginLimiter, async (req, res) => { /* as before */ });
```

**DO:** Send wrong passwords until the answer changes.

**YOU SEE** a `429`.

**CLICK** *In the checked run the twelfth wrong attempt was the first four twenty-nine. If you are short on time, say this step instead of showing it.*

*Both limiters apply, the whole-API one and this one. And the browser now preflights every request because of the authorization header, which is what session six prepared for.*

---

# 65 to 85 minutes · Classwork

## SLIDE 36 · Homework (the checklist on screen)

*Twenty minutes. Two exercises.*

*One: protect one route. In your own project, add require auth to one existing route. Confirm that a request without a token returns four oh one, and one with a valid token returns two hundred. Done when you can show both responses.*

*Two: break ownership on purpose. Remove the user id condition from one query. Log in as two users. Show user B reading user A's record. Then restore it. Done when you can describe the leak and the one-line fix.*

*If you do not yet have the user table, use the one we built live. The point is the middleware and the ownership check.*

**DO:** Go quiet. Watch the text channel.

---

# 85 to 90 minutes · Wrap-up

## SLIDE 35 · The usual mistakes

*Mistakes for later. Three to say aloud: returning the user row with the hash in it. A short or committed secret. And checking login but not ownership. That last one is the most serious.*

## SLIDE 36 · Add authentication

*Your homework. About an hour. Six items.*

**CLICK** *A users table, and user id on your main resource.*

**CLICK** *Register and login. Zod, argon2, a generic error, and a JWT that expires.*

**CLICK** *Require auth on every route that returns or changes data.*

**CLICK** *Ownership enforced in the SQL. A user sees only their own records.*

**CLICK** *A stricter rate limit on slash auth slash login.*

**CLICK** *JWT secret in dot env, and in dot env dot example. Never committed.*

**CLICK** *This is what done looks like. The password hash starts with dollar argon2id. No response contains a password or a hash. Four oh one without a token and with a tampered one. User B cannot read user A's record. Typecheck is clean.*

*Remember: your university courses come first. The homework is extra. If you are short on time, message me.*

## SLIDE 37 · Six myths, busted (skip if short)

**CLICK** six times.

*A JWT is encrypted: it is signed. Anyone can read the payload. SHA-256 is secure enough: it is fast, so guessing is fast. Logged in means allowed: every query must also check ownership. Different errors help users: they help attackers. Logout deletes the token: the server stores nothing, the client forgets it. A hidden id is a secret: ids get guessed, ownership is the protection.*

## SLIDE 38 · Checkpoint

*You made it. Session eight is done.*

*Push your auth and ownership. Post in the homework channel as S8.*

*Next session: testing with Vitest. We turn today's hand checks into tests that run in a second. Thank you.*

---

# After the session

**RUN**

```
git tag session-08
git push --tags
```

- [ ] Post the recording and the homework spec.
- [ ] Post the Vitest install pre-flight (the starter already has Vitest and Supertest).

## If it goes wrong

| Problem | What to do |
|---|---|
| `argon2` will not install | Switch to `bcryptjs` (`npm install bcryptjs`). The function names are `hash` and `compare`. |
| `JWT_SECRET is not set` | The server stops on purpose. Check `.env`, and that `npm run dev` loads it with `--env-file=.env`. |
| `declare global` error | The file is not a module. It needs at least one `import` or `export`. |
| You are rate limited on login | Restart the server. The login limiter counts attempts per window. |
| You blank | *"Let me read the next point from my notes."* |
