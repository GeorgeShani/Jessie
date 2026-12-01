# Session 8 presentation script: Authentication and JWT

**Thursday 10 December, 20:00 · up to 90 minutes · the deck: `presentations/sessions/08-authentication-and-jwt`**
**Pinned sentence:** *Authentication asks who you are. Authorization asks what you may do. Mixing them up is how data leaks.*
> **Why this session exists.** Almost every real API needs login, and almost every beginner implementation is unsafe. The aim is not to make security engineers. It is to make them do four things correctly: hash passwords, sign and verify tokens, check ownership, and limit login attempts. **Do not cut the tampered token or the ownership demo.**

**This is Part 1: the presentation.** You only explain. You show the slides, and where a slide has code, you explain what the code does. You type nothing. The live coding demonstrations come later, in Part 2: [session-08-coding.md](session-08-coding.md).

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

**Order of the day.** 1. Present slides 1 to 34. 2. Do the coding session (Part 2). 3. Finish with slides 35 to 38 (homework, checkpoint).

**Time.** The presentation has no fixed length. With the deep dives it takes roughly 45 to 60 minutes. Drop every **IF TIME** block when you are behind.

## Before the presentation

- [ ] Deck open: `cd presentations`, then `node scripts/run.mjs dev 8`, open the address it prints, press **F** for full screen.
- [ ] Discord: voice channel joined, screen share working, text channel open on a second screen.

## The slides in this part

| Slide | Topic |
|---|---|
| 1 | Cover |
| 2 | What we'll do |
| 3 | If you are logged in, may you see everything? |
| 4 | Two questions, two words |
| 5 | Never store passwords |
| 6 | Not any hash |
| 7 | The salt |
| 8 | Anatomy of an argon2 hash |
| 9 | Hash and verify |
| 10 | A login error says as little as possible |
| 11 | What a JWT is |
| 12 | Signed is not encrypted |
| 13 | Why tampering fails |
| 14 | Four rules for safe use |
| 15 | What a JWT cannot do |
| 16 | Where the client keeps it |
| 17 | Four codes, used precisely |
| 18 | Logged in is not enough |
| 19 | A stricter limiter on login |
| 20 | Nine steps, typed live |
| 21 | The users table, as migrations |
| 22 | The BookRepository changes shape |
| 23 | Credentials and the user repository |
| 24 | A duplicate email, caught by the database |
| 25 | The register route |
| 26 | Look at what was stored |
| 27 | Login and signing |
| 28 | JWT_SECRET: a real one, or no start |
| 29 | requireAuth |
| 30 | Two TypeScript points, said aloud |
| 31 | On the routes |
| 32 | Two forged tokens |
| 33 | Ownership, live |
| 34 | Hit the login limit |
| 35 | The usual mistakes |
| 36 | Add authentication |
| 37 | Six myths, busted |
| 38 | You made it! Session 8 ✓ |

---

## SLIDE 1 · Cover

**ON THE SLIDE**

- Node.js · JavaScript on the server
- Session 8
- Authentication and JWT
- Thu 10 Dec · 20:00
- CS534 · optional workshop

*Welcome to session eight. Today we add login to our API: how to store passwords safely, how to prove who someone is, and how to make sure they only see their own data.*

**CLICK**

Appears:

- Authentication asks who you are. Authorization asks what you may do. Mixing them up is how data leaks.

*The sentence for today: authentication asks who you are. Authorization asks what you may do. Mixing them up is how data leaks, and we will see exactly how.*

## SLIDE 2 · What we'll do

**ON THE SLIDE**

Jessie's speech bubble: “Welcome back!”

*Welcome back! The plan for today.*

**CLICK**

Appears:

- 1
- Authentication vs authorization
- who are you, and what may you do

Jessie's speech bubble: “First: two questions, two words.”

*First, two questions that sound similar and are completely different.*

**CLICK**

Appears:

- 2
- Passwords
- never stored, hashed with argon2, a generic error

Jessie's speech bubble: “Then: passwords, done right.”

*Then passwords, and why you never store them.*

**CLICK**

Appears:

- 3
- JWT
- three parts, signed, not encrypted, the rules, the limits

Jessie's speech bubble: “Then: what a JWT is.”

*Then tokens: what a J W T is, what it proves, and what it cannot do.*

**CLICK**

Appears:

- 4
- Protect routes
- requireAuth , 400 / 401 / 403 / 404

Jessie's speech bubble: “Then: protect routes, check ownership.”

*Then protecting routes, and the status codes that go with it.*

**CLICK**

Appears:

- 5
- Ownership
- the check beginners forget

Jessie's speech bubble: “Then: limit login attempts.”

*Then ownership: the check that beginners forget, and the cause of most real leaks.*

**CLICK**

Appears:

- 6
- Login rate limit
- then build the whole thing live

Jessie's speech bubble: “And you build all of it!”

*And a limit on login attempts. After that, we build the whole thing together, live.*

## SLIDE 3 · If you are logged in, may you see everything?

**ON THE SLIDE**

Jessie's speech bubble: “If you are logged in, can you see everything?”

*A question. If a user is logged in, may they see everything?*

**ASK** *Type yes or no in the chat.* Wait.

**CLICK**

Appears:

- Nope.

Jessie's speech bubble: “Nope!”

*No.*

**CLICK**

Appears:

- Logged in answers one question. There is a second one.

Jessie's speech bubble: “Logged in only says who you are.”

*Logged in answers exactly one question: who is this? It says nothing about what that person is allowed to do. There is a second question, and forgetting it is the most expensive mistake in this field.*

## SLIDE 4 · Two questions, two words

**ON THE SLIDE**

- Authentication
- Who is this?
- Login answers it. Result: "this request comes from user 7".
- Failure is a 401 .
- Authorization
- May this person do this?
- Every route that touches data must answer it. Result: "user 7 may read book 12, or may not".
- Failure is a 403 or a 404 .

*Two words, two questions. Authentication is about identity: who is making this request? Login answers it, and the result is that this request comes from user seven. When it fails, the status is four oh one.*

*Authorization is about permission: is this person allowed to do this particular thing? Every route that touches data must answer it. The result might be that user seven may read book twelve, or may not. When it fails, we answer four oh three, or sometimes four oh four.*

**CLICK**

Appears:

- Mixing them up is how data leaks: the app knows who you are and then forgets to ask what you may do.

*Mixing them up is how data leaks. The app correctly identifies you, and then forgets to ask what you are allowed to see. Keep both questions in mind through the whole session.*

## SLIDE 5 · Never store passwords

**ON THE SLIDE**

- Stored as typed

```text
nino@example.com   hunter2hunter2
```

- A leaked database is a leaked password list. People reuse passwords: every other site of theirs is now open.

*Never store passwords. Look at the first box: a table with the password in plain text. Think about what a database leak means then. Everyone's password is exposed, and since many people reuse the same password everywhere, their accounts on other sites are exposed as well.*

**CLICK**

Appears:

- Stored as a hash

```text
nino@example.com   $argon2id$v=19$m=65536,...
```

- A hash is a one-way function of the password. A leak reveals hashes, not passwords.

*The second box shows what we store instead: a hash. A hash is a one-way function. You can compute it from the password, but you cannot go back from the hash to the password. So a leak shows hashes, not passwords.*

**CLICK**

Appears:

- Login: hash what the user typed, compare it with the stored hash. The password itself is never saved, never logged, never returned.

*How do we check a login, then? We hash what the user typed, using the same method, and compare it to the stored hash. The real password is never saved, never logged, and never sent back.*

## SLIDE 6 · Not any hash

**ON THE SLIDE**

- SHA-256
- argon2id
- Built for
- checksums, signatures
- password storage
- Speed
- very fast
- deliberately slow (about 0.1 s)
- Salt
- you must add it yourself
- random salt built in
- Guessing attack
- billions of tries per second
- each try costs real time and memory

*A word of caution: not every hash is good for passwords. The table compares two. The first was designed for checksums and signatures, where speed is a virtue. The second was designed for passwords, where slowness is the virtue. Why? An attacker who steals a database will try billions of guesses. A fast hash lets them try billions a second. A slow, memory-hungry hash makes every guess cost real time and memory. The salt is also built in, which we look at next.*

**CLICK**

Appears:

- A fast hash is also fast to guess against . Slowness is the feature. Never invent your own scheme, and never use SHA-256, MD5, or encryption for passwords.

*So the rule: slowness is the feature here. Never invent your own scheme, and never use a fast hash, an old hash, or encryption for passwords.*

## SLIDE 7 · The salt

**ON THE SLIDE**

```text
nino@example.com  $argon2id$v=19$m=65536,t=3,p=4$Wm0x...$Qk8...
tamar@example.com $argon2id$v=19$m=65536,t=3,p=4$b1pR...$3Ls...
                                                  ^^^^
                           both chose "correct-horse-battery"
```

Jessie's speech bubble: “Same password, two users.”

*Here is something that surprises people. Two users, who chose exactly the same password. And look at their stored values: they are different. The difference is a salt, which is a random value created for each password and mixed in before hashing.*

**CLICK**

Appears:

- A salt is random data mixed in before hashing. Identical passwords give different hashes, so one cracked hash cracks nobody else, and precomputed tables are useless.

Jessie's speech bubble: “Two different hashes. That is the salt.”

*Why does this matter? If the hashes were identical, cracking one would crack everybody with that password, and attackers could use big precomputed tables. With a salt, every user's hash must be attacked separately. Two different hashes: that is the salt at work.*

## SLIDE 8 · Anatomy of an argon2 hash

**ON THE SLIDE**

```text
$argon2id$v=19$m=65536,t=3,p=4$<salt>$<hash>
```

| Part | Meaning |
|---|---|
| argon2id | the variant. OWASP recommends it first |
| v=19 | the algorithm version |
| m=65536 | memory cost: 64 MiB per hash |
| t=3 , p=4 | time cost (passes) and parallelism |
| <salt> | random, generated for you, stored in the string |

*A hash like this looks like a random string, but it has a structure, and knowing it helps you read it. It starts with the name of the variant, then the version, then the settings that were used: how much memory, how many passes, how much parallelism. After those come the random salt and the hash itself.*

**CLICK**

Appears:

- The settings travel inside the string, so verify needs no extra arguments. Alternatives: Node's built-in crypto.scrypt (no install), or bcryptjs if argon2 will not install. Same idea, same function names: hash and compare .

*All the settings travel inside the string. That means the verify function needs nothing else: it reads everything from the stored hash. If argon two will not install on your computer, there are alternatives with the same two functions: the one built into Node, or a pure JavaScript library.*

## SLIDE 9 · Hash and verify

**ON THE SLIDE**

```js
import argon2 from "argon2";

// at registration: store this, never the password
const passwordHash = await argon2.hash(password);

// at login: the stored hash first, what was typed second
const ok = await argon2.verify(user.passwordHash, password);
```

*Two calls are all you need. At registration, you turn the password into a hash and store the hash. At login, you give the verify function the stored hash first, and then what the user typed.*

**CLICK**

Appears:

- Both are async : hashing is slow on purpose, so it must not block the event loop (session 2).
- The order of arguments is hash, then password . Swapped, it simply returns false.
- Never compare hashes with === yourself. verify does it correctly.

*Three notes. Both are asynchronous, because hashing is slow on purpose, and we must not block the event loop. The order of the arguments matters: if you swap them, it simply says false, which is a confusing bug. And never compare hashes yourself with an equals sign. The verify function does it correctly.*

## SLIDE 10 · A login error says as little as possible

**ON THE SLIDE**

```text
login  nobody@example.com  / x1x1x1x1x1
401  { "error": "wrong email or password" }

login  nino@example.com    / wrong-one-12
401  { "error": "wrong email or password" }
```

Jessie's speech bubble: “An attacker tries two logins.”

*Now a design decision about the login error. Imagine an attacker who tries two logins. One with an email that does not exist, and one with a real email and a wrong password. What should the server say?*

**CLICK**

Appears:

- "No such user" for one and "wrong password" for the other tells an attacker which emails have accounts . Same status, same message, every time.

Jessie's speech bubble: “Same message, same status. Nothing learned.”

*The same thing, with the same status and the same message, in both cases. If the messages differed, saying no such user for one and wrong password for the other, the attacker would learn which emails have accounts, and could focus on those. Same message, same status. They learn nothing.*

## SLIDE 11 · What a JWT is

**ON THE SLIDE**

- header
- eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9
- payload
- eyJpYXQiOjE3NjUzOTY4MDAsImV4cCI6MTc2NTQwMDQwMCwic3ViIjoiMSJ9
- signature
- 37elpLVvK6Z9AWSew4KTbDexb3NDgL8E54IueWqwvvY

*Now the token. After a successful login, we give the client something it can show with each later request, so that it does not need to send the password again. That something is a J W T. It looks like three long strings joined by dots. Here are the three parts separately: the header, the payload, and the signature.*

**CLICK**

Appears:

- {"alg":"HS256","typ":"JWT"}
- which algorithm signed it

*The header describes how the token was signed.*

**CLICK**

Appears:

- {"iat":1765396800,"exp":1765400400,"sub":"1"}
- the claims: who (sub), when it was issued (iat), when it dies (exp). Anyone can read this.

*The payload carries the claims. The important one is the subject, which identifies the user. Another says when the token was issued, and another when it expires. Anyone can read this.*

**CLICK**

Appears:

- HMAC-SHA256( header.payload, secret )
- made with the secret. Only the server can produce it, so only the server can check it.

*The signature is the proof. It is computed from the header and payload, using a secret that only the server knows. Only the server can create a valid signature, so only the server can check one.*

## SLIDE 12 · Signed is not encrypted

**ON THE SLIDE**

```text
$ node -e "console.log(Buffer.from(process.argv[1].split('.')[1],
    'base64url').toString())" <the-token>

{"iat":1765396800,"exp":1765400400,"sub":"1"}
```

Jessie's speech bubble: “Can you read a token without the secret?”

*I want to prove that the payload is readable. This command takes the middle part of a token and decodes it. No secret is used anywhere. The output is the claims in plain JSON. So the question is: can you read a token without the secret?*

**CLICK**

Appears:

- No secret needed. The payload is only encoded . Never put a password, a hash, or anything private in a token. The signature proves nobody changed it, not that nobody can read it.

Jessie's speech bubble: “Yes. Anyone can.”

*Yes. Anyone can. The payload is only encoded, not encrypted. So never put a password, a hash, or anything private in a token. The signature proves that nobody changed the token, not that nobody can read it.*

## SLIDE 13 · Why tampering fails

**ON THE SLIDE**

- Login at sub: "1" gives a token with signature S .
- Someone edits the payload to sub: "2" , hoping to become user 2. They keep the old signature S .
- The server recomputes the signature over the new payload with its secret. It no longer equals S .

*So what stops someone from editing a token? Think through the steps. A user logs in as user one and receives a token with a signature. They change the payload to say user two, and they keep the old signature. When the server checks it, it recomputes the signature for the new payload, using its secret. The result no longer matches the signature in the token.*

**CLICK**

Appears:

- Result: JsonWebTokenError: invalid signature , and a 401 . Without the secret nobody can produce a matching signature.

*The check fails, the server answers four oh one. Without the secret, nobody can produce a matching signature.*

**CLICK**

Appears:

- The secret is the whole security of the system. Anyone who has it can mint a token for any user.

*This means the secret is the entire security of the system. Anyone who obtains it can create a token for any user.*

**CLICK**

Appears:

- The same mechanism is why a changed header ( alg: none ) must be refused too. The next slides say how.

*The same idea explains one more attack: changing the header to claim that no signing was used. The next slides explain how we refuse that.*

## SLIDE 14 · Four rules for safe use

**ON THE SLIDE**

| Rule | Why |
|---|---|
| The secret comes from the environment ( JWT_SECRET ): long, random, never in Git | a guessable or leaked secret lets anyone forge tokens |
| Pin the algorithm when verifying: algorithms: ["HS256"] | a token must not choose its own, none included |
| Every token has an expiry (about an hour here) | a token without one is valid forever |
| Nothing private goes inside | the payload is readable by anyone holding it |

*Four rules make a token safe. The secret must come from the environment, be long and random, and never be committed, because a guessable or leaked secret lets anyone forge tokens. When verifying, you state which algorithm you accept, so that a token cannot choose its own, and especially not the one that means no signature at all. Every token must expire, otherwise a stolen token is valid forever. And nothing private may go inside, because the payload is readable.*

**CLICK**

Appears:

- Rotating the secret invalidates every token ever issued. That is the fix after a leak.

*If your secret leaks, you change it, and every token ever issued becomes invalid. That is the cure after a leak.*

## SLIDE 15 · What a JWT cannot do

**ON THE SLIDE**

- The server stores nothing : it only checks the signature. So it cannot cancel a token before it expires.
- A stolen token works until its exp . That is why the expiry is short.

Jessie's speech bubble: “Can you cancel a token?”

*What can a token not do? The server stores nothing about tokens: it only checks signatures. So it cannot cancel a token before it expires. If someone steals a token, it works until its expiry. That is why expiry is short.*

**CLICK**

Appears:

- The usual answer in real systems: a short-lived access token plus a longer-lived refresh token . That is beyond this series. Know it exists, so you never think the problem is solved.

Jessie's speech bubble: “Not before it expires.”

*Real systems solve this with two tokens: a short-lived one for access, and a longer-lived one for renewing it. That is beyond this series, but it is important that you know it exists, so that you never think that the problem is solved.*

**CLICK**

Appears:

- Logout with plain JWTs is a client-side act: forget the token. There is nothing for the server to delete.

Jessie's speech bubble: “Real systems use refresh tokens. Name it, move on.”

*And logging out, with plain tokens, is an act of the client: it simply forgets the token. There is nothing for the server to delete. Name the idea of refresh tokens, and move on.*

## SLIDE 16 · Where the client keeps it

**ON THE SLIDE**

| Option | Strength | Cost |
|---|---|---|
| localStorage + Authorization header | simple, works for any client | any script on the page can read it (an XSS bug leaks it) |
| httpOnly cookie | scripts cannot read it | the server must now defend against cross-site request forgery |

*Where does the client keep the token? Each choice has a trade-off. Storing it in the browser's local storage is simple and works for any kind of client, but any script on the page can read it, so a cross-site scripting bug leaks it. A cookie that scripts cannot read is safer against that, but then the server has to defend against a different attack, forged requests from other sites.*

**CLICK**

Appears:

- This course sends the token in a header: Authorization: Bearer <token> .
- Neither choice is free. State the trade-off and move on.
- The header also makes the browser preflight every request. Session 6’s CORS setup already allows it.

*In this course the client sends the token in a header, which makes the browser ask permission first, and our CORS settings from session six already allow it. Neither choice is free. State the trade-off and move on.*

## SLIDE 17 · Four codes, used precisely

**ON THE SLIDE**

| Code | Meaning | Example |
|---|---|---|
| 400 | the request itself is malformed | Zod rejects the body (session 6) |
| 401 | I do not know who you are | no token, a bad token, an expired one |
| 403 | I know who you are, and no | authenticated, not allowed |
| 404 | for someone else’s record, often better than 403 | does not even confirm it exists |

*Four status codes need precision here. Four hundred: the request itself is malformed, for example when the validation rejects it. Four oh one: I do not know who you are, because there is no token, a bad token, or an expired one. Four oh three: I know who you are, and the answer is no. And four oh four: for someone else's data, often the better answer, since it does not even confirm that the data exists.*

**CLICK**

Appears:

- 401 is not "not allowed". It means unauthenticated . "I know you, and no" is 403.

*The one people misuse: four oh one is not for not allowed. It means unauthenticated. Not allowed, after identification, is four oh three.*

## SLIDE 18 · Logged in is not enough

**ON THE SLIDE**

- Only checks login

```sql
SELECT * FROM books
WHERE id = $1
```

- Any logged-in user can read any book by guessing ids.

Jessie's speech bubble: “Where do most breaches happen?”

*Now the check that is forgotten more than any other. On the left, a query that only checks login. It finds a book by its id, and the logged-in user could read any book just by guessing numbers. Where do most breaches happen?*

**CLICK**

Appears:

- Checks ownership

```sql
SELECT * FROM books
WHERE id = $1 AND user_id = $2
```

- Someone else’s book looks exactly like a book that does not exist.

Jessie's speech bubble: “Not at login. At the missing check.”

*On the right, the query also asks that the book belongs to this user. Now someone else's book looks exactly like a book that does not exist. Most real breaches are not at the login at all. They are at a missing check like this.*

**CLICK**

Appears:

- The most serious mistake in the series. Every select, update and delete on user data carries the user, enforced in the SQL, not remembered in the route.

Jessie's speech bubble: “Every query carries the user.”

*This is the most serious mistake in the series. Every select, update and delete on user data must carry the user, enforced in the SQL itself, and not remembered in the route. That way you cannot forget it in one route.*

## SLIDE 19 · A stricter limiter on login

**ON THE SLIDE**

```js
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

*Now a stricter limit for the login route. The first part is the auth routes file: a limiter with its own settings, fifteen minutes and ten attempts, with its own message, placed only on the login route. The second is the login rule in the auth service, and let me tell you what it does as a story. The controller has already checked the shape of the credentials. The service looks up the user by email. It then checks the password against the stored hash. Then comes the important decision: if the user does not exist, or the password is wrong, the answer is the same four oh one with the same message. Only if everything is right does it create a token, and the controller sends it.*

**CLICK**

Appears:

- Session 6's limiter, but low and on this route only . It slows password guessing to a crawl. The whole-API limiter still applies as well.

*The limiter is placed before the route, so it applies first. It is session six's idea, but stricter and only on this route. It slows password guessing to a crawl, while the general limiter still applies everywhere.*

## SLIDE 20 · Nine steps, typed live

**ON THE SLIDE**

- Step
- 1
- users table, user_id on books
- 2
- register (hash, 201, never the hash back)
- 3
- look at what was stored
- 4
- login, JWT_SECRET
- 5
- read the token
- 6
- requireAuth
- 7
- a tampered token
- 8
- ownership
- 9
- login rate limit

Jessie's speech bubble: “Now we build it all.”

*Now we build everything live. Look at the nine steps, which are a map for the next stretch. The database needs a table for users. Then registration. Then we look at what is really stored. Then login with a secret. Then we read a token. Then we protect routes. Then we try forged tokens. Then we check ownership. And finally we hit the login limit.*

**CLICK**

Appears:

Jessie's speech bubble: “Step one: the users table.”

*Step one: the users table.*

## SLIDE 21 · The users table, as migrations

**ON THE SLIDE**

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

*Last session our tables were born in migration one. Today the database changes shape, so we do it the way we promised: two new files, numbered two and three. Migration one is not touched; it already ran on every laptop in this room.*

*Migration two is the users table: a generated id, an email that must exist and be unique, a column for the password hash, and a creation time. The column is called hash on purpose. There is no column for the password itself, and there never will be.*

*Migration three gives every book an owner. Read it slowly, because it is the hard kind of change: a change to a table that already has rows. A required user id cannot be added to books that have no owner. Our existing books are test data, so we delete them first. Then alter table adds the column, with a foreign key to users. And the slug rule changes: until now a slug was unique in the whole table, now it is unique per user. Your Dune and my Dune are different books.*

**CLICK**

Appears:

- 001 is never edited: changes go forward as new files. Our old books are test data, so 003 deletes them; with real data you would give each book an owner first. Slugs become unique per user.

*On a real product you would never delete people's books. You would add the column as optional, give each old book an owner, and only then make it required: the same change in three small steps. The rule does not change: forward only, one numbered file at a time.*

## SLIDE 22 · The BookRepository changes shape

**ON THE SLIDE**

```ts
// What the service needs from storage: every method takes the user.
export interface BookRepository {
  list(userId: number, page: Page): Promise<Book[]>;
  get(userId: number, id: number): Promise<Book | undefined>;
  create(userId: number, input: NewBook): Promise<Book>;
}
```

- Every method takes the user: a user only ever sees their own books.
- In book.pg-repository.ts the queries gain WHERE b.user_id = $1 , or WHERE b.id = $1 AND b.user_id = $2 , and create inserts user_id first.

*This slide shows the contract between the service and storage, and it changes in one important way: every method now takes the user's id as the first argument. This is how ownership is enforced by design. Nothing can ask for books without saying whose books.*

*In the database repository, the queries gain a condition on the user's id, and creating a book records who it belongs to.*

**CLICK**

Appears:

- Run npm run typecheck . It now lists every place that must change . That is the interface doing its job.

*And the compiler helps. Run the type check, and it lists every place that must change: the repository, the service, the controller. That is what an interface is for.*

## SLIDE 23 · Credentials and the user repository

**ON THE SLIDE**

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

*Two more building blocks. First, the rules for the credentials: a valid email, and a password of at least ten characters, with messages in plain language. Second, a separate repository for users, like the one for books. It can look up a user by email, and create one. Creating returns nothing when the email is already taken.*

**CLICK**

Appears:

- create returns undefined when the email is taken. Install first: npm install -E argon2 jsonwebtoken and npm install -E -D @types/jsonwebtoken .

*Notice the design: instead of throwing an error for a duplicate, creation returns nothing, and the service decides what to answer. You also need to install the hashing and token libraries first.*

## SLIDE 24 · A duplicate email, caught by the database

**ON THE SLIDE**

```js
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

*How do we detect a duplicate email? We do not check first and then insert, because two simultaneous registrations could both pass the check. Instead, we just try to insert, and let the database's unique rule decide. If the database reports a unique violation, which the helper from session seven recognises, we return nothing. Any other error is passed on.*

**CLICK**

Appears:

- The UNIQUE constraint does the work. PostgreSQL error 23505 ( isUniqueViolation , from session 7) becomes undefined , and the service turns that into a 409 . Two requests at once cannot both win: this is what the database is for.

*The unique constraint does the real work, and it cannot be fooled by timing. The service will turn this into a four oh nine. Two requests at once cannot both win. This is what a database is for.*

## SLIDE 25 · The register route

**ON THE SLIDE**

```js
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

*Registration is a good summary of the session so far, split across two layers. The controller validates the credentials, answering four hundred with field messages if they are wrong. The service hashes the password and tries to create the user. If the email is taken, it throws a four oh nine. If everything succeeds, the controller answers two oh one, with only the id and the email. Look at the comment: never the hash.*

**CLICK**

Appears:

- users.create ends with RETURNING id, email : the hash never leaves the repository.
- Valid: 201 {"id":1,"email":"nino@example.com"} . Same email again: 409 . {"email":"nope","password":"short"} : 400 , one message per field.

*Notice where the hash stops: the insert in the repository returns only the id and the email, so the hash never even reaches the service. A new column can never leak by accident. A valid registration gives two oh one, the same email again gives four oh nine, and invalid input gives four hundred with one message per field.*

## SLIDE 26 · Look at what was stored

**ON THE SLIDE**

```text
-- Neon · SQL Editor
SELECT email, password_hash FROM users;
 nino@example.com  | $argon2id$v=19$m=65536,t=3,p=4$...
 tamar@example.com | $argon2id$v=19$m=65536,t=3,p=4$...
```

Jessie's speech bubble: “Open the table in Neon.”

*Let us look at what was actually stored. In Neon's SQL Editor, we select the emails and password hashes. Each hash begins with the argon two marker, followed by its settings. It is not the password, and it is not readable.*

**CLICK**

Appears:

- Register a second user with the same password : the hashes differ. One hash takes about a tenth of a second, and that cost is the feature.

Jessie's speech bubble: “Starts with $argon2id. Two users, two different hashes.”

*Now register a second user with the same password, and compare: the hashes are different, because of the salt. Also note how long one registration takes: about a tenth of a second, and that cost is the feature.*

## SLIDE 27 · Login and signing

**ON THE SLIDE**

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

*Login and signing. The first piece creates a token for a user: it signs an empty payload with the secret, and puts the user's id in the subject, with an expiry of one hour and the named algorithm. The second part is the login rule we already know, in the service: find the user, verify the password, throw the same four oh one for any failure, and return the token on success. The controller sends it.*

**CLICK**

Appears:

- Subject is the user id, expiry one hour, algorithm named. The same 401 and message for an unknown email and for a wrong password.

*Three decisions are encoded here: the subject is the user id, the expiry is one hour, and the algorithm is named explicitly. And the same four oh one with the same message for an unknown email and for a wrong password.*

## SLIDE 28 · JWT_SECRET: a real one, or no start

**ON THE SLIDE**

```text
$ node -e "console.log('JWT_SECRET=' +
    require('crypto').randomBytes(32).toString('hex'))"
JWT_SECRET=03d14272601210db1d8ecdd9448ffc61b14c95a6a598067d42118612f53bf373
```

*The secret needs to be real. This command generates thirty-two random bytes and prints them as hexadecimal. The result goes into the settings file, and the example file gets a placeholder.*

**CLICK**

Appears:

```js
// src/index.ts
const secret = process.env.JWT_SECRET; // string | undefined
if (!secret || secret.length < 32) {
  console.error(
    "JWT_SECRET is missing or too short. Add it to .env (see .env.example).",
  );
  process.exit(1);
}
```

*In the index file, we read the secret from the environment. Since it could be missing, the compiler makes us decide what to do. We also refuse a secret shorter than thirty-two characters, because a short one can be guessed. Either way, we stop the program immediately, with a clear message.*

**CLICK**

Appears:

- The compiler asks what happens when it is missing. The answer is to stop at startup with a clear message , never to sign tokens with undefined . A placeholder goes in .env.example .

*This is the right decision: stop at startup, rather than sign tokens with an undefined secret. A server that starts without its secret is a security bug, quietly waiting to happen.*

## SLIDE 29 · requireAuth

**ON THE SLIDE**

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

*Two pieces. The first, in the auth service, checks a token: it verifies the signature with the secret and the allowed algorithm, and it checks the shape of the result, because a verified token could still have an unexpected payload. It returns the user id inside. The second is the middleware that protects routes, and it is a factory: it takes the secret and returns a middleware. Is there an authorization header with the right prefix? If not, four oh one. Then it checks the token. If that works, it stores the user id on the request and lets the request continue. Any failure is a four oh one with a clear message.*

**CLICK**

Appears:

- A factory: it takes the secret and returns the middleware. Anything wrong is a 401. next() only when the token is verified.

*The important rule: it continues only when the token is verified. A request never passes by accident.*

## SLIDE 30 · Two TypeScript points, said aloud

**ON THE SLIDE**

- verify returns string | JwtPayload
- The token is untrusted until it is verified and its shape checked. A string payload is a 401. Never as { id: number } .

*There are two TypeScript details. First, the verify function returns either a string or an object, and the token is untrusted until it has been verified and its shape checked. A string is a four oh one. And we never cast it to a type we only hope it has.*

**CLICK**

Appears:

- req.user needs a declaration

```ts
declare global {
  namespace Express {
    interface Request {
      user?: { id: number };
    }
  }
}
```

*Second, we want the request to carry a user, but the original request type does not know about it. This declaration extends the request type with an optional user.*

**CLICK**

Appears:

- Only a type: it is erased before the code runs. Next to requireAuth , it adds user to Express's Request .

*It is only a type, so it is erased before running, and it is allowed by our compiler setting. It lives next to the middleware and adds the user to Express's request.*

## SLIDE 31 · On the routes

**ON THE SLIDE**

```js
// src/app.ts: every /api/books route needs a login first
app.use("/api/books", requireAuth(secret), bookRoutes(bookController));

// the controller: the user id comes from the token, never the body
res.json(await service.list(currentUserId(req), page.data));
```

*Now using it. In app dot t s, every route under slash API slash books passes the login check first, so by the time a controller runs, the user is already known. The controller takes the user's id from the token, never from the body, and passes it down through the service to the repository, which only returns that user's books.*

**CLICK**

Appears:

| Request | Answer |
|---|---|
| no Authorization header | 401 {"error":"login required"} |
| Authorization: Bearer <token> | 200 and the user’s own books |

*Two requests to test it. Without the header, we get four oh one, login required. With a valid token, we get two hundred and the user's own books.*

## SLIDE 32 · Two forged tokens

**ON THE SLIDE**

| Attack | How it is built | Result |
|---|---|---|
| tampered payload | "sub":"1" changed to "sub":"2" , old signature kept | 401 invalid or expired token ( invalid signature ) |
| alg: none | header {"alg":"none"} , the real payload, empty signature | 401 : refused, because verify pins algorithms: ["HS256"] |

Jessie's speech bubble: “Forge a token.”

*Time to attack our own system. Two forged tokens. In the first, we edit the payload to claim a different user, and keep the old signature. In the second, we change the header to say there is no signature at all, with an empty signature. We expect both to be refused.*

**CLICK**

Appears:

- Both are rejected. Without the algorithm pin the second one is a real, historic vulnerability. jwt.decode would accept both: it reads a token without checking it .

Jessie's speech bubble: “The server says no. Twice.”

*Both are rejected with a four oh one. The first fails because the signature no longer matches. The second fails because our verify call names the only algorithm it accepts. Without that pin, the second attack is a real, historic vulnerability. And a function that only decodes, without verifying, would accept both. Always verify.*

## SLIDE 33 · Ownership, live

**ON THE SLIDE**

- Condition removed
- User A creates a book ( 201 ). User B asks for it by id.

```text
GET /books/1   (as B)
200  { "id": 1, "title": "Dune", "slug": "dune", "author": "Frank Herbert" }
```

- B reads A’s data.

*Now ownership, live. On the left, we have removed the condition from the query. User A creates a book. User B asks for it by its id, and receives it. B has just read A's data.*

**CLICK**

Appears:

- Condition restored

```text
GET /books/1   (as B)
404  { "error": "book not found" }
GET /books     (as B)
200  []
```

- B cannot even tell the book exists.

*On the right, we restore the condition. B asks for the same book and gets a four oh four, and B's list is empty. B cannot even tell that the book exists.*

**CLICK**

Appears:

- Say the pinned sentence again: authentication asks who you are, authorization asks what you may do, mixing them up is how data leaks.

*Say the sentence again: authentication asks who you are, authorization asks what you may do. Mixing them up is how data leaks.*

## SLIDE 34 · Hit the login limit

**ON THE SLIDE**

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

Jessie's speech bubble: “Guess wrong passwords, again and again.”

*Finally, the login limit. We guess wrong passwords repeatedly. Look at the list: the first eleven attempts are rejected with four oh one. The twelfth is answered with four twenty-nine, too many requests.*

**CLICK**

Appears:

- In the checked run the twelfth wrong attempt was the first 429 . Short on time? Say this step instead of showing it.

Jessie's speech bubble: “The twelfth attempt gets a 429.”

*In the run that I checked, the twelfth wrong attempt was the first to be blocked. If you are short on time, say this step instead of showing it.*

---

# SHOW THE REST AFTER THE CODING SESSION

*Stop here. Go to Part 2, the coding session. When the demonstrations are done, come back and show the slides below.*

---

## SLIDE 35 · The usual mistakes

**ON THE SLIDE**

| Mistake | Why it hurts | Fix |
|---|---|---|
| returning the user row, hash included | leaks the hash | build the response by hand |
| different messages for no user / wrong password | confirms which emails exist | one 401, one message |
| a short or committed JWT_SECRET | anyone can forge tokens | long, random, in .env |
| jwt.verify(...) as { id: number } | trusts unchecked input | narrow it |
| jwt.decode instead of jwt.verify | checks nothing | always verify |
| login checked, ownership not | one user reads another’s data | user_id in every query |
| a token with no expiry | valid forever | expiresIn |
| private data in the token | readable by anyone | ids only |
| a fast hash, or encrypting passwords | cheap to crack | argon2 |
| 401 for "not allowed" | wrong meaning | 403 (or 404) |

*These are the mistakes. Notice that almost all are about leaking: leaking the hash in a response, leaking information through different error messages, leaking a weak secret, trusting unchecked data, forgetting ownership. Security mistakes are almost always a missing check or a message that says too much. When you review your own code, read it with those two questions: what does this reveal, and what did I forget to check?*

## SLIDE 36 · Add authentication

**ON THE SLIDE**

- users table; user_id on your resource
- register, login: argon2, generic error, JWT
- requireAuth on every data route
- Ownership enforced in the SQL
- Stricter rate limit on /auth/login
- JWT_SECRET in .env, never committed
- What does "done" look like? →

Jessie's speech bubble: “Your homework!”

*Your homework. You add authentication to your own project. Start with the users table and a reference on your own resource. Then registration and login, with a hash, a generic error, and a token with expiry. Protect every data route. Make the SQL enforce ownership. Add a stricter limit to login. And keep the secret in the environment. Work through the list in that order, and test each step with Thunder Client.*

**CLICK**

Appears:

- ✓

Jessie's speech bubble: “A users table and user_id on your resource.”

*First the table and the reference.*

**CLICK**

Appears:

Jessie's speech bubble: “Register and login, hashed, generic error, expiry.”

*Then registration and login.*

**CLICK**

Appears:

Jessie's speech bubble: “requireAuth on every data route.”

*Then protect every data route.*

**CLICK**

Appears:

Jessie's speech bubble: “Ownership in the SQL.”

*Then ownership in the SQL.*

**CLICK**

Appears:

Jessie's speech bubble: “A stricter login limit.”

*Then the stricter login limit.*

**CLICK**

Appears:

Jessie's speech bubble: “JWT_SECRET in .env, never committed.”

*And the secret in the environment, never committed.*

**CLICK**

Appears:

- acceptance

```text
password_hash starts with $argon2id$
no response contains a password or hash
401 without a token, and with a tampered one
user B cannot read user A's record
$ npm run typecheck   (clean)
```

Jessie's speech bubble: “That is what done looks like.”

*This is what done looks like: the stored hash begins with the argon marker, no response contains a password or a hash, no token gives four oh one, a tampered token gives four oh one, user B cannot read user A's data, and the type check is clean.*

## SLIDE 37 · Six myths, busted

**ON THE SLIDE**

- myth
- “A JWT is encrypted.”
- truth
- It is signed. Anyone can read the payload.
- myth
- “SHA-256 is secure enough for passwords.”
- truth
- It is fast, so guessing is fast. Use argon2.
- myth
- “Logged in means allowed.”
- truth
- Every query must also check that the record is theirs.
- myth
- “Different errors help users.”
- truth
- They help attackers. One message for both failures.
- myth
- “Logout deletes the token.”
- truth
- The server stores nothing. The client forgets it.
- myth
- “A hidden id is a secret.”
- truth
- Ids get guessed. Ownership is the protection.
- Click to flip the myths →

Jessie's speech bubble: “Think you know?”

*Six myths. Say the truth to yourself first.*

**CLICK**

Appears:

Jessie's speech bubble: “Myth one…”

*A token is signed, not encrypted. Anyone can read its payload.*

**CLICK**

Appears:

Jessie's speech bubble: “Myth two…”

*A fast hash is a bad choice for passwords, because guessing is fast too.*

**CLICK**

Appears:

Jessie's speech bubble: “Myth three…”

*Logged in does not mean allowed. Every query must check ownership.*

**CLICK**

Appears:

Jessie's speech bubble: “Myth four…”

*Different error messages help attackers, not users.*

**CLICK**

Appears:

Jessie's speech bubble: “Myth five…”

*Logging out does not delete the token on the server. The server stores nothing.*

**CLICK**

Appears:

Jessie's speech bubble: “Six myths, busted!”

*A hidden id is not a secret. Ownership is the protection.*

## SLIDE 38 · You made it! Session 8 ✓

**ON THE SLIDE**

- Push your auth and ownership; post in #homework as S8
- Stuck? Tag me: @Jessie
- Next: testing with Vitest. Turn today's hand checks into tests

*You made it! Push your authentication and ownership, and post in the homework channel with S eight. Next time: testing with Vitest. Turn today's hand checks into tests. Thank you!*


---

# Questions students often ask

**IF A STUDENT ASKS** *"What is the difference between hashing and encryption?"*

*Encryption is two-way: with the key you can get the original back. Hashing is one-way: you can never get the original back, only check a guess. For passwords we want one-way, because we never need the original.*

**IF A STUDENT ASKS** *"What if a user forgets their password?"*

*You cannot recover it, because you never had it. The standard solution is a reset: send an email with a one-time link, and let them choose a new one. That is on the where-to-go-next list.*

**IF A STUDENT ASKS** *"What is OAuth, or sign in with Google?"*

*A way to let another service, like Google, prove who the user is, so you do not store passwords at all. It is more complex, and is on the where-to-go-next list.*

**IF A STUDENT ASKS** *"Why base64url and not base64?"*

*Standard base64 uses characters like plus and slash and equals, which have special meanings in addresses. The url version replaces them with safe characters, so a token can travel in a header or an address.*

**IF A STUDENT ASKS** *"Why is the token string a long text?"*

*It carries the header, the claims, and the signature, all encoded. About a hundred to two hundred characters. It is the price of not storing anything on the server.*

**IF A STUDENT ASKS** *"What is HS256?"*

*HMAC with SHA-256. One shared secret is used to sign and to verify. There is also RS256, which uses a key pair: a private key to sign and a public key to verify. That is used when many services must verify tokens, but only one should create them.*

**IF A STUDENT ASKS** *"Is an hour too short or too long?"*

*It is a balance. Short means less damage if stolen, but users log in more often. Real systems use short access tokens with refresh tokens. One hour is a reasonable teaching default.*

**IF A STUDENT ASKS** *"What is a closure?"*

*A function that remembers the variables from the place where it was created. Require auth returns an inner function that remembers the secret. So the middleware can use the secret later, even though require auth already finished.*

---

