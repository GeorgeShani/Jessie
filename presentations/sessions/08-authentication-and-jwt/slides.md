---
theme: ../../theme
title: "Session 8 · Authentication and JWT"
layout: jessie
mascot: none
clicks: 1
---

<Cover :n="8" title="Authentication and JWT" when="Thu 10 Dec · 20:00" pinned="Authentication asks who you are. Authorization asks what you may do. Mixing them up is how data leaks." />

---
layout: jessie
mascot: "waving|thinking|startled|coding|thinking|coding|happy"
say: "Welcome back!|First: two questions, two words.|Then: passwords, done right.|Then: what a JWT is.|Then: protect routes, check ownership.|Then: limit login attempts.|And you build all of it!"
clicks: 6
transition: jump
---

<div class="s-head"><div class="j-kicker">Today · up to 90 minutes</div><h1 class="j-title">What we'll do</h1></div>
<div class="s-agenda">
  <div v-click class="row"><div class="num">1</div><div class="txt">Authentication vs authorization<small>who are you, and what may you do</small></div></div>
  <div v-click class="row"><div class="num">2</div><div class="txt">Passwords<small>never stored, hashed with argon2, a generic error</small></div></div>
  <div v-click class="row"><div class="num">3</div><div class="txt">JWT<small>three parts, signed, not encrypted, the rules, the limits</small></div></div>
  <div v-click class="row"><div class="num">4</div><div class="txt">Protect routes<small><code>requireAuth</code>, 400 / 401 / 403 / 404</small></div></div>
  <div v-click class="row"><div class="num">5</div><div class="txt">Ownership<small>the check beginners forget</small></div></div>
  <div v-click class="row"><div class="num">6</div><div class="txt">Login rate limit<small>then build the whole thing live</small></div></div>
</div>

---
layout: jessie
mascot: "thinking|startled|laughing"
say: "If you are logged in, can you see everything?|Nope!|Logged in only says who you are."
clicks: 2
---

<div class="s-question">
  <h1 class="j-title">If you are <span class="j-hl">logged in</span>, may you see everything?</h1>
  <div v-click class="answer j-glitch" style="color: var(--red)">Nope.</div>
  <div v-click class="why">Logged in answers one question. There is a second one.</div>
</div>

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">01 · Two questions</div><h1 class="j-title">Two questions, <span class="j-hl">two words</span></h1></div>

<div class="cols">
<div class="pn">

#### Authentication

**Who is this?**

Login answers it. Result: "this request comes from user 7".

Failure is a **401**.

</div>
<div class="pn">

#### Authorization

**May this person do this?**

Every route that touches data must answer it. Result: "user 7 may read book 12, or may not".

Failure is a **403** or a **404**.

</div>
</div>

<div v-click class="rule bad">Mixing them up is how data leaks: the app knows who you are and then forgets to ask what you may do.</div>

---
layout: jessie
mascot: none
clicks: 2
---

<div class="s-head"><div class="j-kicker">02 · Passwords</div><h1 class="j-title">Never store <span class="j-hl">passwords</span></h1></div>

<div class="cols">
<div class="pn bad">

#### Stored as typed

```text
nino@example.com   hunter2hunter2
```

A leaked database is a leaked password list. People reuse passwords: every other site of theirs is now open.

</div>
<div class="pn good" v-click>

#### Stored as a hash

```text
nino@example.com   $argon2id$v=19$m=65536,...
```

A hash is a **one-way function** of the password. A leak reveals hashes, not passwords.

</div>
</div>

<div v-click class="rule">Login: hash what the user typed, compare it with the stored hash. The password itself is never saved, never logged, never returned.</div>

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">02 · Passwords</div><h1 class="j-title">Not <span class="j-hl">any</span> hash</h1></div>

<div class="tbl">

| | SHA-256 | argon2id |
|---|---|---|
| Built for | checksums, signatures | password storage |
| Speed | very fast | **deliberately slow** (about 0.1 s) |
| Salt | you must add it yourself | random salt built in |
| Guessing attack | billions of tries per second | each try costs real time and memory |

</div>

<div v-click class="rule bad">A fast hash is also fast to <b>guess against</b>. Slowness is the feature. Never invent your own scheme, and never use SHA-256, MD5, or encryption for passwords.</div>

---
layout: jessie
mascot: "thinking|laughing"
say: "Same password, two users.|Two different hashes. That is the salt."
clicks: 1
---

<div class="s-head"><div class="j-kicker">02 · Passwords</div><h1 class="j-title">The <span class="j-hl">salt</span></h1></div>

```text
nino@example.com  $argon2id$v=19$m=65536,t=3,p=4$Wm0x...$Qk8...
tamar@example.com $argon2id$v=19$m=65536,t=3,p=4$b1pR...$3Ls...
                                                  ^^^^
                           both chose "correct-horse-battery"
```

<div v-click class="rule">A <b>salt</b> is random data mixed in before hashing. Identical passwords give <b>different</b> hashes, so one cracked hash cracks nobody else, and precomputed tables are useless.</div>

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">02 · Passwords</div><h1 class="j-title">Anatomy of an <span class="j-hl">argon2 hash</span></h1></div>

```text
$argon2id$v=19$m=65536,t=3,p=4$<salt>$<hash>
```

<div class="tbl sm">

| Part | Meaning |
|---|---|
| `argon2id` | the variant. OWASP recommends it first |
| `v=19` | the algorithm version |
| `m=65536` | memory cost: 64 MiB per hash |
| `t=3`, `p=4` | time cost (passes) and parallelism |
| `<salt>` | random, generated for you, stored in the string |

</div>

<div v-click class="note">The settings travel inside the string, so <code>verify</code> needs no extra arguments. Alternatives: Node's built-in <code>crypto.scrypt</code> (no install), or <code>bcryptjs</code> if <code>argon2</code> will not install. Same idea, same function names: <code>hash</code> and <code>compare</code>.</div>

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">02 · Passwords</div><h1 class="j-title">Hash and <span class="j-hl">verify</span></h1></div>

```ts
import argon2 from "argon2";

// at registration: store this, never the password
const passwordHash = await argon2.hash(password);

// at login: the stored hash first, what was typed second
const ok = await argon2.verify(user.passwordHash, password);
```

<div v-click class="pts sm">

- Both are **async**: hashing is slow on purpose, so it must not block the event loop (session 2).
- The order of arguments is **hash, then password**. Swapped, it simply returns false.
- Never compare hashes with `===` yourself. `verify` does it correctly.

</div>

---
layout: jessie
mascot: "thinking|coding"
say: "An attacker tries two logins.|Same message, same status. Nothing learned."
clicks: 1
---

<div class="s-head"><div class="j-kicker">02 · Passwords</div><h1 class="j-title">A login error says <span class="j-hl">as little as possible</span></h1></div>

```text
login  nobody@example.com  / x1x1x1x1x1
401  { "error": "wrong email or password" }

login  nino@example.com    / wrong-one-12
401  { "error": "wrong email or password" }
```

<div v-click class="rule bad">"No such user" for one and "wrong password" for the other tells an attacker <b>which emails have accounts</b>. Same status, same message, every time.</div>

---
layout: jessie
mascot: none
clicks: 3
---

<div class="s-head"><div class="j-kicker">03 · JWT</div><h1 class="j-title">What a JWT <span class="j-hl">is</span></h1></div>

<JwtAnatomy />

---
layout: jessie
mascot: "thinking|startled"
say: "Can you read a token without the secret?|Yes. Anyone can."
clicks: 1
---

<div class="s-head"><div class="j-kicker">03 · JWT</div><h1 class="j-title">Signed is <span class="j-hl">not encrypted</span></h1></div>

```text
$ node -e "console.log(Buffer.from(process.argv[1].split('.')[1],
    'base64url').toString())" <the-token>

{"iat":1765396800,"exp":1765400400,"sub":"1"}
```

<div v-click class="rule bad">No secret needed. The payload is only <b>encoded</b>. Never put a password, a hash, or anything private in a token. The signature proves nobody <i>changed</i> it, not that nobody can <i>read</i> it.</div>

---
layout: jessie
mascot: none
clicks: 3
---

<div class="s-head"><div class="j-kicker">03 · JWT</div><h1 class="j-title">Why tampering <span class="j-hl">fails</span></h1></div>

<div class="pts">

1. Login at **`sub: "1"`** gives a token with signature **S**.
2. Someone edits the payload to **`sub: "2"`**, hoping to become user 2. They keep the old signature **S**.
3. The server recomputes the signature over the **new** payload with its secret. It no longer equals **S**.

</div>

<div v-click class="rule">Result: <code>JsonWebTokenError: invalid signature</code>, and a <b>401</b>. Without the secret nobody can produce a matching signature.</div>

<div v-click class="note">The secret is the whole security of the system. Anyone who has it can mint a token for any user.</div>

<div v-click class="note">The same mechanism is why a changed header (<code>alg: none</code>) must be refused too. The next slides say how.</div>

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">03 · JWT</div><h1 class="j-title">Four rules for <span class="j-hl">safe use</span></h1></div>

<div class="tbl">

| Rule | Why |
|---|---|
| **The secret comes from the environment** (`JWT_SECRET`): long, random, never in Git | a guessable or leaked secret lets anyone forge tokens |
| **Pin the algorithm** when verifying: `algorithms: ["HS256"]` | a token must not choose its own, `none` included |
| **Every token has an expiry** (about an hour here) | a token without one is valid forever |
| **Nothing private goes inside** | the payload is readable by anyone holding it |

</div>

<div v-click class="note">Rotating the secret invalidates every token ever issued. That is the fix after a leak.</div>

---
layout: jessie
mascot: "thinking|startled|thinking"
say: "Can you cancel a token?|Not before it expires.|Real systems use refresh tokens. Name it, move on."
clicks: 2
---

<div class="s-head"><div class="j-kicker">03 · JWT</div><h1 class="j-title">What a JWT <span class="j-hl">cannot</span> do</h1></div>

<div class="pts">

- The server **stores nothing**: it only checks the signature. So it cannot cancel a token before it expires.
- A stolen token works until its `exp`. That is why the expiry is short.

</div>

<div v-click class="rule">The usual answer in real systems: a short-lived <b>access token</b> plus a longer-lived <b>refresh token</b>. That is beyond this series. Know it exists, so you never think the problem is solved.</div>

<div v-click class="note">Logout with plain JWTs is a client-side act: forget the token. There is nothing for the server to delete.</div>

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">03 · JWT</div><h1 class="j-title">Where the client <span class="j-hl">keeps it</span></h1></div>

<div class="tbl">

| Option | Strength | Cost |
|---|---|---|
| `localStorage` + `Authorization` header | simple, works for any client | any script on the page can read it (an XSS bug leaks it) |
| `httpOnly` cookie | scripts cannot read it | the server must now defend against cross-site request forgery |

</div>

<div v-click class="pts sm">

- This course sends the token in a header: `Authorization: Bearer <token>`.
- Neither choice is free. State the trade-off and move on.
- The header also makes the browser **preflight** every request. Session 6's CORS setup already allows it.

</div>

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">04 · Status codes</div><h1 class="j-title">Four codes, <span class="j-hl">used precisely</span></h1></div>

<div class="tbl">

| Code | Meaning | Example |
|---|---|---|
| **400** | the request itself is malformed | Zod rejects the body (session 6) |
| **401** | I do not know who you are | no token, a bad token, an expired one |
| **403** | I know who you are, and no | authenticated, not allowed |
| **404** | for someone else's record, often better than 403 | does not even confirm it exists |

</div>

<div v-click class="rule bad">401 is not "not allowed". It means <b>unauthenticated</b>. "I know you, and no" is 403.</div>

---
layout: jessie
mascot: "thinking|startled|coding"
say: "Where do most breaches happen?|Not at login. At the missing check.|Every query carries the user."
clicks: 2
---

<div class="s-head"><div class="j-kicker">05 · Ownership</div><h1 class="j-title">Logged in is <span class="j-hl">not enough</span></h1></div>

<div class="cols">
<div class="pn bad">

#### Only checks login

```sql
SELECT * FROM books
WHERE id = $1
```

Any logged-in user can read any book by guessing ids.

</div>
<div class="pn good" v-click>

#### Checks ownership

```sql
SELECT * FROM books
WHERE id = $1 AND user_id = $2
```

Someone else's book looks exactly like a book that does not exist.

</div>
</div>

<div v-click class="rule">The most serious mistake in the series. <b>Every</b> select, update and delete on user data carries the user, enforced in the SQL, not remembered in the route.</div>

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">06 · Login attempts</div><h1 class="j-title">A stricter limiter on <span class="j-hl">login</span></h1></div>

<div class="tighter">

```ts
// src/routes/auth.routes.ts (mounted at /api/auth)
const loginLimiter = rateLimit({
  windowMs: 15 * 60_000,   // fifteen minutes
  limit: 10,               // ten attempts
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { error: "Too many login attempts, try again later" },
});
router.post("/login", loginLimiter, controller.login);

// src/services/auth.service.ts
async login({ email, password }: Credentials) {
  const user = await users.findByEmail(email);
  const ok =
    user !== undefined &&
    (await argon2.verify(user.passwordHash, password));
  if (!user || !ok) throw new AppError(401, "wrong email or password");
  return signToken(user.id, secret);
},
```

</div>

<div v-click class="rule">Session 6's limiter, but low and on <b>this route only</b>. It slows password guessing to a crawl. The whole-API limiter still applies as well.</div>

---
layout: jessie
mascot: "waving|coding"
say: "Now we build it all.|Step one: the users table."
clicks: 1
transition: jump
---

<div class="s-head"><div class="j-kicker">Live build</div><h1 class="j-title">Nine steps, <span class="j-hl">typed live</span></h1></div>

<div class="tbl sm">

| | Step |
|---|---|
| 1 | `users` table, `user_id` on books |
| 2 | register (hash, 201, never the hash back) |
| 3 | look at what was stored |
| 4 | login, `JWT_SECRET` |
| 5 | read the token |
| 6 | `requireAuth` |
| 7 | a tampered token |
| 8 | ownership |
| 9 | login rate limit |

</div>

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">07 · Build · 1</div><h1 class="j-title">The <span class="j-hl">users</span> table, as migrations</h1></div>

<div class="tight">

```sql
-- migrations/002_create_users.sql
CREATE TABLE users (
  id            integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  email         text NOT NULL UNIQUE,
  password_hash text NOT NULL,
  created_at    timestamptz NOT NULL DEFAULT now()
);

-- migrations/003_books_belong_to_users.sql
DELETE FROM books;
ALTER TABLE books
  ADD COLUMN user_id integer NOT NULL REFERENCES users (id);
ALTER TABLE books DROP CONSTRAINT books_slug_key;
ALTER TABLE books ADD CONSTRAINT books_user_id_slug_key UNIQUE (user_id, slug);
```

</div>

<div v-click class="note">001 is never edited: changes go forward as new files. Our old books are test data, so 003 deletes them; with real data you would give each book an owner first. Slugs become unique per user.</div>

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">07 · Build · 1</div><h1 class="j-title">The <span class="j-hl">BookRepository</span> changes shape</h1></div>

```ts
// What the service needs from storage: every method takes the user.
export interface BookRepository {
  list(userId: number, page: Page): Promise<Book[]>;
  get(userId: number, id: number): Promise<Book | undefined>;
  create(userId: number, input: NewBook): Promise<Book>;
}
```

<div class="pts sm">

- Every method takes the user: a user only ever sees their own books.
- In `book.pg-repository.ts` the queries gain `WHERE b.user_id = $1`, or `WHERE b.id = $1 AND b.user_id = $2`, and `create` inserts `user_id` first.

</div>

<div v-click class="rule">Run <code>npm run typecheck</code>. It now lists <b>every place that must change</b>. That is the interface doing its job.</div>

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">07 · Build · 2</div><h1 class="j-title">Credentials and the <span class="j-hl">user repository</span></h1></div>

<div class="tight">

```ts
// src/schemas/auth.schema.ts
export const Credentials = z.object({
  email: z.email("enter a valid email"),
  password: z.string().min(10, "use at least 10 characters"),
});

// src/repositories/user.repository.ts: a second repository, for people
export interface UserRepository {
  findByEmail(email: string): Promise<User | undefined>;
  // undefined when the email is already registered
  create(
    email: string,
    passwordHash: string,
  ): Promise<{ id: number; email: string } | undefined>;
}
```

</div>

<div v-click class="note"><code>create</code> returns <code>undefined</code> when the email is taken. Install first: <code>npm install -E argon2 jsonwebtoken</code> and <code>npm install -E -D @types/jsonwebtoken</code>.</div>

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">07 · Build · 2</div><h1 class="j-title">A duplicate email, <span class="j-hl">caught by the database</span></h1></div>

<div class="cols">
<div class="tighter">

```ts
// src/repositories/user.pg-repository.ts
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
```

</div>
<div v-click class="rule">The <code>UNIQUE</code> constraint does the work. PostgreSQL error <code>23505</code> (<code>isUniqueViolation</code>, from session 7) becomes <code>undefined</code>, and the service turns that into a <b>409</b>. Two requests at once cannot both win: this is what the database is for.</div>
</div>

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">07 · Build · 2</div><h1 class="j-title">The register <span class="j-hl">route</span></h1></div>

<div class="cols">
<div class="tighter">

```ts
// src/controllers/auth.controller.ts: POST /api/auth/register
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

// src/services/auth.service.ts
async register({ email, password }: Credentials) {
  const hash = await argon2.hash(password);
  const user = await users.create(email, hash);
  if (!user) throw new AppError(409, "that email is already registered");
  return user; // id and email, never the hash
},
```

</div>
<div v-click class="pts sm">

- `users.create` ends with `RETURNING id, email`: the hash never leaves the repository.
- Valid: `201 {"id":1,"email":"nino@example.com"}`. Same email again: `409`. `{"email":"nope","password":"short"}`: `400`, one message per field.

</div>
</div>

---
layout: jessie
mascot: "thinking|happy"
say: "Open the table in Neon.|Starts with $argon2id. Two users, two different hashes."
clicks: 1
---

<div class="s-head"><div class="j-kicker">07 · Build · 3</div><h1 class="j-title">Look at what was <span class="j-hl">stored</span></h1></div>

<div class="j-term">

```text
-- Neon · SQL Editor
SELECT email, password_hash FROM users;
 nino@example.com  | $argon2id$v=19$m=65536,t=3,p=4$...
 tamar@example.com | $argon2id$v=19$m=65536,t=3,p=4$...
```

</div>

<div v-click class="rule">Register a second user with the <b>same password</b>: the hashes differ. One hash takes about a tenth of a second, and that cost is the feature.</div>

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">07 · Build · 4</div><h1 class="j-title">Login and <span class="j-hl">signing</span></h1></div>

<div class="cols">
<div class="tighter">

```ts
// src/services/auth.service.ts
export function signToken(userId: number, secret: string): string {
  return jwt.sign({}, secret, {
    subject: String(userId),
    expiresIn: "1h",
    algorithm: "HS256",
  });
}

// inside createAuthService
async login({ email, password }: Credentials) {
  const user = await users.findByEmail(email);
  const ok =
    user !== undefined &&
    (await argon2.verify(user.passwordHash, password));
  if (!user || !ok) throw new AppError(401, "wrong email or password");
  return signToken(user.id, secret);
},
```

</div>
<div v-click class="note">Subject is the user id, expiry one hour, algorithm named. The same 401 and message for an unknown email and for a wrong password.</div>
</div>

---
layout: jessie
mascot: none
clicks: 2
---

<div class="s-head"><div class="j-kicker">07 · Build · 4</div><h1 class="j-title"><span class="j-hl">JWT_SECRET</span>: a real one, or no start</h1></div>

```text
$ node -e "console.log('JWT_SECRET=' +
    require('crypto').randomBytes(32).toString('hex'))"
JWT_SECRET=03d14272601210db1d8ecdd9448ffc61b14c95a6a598067d42118612f53bf373
```

<div v-click>

```ts
// src/index.ts
const secret = process.env.JWT_SECRET; // string | undefined
if (!secret || secret.length < 32) {
  console.error(
    "JWT_SECRET is missing or too short. Add it to .env (see .env.example).",
  );
  process.exit(1);
}
```

</div>

<div v-click class="rule">The compiler asks what happens when it is missing. The answer is to <b>stop at startup with a clear message</b>, never to sign tokens with <code>undefined</code>. A placeholder goes in <code>.env.example</code>.</div>

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">07 · Build · 5 and 6</div><h1 class="j-title"><span class="j-hl">requireAuth</span></h1></div>

<div class="tighter">

```ts
// src/services/auth.service.ts
export function verifyToken(token: string, secret: string): number {
  const payload = jwt.verify(token, secret, { algorithms: ["HS256"] });
  if (typeof payload === "string" || typeof payload.sub !== "string") {
    throw new Error("unexpected payload");
  }
  return Number(payload.sub);
}

// src/middleware/require-auth.ts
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

</div>

<div v-click class="note">A factory: it takes the secret and returns the middleware. Anything wrong is a 401. <code>next()</code> only when the token is verified.</div>

---
layout: jessie
mascot: none
clicks: 2
---

<div class="s-head"><div class="j-kicker">07 · Build · 6</div><h1 class="j-title">Two TypeScript points, <span class="j-hl">said aloud</span></h1></div>

<div class="cols">
<div class="pn">

#### verify returns `string | JwtPayload`

The token is untrusted until it is verified **and** its shape checked. A string payload is a 401. Never `as { id: number }`.

</div>
<div class="pn" v-click>

#### `req.user` needs a declaration

```ts
declare global {
  namespace Express {
    interface Request {
      user?: { id: number };
    }
  }
}
```

</div>
</div>

<div v-click class="note">Only a type: it is erased before the code runs. Next to <code>requireAuth</code>, it adds <code>user</code> to Express's <code>Request</code>.</div>

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">07 · Build · 6</div><h1 class="j-title">On the <span class="j-hl">routes</span></h1></div>

```ts
// src/app.ts: every /api/books route needs a login first
app.use("/api/books", requireAuth(secret), bookRoutes(bookController));

// the controller: the user id comes from the token, never the body
res.json(await service.list(currentUserId(req), page.data));
```

<div v-click class="tbl sm">

| Request | Answer |
|---|---|
| no `Authorization` header | `401 {"error":"login required"}` |
| `Authorization: Bearer <token>` | `200` and the user's own books |

</div>

---
layout: jessie
mascot: "thinking|startled"
say: "Forge a token.|The server says no. Twice."
clicks: 1
---

<div class="s-head"><div class="j-kicker">07 · Build · 7</div><h1 class="j-title">Two <span class="j-hl">forged</span> tokens</h1></div>

<div class="tbl">

| Attack | How it is built | Result |
|---|---|---|
| tampered payload | `"sub":"1"` changed to `"sub":"2"`, old signature kept | `401 invalid or expired token` (`invalid signature`) |
| `alg: none` | header `{"alg":"none"}`, the real payload, empty signature | `401`: refused, because `verify` pins `algorithms: ["HS256"]` |

</div>

<div v-click class="rule">Both are rejected. Without the algorithm pin the second one is a real, historic vulnerability. <code>jwt.decode</code> would accept both: it reads a token <b>without checking it</b>.</div>

---
layout: jessie
mascot: none
clicks: 2
---

<div class="s-head"><div class="j-kicker">07 · Build · 8</div><h1 class="j-title">Ownership, <span class="j-hl">live</span></h1></div>

<div class="cols">
<div class="pn bad">

#### Condition removed

User A creates a book (`201`). User B asks for it by id.

```text
GET /books/1   (as B)
200  { "id": 1, "title": "Dune", "slug": "dune", "author": "Frank Herbert" }
```

B reads A's data.

</div>
<div class="pn good" v-click>

#### Condition restored

```text
GET /books/1   (as B)
404  { "error": "book not found" }
GET /books     (as B)
200  []
```

B cannot even tell the book exists.

</div>
</div>

<div v-click class="rule">Say the pinned sentence again: authentication asks who you are, authorization asks what you may do, mixing them up is how data leaks.</div>

---
layout: jessie
mascot: "thinking|startled"
say: "Guess wrong passwords, again and again.|The twelfth attempt gets a 429."
clicks: 1
---

<div class="s-head"><div class="j-kicker">07 · Build · 9</div><h1 class="j-title">Hit the <span class="j-hl">login limit</span></h1></div>

<div class="j-term">

```text
attempt  1  POST /auth/login (wrong password)   401
attempt  2  POST /auth/login (wrong password)   401
attempt  3  POST /auth/login (wrong password)   401
attempt  4  POST /auth/login (wrong password)   401
attempt  5  POST /auth/login (wrong password)   401
attempt  6  POST /auth/login (wrong password)   401
attempt  7  POST /auth/login (wrong password)   401
attempt  8  POST /auth/login (wrong password)   401
attempt  9  POST /auth/login (wrong password)   401
attempt 10  POST /auth/login (wrong password)   401
attempt 11  POST /auth/login (wrong password)   401
attempt 12  POST /auth/login (wrong password)   429  Too Many Requests
```

</div>

<div v-click class="note">In the checked run the twelfth wrong attempt was the first <b>429</b>. Short on time? Say this step instead of showing it.</div>

---
layout: jessie
mascot: none
clicks: 0
---

<div class="s-head"><div class="j-kicker">Watch out</div><h1 class="j-title">The usual <span class="j-hl">mistakes</span></h1></div>

<div class="tbl sm">

| Mistake | Why it hurts | Fix |
|---|---|---|
| returning the user row, hash included | leaks the hash | build the response by hand |
| different messages for no user / wrong password | confirms which emails exist | one 401, one message |
| a short or committed `JWT_SECRET` | anyone can forge tokens | long, random, in `.env` |
| `jwt.verify(...) as { id: number }` | trusts unchecked input | narrow it |
| `jwt.decode` instead of `jwt.verify` | checks nothing | always `verify` |
| login checked, ownership not | one user reads another's data | `user_id` in every query |
| a token with no expiry | valid forever | `expiresIn` |
| private data in the token | readable by anyone | ids only |
| a fast hash, or encrypting passwords | cheap to crack | argon2 |
| 401 for "not allowed" | wrong meaning | 403 (or 404) |

</div>

---
layout: jessie
mascot: "coding|coding|coding|coding|coding|coding|coding|happy"
say: "Your homework!|A users table and user_id on your resource.|Register and login, hashed, generic error, expiry.|requireAuth on every data route.|Ownership in the SQL.|A stricter login limit.|JWT_SECRET in .env, never committed.|That is what done looks like."
clicks: 7
---

<div class="s-head"><div class="j-kicker">Homework</div><h1 class="j-title">Add <span class="j-hl">authentication</span></h1></div>

<Checklist
  :items="[
    'users table; user_id on your resource',
    'register, login: argon2, generic error, JWT',
    'requireAuth on every data route',
    'Ownership enforced in the SQL',
    'Stricter rate limit on /auth/login',
    'JWT_SECRET in .env, never committed',
  ]"
  title="acceptance"
  terminal="password_hash starts with $argon2id$
no response contains a password or hash
401 without a token, and with a tampered one
user B cannot read user A's record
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
    { myth: '“A JWT is encrypted.”', truth: 'It is signed. Anyone can read the payload.' },
    { myth: '“SHA-256 is secure enough for passwords.”', truth: 'It is fast, so guessing is fast. Use argon2.' },
    { myth: '“Logged in means allowed.”', truth: 'Every query must also check that the record is theirs.' },
    { myth: '“Different errors help users.”', truth: 'They help attackers. One message for both failures.' },
    { myth: '“Logout deletes the token.”', truth: 'The server stores nothing. The client forgets it.' },
    { myth: '“A hidden id is a secret.”', truth: 'Ids get guessed. Ownership is the protection.' },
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
      <h1 class="j-title">You made it! <span class="j-hl">Session 8</span> ✓</h1>
      <ul>
        <li>Push your auth and ownership; post in <b>#homework</b> as <code>S8</code></li>
        <li>Stuck? Tag me: <code>@Jessie</code></li>
        <li class="j-green">Next: testing with Vitest. Turn today's hand checks into tests</li>
      </ul>
    </div>
    <Mascot pose="celebrating" :size="440" />
  </div>
</Finale>
