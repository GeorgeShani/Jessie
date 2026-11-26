# Session 8 — Authentication and JWT

**Pinned idea:** Authentication asks who you are. Authorization asks what you may do. Mixing them up is how data leaks.

**Objective:** register and log in users with hashed passwords, issue and verify a JWT, protect routes, and make sure one user cannot touch another user's data.

**Concepts**
- Authentication (who are you) vs authorization (what may you do).
- Never store passwords: hash them with a slow, salted algorithm (argon2). Never encrypt them, never use a fast hash like SHA-256.
- A login error that says as little as possible: the same message and status for "no such user" and "wrong password".
- What a JWT is: header, payload, signature. Signed is not encrypted: anyone holding it can read the payload.
- Using one safely: a secret from the environment (`JWT_SECRET`), a pinned algorithm (`HS256`), an expiry. `verify` checks the signature; `decode` does not.
- What a JWT cannot do (for example it can't be revoked before it expires). The `Authorization: Bearer <token>` header. Where a client keeps the token has a cost either way: in `localStorage` any script on the page can read it (an XSS bug), while an `httpOnly` cookie cannot be read but then the server must deal with cross-site request forgery.
- 400, 401, 403 and 404 used precisely: 401 "I don't know who you are", 403 "I know who you are, and no", and for someone else's record 404 is often better.
- Ownership: every query for user data includes the user, in the SQL itself.
- Rate limiting the login route, more strictly than the rest of the API. A CORS preflight once the `Authorization` header appears.

**Live build (Books API):** two new migrations, never an edit to 001: `002_create_users.sql` and `003_books_belong_to_users.sql` (deletes the old test books, adds a required `user_id`, makes slugs unique per user); `repositories/user.repository.ts` and `user.pg-repository.ts`; every `BookRepository` method takes `userId` and every query has `user_id` in its WHERE; `services/auth.service.ts` (signToken, verifyToken, register, login); `middleware/require-auth.ts` (requireAuth, `declare global` for `req.user`, `currentUserId`); `controllers/auth.controller.ts`; `routes/auth.routes.ts` with a login limiter; `index.ts` stops without a 32+ character `JWT_SECRET`; `npm install-scripts deny argon2` (prebuilt binaries are used). The presentation's version: a `users` table; registration with Zod and an argon2 hash, and a look at the stored hash (`$argon2id$...`); login with one generic error and a signed token, and reading the token's payload; a `requireAuth` middleware; a tampered token rejected; two users, and the second unable to read the first one's record; a stricter rate limit on login. In TypeScript: `process.env.JWT_SECRET` is `string | undefined`, so stop at startup with a clear message if it is missing; `jwt.verify` returns `string | JwtPayload`, so narrow it instead of casting; and `req.user` needs a declaration next to `requireAuth`. Everything is checked by hand in Thunder Client; session 9 turns these checks into tests (including the hash and the expired token).

**Homework — authentication for your project:** a `users` table as a new migration, register and login, `requireAuth` on every route that touches user data, ownership enforced in the SQL, a stricter limit on login, and `JWT_SECRET` in your `.env` and `.env.example`, never committed. (about 1 hour)
**Acceptance:** register and login work; the stored hash starts with `$argon2id$`; no response contains a password or a hash; a protected route returns 401 without a token and with a tampered one; a second user cannot read or change the first user's record; `JWT_SECRET` is read from the environment; `npm run typecheck` passes.

**Common mistakes**
- Returning the user row, hash included.
- Different messages for "no such user" and "wrong password".
- A short or guessable `JWT_SECRET`, or one committed to Git.
- `jwt.decode` where `jwt.verify` was meant (and not pinning the algorithm).
- Checking login but not ownership: user B reads user A's records.
- A token with no expiry.
- Putting private data in the token.
- `jwt.verify(...) as { id: number }`: a cast instead of narrowing; the token is untrusted until it has been verified and its shape checked.
- Hashing passwords with SHA-256, or encrypting them.
- 401 where 403 is meant.

**Optional reading:** Security Best Practices; How to read environment variables from Node.js (nodejs.org/learn). After this session: an optional take-home guide to putting your API online.
