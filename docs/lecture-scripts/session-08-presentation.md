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
| **CLICK** | Press the right arrow once. The next item appears. |
| **EXPLAIN THE CODE** | The code is on the slide (or in the finished file). Explain it line by line from the italic text. The code is repeated here so you can read along. |
| **DEEP DIVE · CORE** | A deeper explanation of the topic. Say it. |
| **DEEP DIVE · IF TIME** | An even deeper layer. Say it only if you are on schedule. |
| **IF A STUDENT ASKS** | A ready answer to a common question. Read it only if somebody asks. |
| **ASK** | Ask the room, then count to five in your head. |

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
| 3 | "If you are logged in, may you see everything?" |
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
| 21 | The users table |
| 22 | The Store changes shape |
| 23 | Credentials and the user store |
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
| 36 | Homework (the checklist on screen) |
| 37 | Six myths, busted |
| 38 | Checkpoint |

---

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

**DEEP DIVE · CORE** *A picture from a hotel.*

*At the front desk, you show your passport, and you get a key card. That is authentication: the hotel learns who you are. But the key card only opens your own room, and the gym. It does not open other rooms. That is authorization: what you may do, given who you are.*

*A hotel that gave every guest a key to every room would be authenticating, but not authorizing. That is exactly what happens in an API that checks the login but not the owner: anyone logged in can open anyone's data.*

*The two have different failures. If I do not know who you are, I answer four oh one. If I know who you are, and you may not, four oh three, or four oh four.*

## SLIDE 5 · Never store passwords

*Never store passwords.*

*On the left, stored as typed. A leaked database is a leaked password list. People reuse passwords. Every other site of theirs is now open.*

**CLICK** *On the right, stored as a hash. A hash is a one-way function of the password. A leak reveals hashes, not passwords.*

**CLICK** *At login: hash what the user typed, and compare it with the stored hash. The password itself is never saved, never logged, never returned.*

**DEEP DIVE · CORE** *What is a hash?*

*A hash function takes any input, and produces a fixed-size scramble. The same input always gives the same output. But you cannot go backwards: from the output, you cannot calculate the input. It is a one-way street.*

*Why does this help with passwords? When a user registers, you hash their password, and store only the hash. When they log in, you hash what they typed, and compare it with the stored hash. If they match, the password was right. You never need to know the real password.*

*If someone steals your database, they get hashes. To use them, they have to guess passwords, hash each guess, and compare. That is slow, if we choose the hash function well. And that is the next slide.*

*A very important human fact: people reuse passwords. If your database leaks plain passwords, the attackers will try the same email and password on email accounts, banks, social networks. Your leak harms people far beyond your site. That is why storing passwords in plain text is considered a serious professional failure.*

**ALSO ON THE SLIDE** (terminal or output; it appears after the clicks, so do not read it before the room has had a chance to guess):

```text
nino@example.com   hunter2hunter2
```

```text
nino@example.com   $argon2id$v=19$m=65536,...
```

## SLIDE 6 · Not any hash

*Not any hash.*

*SHA-256 is built for checksums and signatures. It is very fast. Billions of tries per second.*

*Argon2 is built for password storage. It is deliberately slow, about a tenth of a second. It has a random salt built in. Each try costs real time and memory.*

**CLICK** *A fast hash is also fast to guess against. Slowness is the feature. Never invent your own scheme. Never use SHA-256, MD5, or encryption for passwords.*

**DEEP DIVE · CORE** *Why do we want slow?*

*Imagine an attacker who stole the hashes. They want to guess passwords. Their method: take a list of common passwords, hash each one, compare to the stolen hashes. With a fast hash like SHA-256, a modern graphics card can try billions of guesses per second. Every common password falls in minutes.*

*With argon2, each guess costs about a tenth of a second of real processing, and tens of megabytes of memory. A legitimate user logging in waits a tenth of a second and never notices. But an attacker who needs to make billions of guesses now needs years, or enormous hardware. Slow is cheap for us, and expensive for them.*

*Argon2 comes in variants. Argon2id is the one recommended by security organisations such as OWASP. Another respected choice is bcrypt, which is older. And Node has a built-in function called scrypt. We use argon2, and use bcryptjs as a fallback if argon2 will not install on someone's machine.*

*The rule of the professionals: never invent your own way of storing passwords. Use a proven function, with its defaults.*

## SLIDE 7 · The salt

*The salt.*

*Two users, same password. Two different hashes. Look at the part in the middle: that is the salt.*

**CLICK** *A salt is random data mixed in before hashing. Identical passwords give different hashes. So one cracked hash cracks nobody else. And precomputed tables are useless.*

**DEEP DIVE · CORE** *Without a salt, everyone who chooses the password password one two three gets exactly the same hash. An attacker can compare. If one hash is cracked, every user with the same password is cracked at once. Worse, attackers prepare huge tables in advance, listing the hashes of millions of common passwords. With such a table, cracking is a simple lookup.*

*A salt is a random value, different for each user, mixed into the password before hashing. Two users with the same password now get different hashes. A precomputed table is useless, because it would have to be recomputed for every salt. And each hash must be attacked separately.*

*The salt is not a secret. It is stored right next to the hash, inside the same text. Its job is not to be hidden. Its job is to make every hash unique. The argon2 library creates a good random salt for you, and stores it inside the string. You do nothing.*

**ALSO ON THE SLIDE** (terminal or output; it appears after the clicks, so do not read it before the room has had a chance to guess):

```text
nino@example.com  $argon2id$v=19$m=65536,t=3,p=4$Wm0x...$Qk8...
tamar@example.com $argon2id$v=19$m=65536,t=3,p=4$b1pR...$3Ls...
                                                  ^^^^
                           both chose "correct-horse-battery"
```

## SLIDE 8 · Anatomy of an argon2 hash

*Anatomy of an argon2 hash.*

*Dollar argon2id: the variant. OWASP recommends it first. V equals nineteen: the algorithm version. M equals sixty-five thousand five hundred thirty-six: memory cost, sixty-four mebibytes per hash. T equals three, P equals four: passes, and parallelism. Then the random salt, then the hash.*

**CLICK** *The settings travel inside the string, so verify needs no extra arguments. Alternatives: Node's built-in crypto scrypt, with no install. Or bcryptjs if argon2 will not install. Same idea, same function names: hash and compare.*

**DEEP DIVE · IF TIME** *Let us read the three settings.*

*M is the memory cost. Sixty-five thousand five hundred thirty-six kibibytes is sixty-four megabytes. Each hash needs that much memory while it runs. That makes it expensive for attackers, who want to run thousands in parallel on a graphics card, which has limited memory per core.*

*T is the time cost: how many passes over the memory. Three passes.*

*P is the degree of parallelism: how many threads it can use. Four.*

*Because all three are stored inside the string, you can raise them in the future, as computers get faster, and old hashes still verify. A good design: the hash describes itself.*

**ALSO ON THE SLIDE** (terminal or output; it appears after the clicks, so do not read it before the room has had a chance to guess):

```text
$argon2id$v=19$m=65536,t=3,p=4$<salt>$<hash>
```

## SLIDE 9 · Hash and verify

**THE CODE ON THE SLIDE** (exactly what the slide shows; read it from here, then explain it):

```ts
import argon2 from "argon2";

// at registration: store this, never the password
const passwordHash = await argon2.hash(password);

// at login: the stored hash first, what was typed second
const ok = await argon2.verify(user.passwordHash, password);
```

*In code.*

*Argon2 dot hash of the password at registration. Store this, never the password.*

*Argon2 dot verify, the stored hash first, what was typed second, at login.*

**CLICK** *Three notes. Both are async: hashing is slow on purpose, so it must not block the event loop. That is session two. The order of arguments is hash, then password: swapped, it just returns false. And never compare hashes with triple equals yourself. Verify does it correctly.*

**DEEP DIVE · IF TIME** *Why not compare hashes with triple equals? Two reasons. First, you cannot: because of the random salt, hashing the same password again gives a different hash. You must use verify, which reads the salt and settings out of the stored hash, hashes the typed password the same way, and compares. Second, a normal string comparison stops at the first different character, and by measuring tiny time differences an attacker can learn how many characters were right. Verify compares in constant time, to avoid that leak.*

## SLIDE 10 · A login error says as little as possible

*A login error says as little as possible.*

*Two login attempts. An unknown email. And a wrong password. Both get a four oh one, and the same message: wrong email or password.*

**CLICK** *No such user for one, and wrong password for the other, would tell an attacker which emails have accounts. Same status. Same message. Every time.*

**DEEP DIVE · CORE** *This is called user enumeration. If your login says "no account with this email" for an unknown email, and "wrong password" for a known one, an attacker can test thousands of emails and learn which ones have accounts on your site. That list is valuable: for targeted attacks, for phishing, for privacy violations. Imagine a sensitive website, and the email of someone you know.*

*The fix is simple: one message, and one status, for both failures. Wrong email or password. A legitimate user who mistypes still understands. An attacker learns nothing.*

*There is a subtler version of this leak: timing. If the code returns instantly when the user does not exist, but spends a tenth of a second hashing when the user exists, an attacker can measure the difference. Advanced systems hash a dummy password in the unknown-user case, to equalize the time. We mention it, but we do not build it today.*

**ALSO ON THE SLIDE** (terminal or output; it appears after the clicks, so do not read it before the room has had a chance to guess):

```text
login  nobody@example.com  / x1x1x1x1x1
401  { "error": "wrong email or password" }

login  nino@example.com    / wrong-one-12
401  { "error": "wrong email or password" }
```

## SLIDE 11 · What a JWT is

*What a JWT is. A real token, built live from three parts.*

**CLICK** *First part: the header. It says which algorithm signed it. HS256.*

**CLICK** *Second part: the payload. The claims. The user, sub. When it was issued, iat. When it dies, exp. Anyone can read this.*

**CLICK** *Third part: the signature. Made with a secret. Only the server can produce it. So only the server can check it.*

*Three parts separated by dots. Header, payload, signature.*

**DEEP DIVE · CORE** *JWT stands for JSON web token. It is a text that a server gives to a client after login. The client shows it with every later request. The server reads it, checks it, and knows who is asking, without looking anything up in a database.*

*It has three parts separated by dots.*

*The header is a small JSON object saying how the token is signed, for example the algorithm HS256. It is encoded as text with an encoding called base64url, which turns bytes into letters and digits that are safe in an address or a header.*

*The payload is another JSON object with the claims, the facts the token states. Sub is the subject: who the token is about, here the user id. Iat is issued at, the time of creation, in seconds. Exp is the expiry time. These are standard names. You could add your own claims, but the rule is: nothing secret, because anyone can read it.*

*The signature is made by taking the header and the payload, and running a function called HMAC with SHA-256, using a secret key that only the server knows. The result is a block of bytes, encoded in the same way. The signature proves that this exact header and payload were produced by someone who knows the secret.*

*So the server can issue tokens without storing them. To verify, it recomputes the signature, and compares. No database lookup needed. That is the appeal of JWT.*

## SLIDE 12 · Signed is not encrypted

*Signed is not encrypted.*

*Look at this command. It takes the middle part of the token, and decodes it.*

*And look at the output. The user id, in plain text. No secret needed.*

**CLICK** *The payload is only encoded. Never put a password, a hash, or anything private in a token. The signature proves nobody changed it. It does not prove nobody can read it.*

**DEEP DIVE · CORE** *This is the most common misunderstanding about JWT, so let me be very clear.*

*Encoding is not encryption. Base64url is only a way to write bytes as text. Anyone can decode it, with no key, in one line. Encryption hides content from anyone who does not have the key. A normal signed JWT does not hide anything.*

*The signature does a different job: integrity. It proves the token was not modified. If someone changes a single character of the payload, the signature no longer matches, and the server rejects the token.*

*So the rule for payloads: put in only what you are happy for the user, and anyone who steals the token, to read. A user id is fine. An email is questionable. A password, a hash, a card number: never.*

*Now read the token.*

**EXPLAIN THE CODE**

**NOT ON THE SLIDE.** Type it live, or just say it.

```
node -e "console.log(Buffer.from(process.argv[1].split('.')[1], 'base64url').toString())" PASTE_THE_TOKEN_HERE
```

*Process dot argv at one is the token I pasted at the end of the command. Split on a dot cuts it into three parts. Index one is the middle part, the payload. Buffer dot from with the encoding base64url decodes it into bytes. To string turns the bytes into text. I print it.*

*Notice that no secret appears anywhere. Decoding needs no key.*

**ALSO ON THE SLIDE** (terminal or output; it appears after the clicks, so do not read it before the room has had a chance to guess):

```text
$ node -e "console.log(Buffer.from(process.argv[1].split('.')[1],
    'base64url').toString())" <the-token>

{"iat":1765396800,"exp":1765400400,"sub":"1"}
```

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

**DEEP DIVE · CORE** *Let me explain each.*

*The secret. HS256 uses one shared secret both to sign and to verify. If it is short or guessable, like secret or password, an attacker can guess it, and then forge any token. So it must be long and random, thirty-two random bytes, which we generate in a minute. And it lives in the environment.*

*Pinning the algorithm. The header of a token says which algorithm was used. Early in the history of JWT, some libraries trusted that header. An attacker could change it to the algorithm none, which means: no signature at all. A naive server would then accept an unsigned token. We prevent this by telling the library which algorithm to accept: only HS256. Whatever the token says, the library refuses anything else.*

*Expiry. A token stays valid until its expiry. If a token is stolen, the thief can use it until then. Short expiry limits the damage. One hour is reasonable here.*

*And if the secret leaks, you change it. All old tokens immediately stop verifying. Users log in again. It is painful, but it is the fix.*

## SLIDE 15 · What a JWT cannot do

*What a JWT cannot do.*

*The server stores nothing. It only checks the signature. So it cannot cancel a token before it expires. A stolen token works until its expiry. That is why the expiry is short.*

**CLICK** *The usual answer in real systems: a short-lived access token plus a longer-lived refresh token. That is beyond this series. Know it exists, so you never think the problem is solved.*

**CLICK** *Logout with plain JWTs is a client-side act: forget the token. There is nothing for the server to delete.*

**DEEP DIVE · IF TIME** *The refresh token idea. At login, the server gives two tokens. An access token that lives fifteen minutes, and a refresh token that lives days, and that the server does store, so it can be revoked. The client uses the access token for normal requests. When it expires, the client sends the refresh token to get a new access token. If a refresh token is stolen or the user logs out, the server deletes it, and no new access tokens can be made. The damage window is fifteen minutes.*

*This adds complexity, so many projects begin with simple tokens. We use one simple token today, and I want you to know the limits.*

## SLIDE 16 · Where the client keeps it

*Where does the client keep it?*

*Option one: local storage, plus an authorization header. Simple, works for any client. But any script on the page can read it. An XSS bug leaks it.*

*Option two: an httpOnly cookie. Scripts cannot read it. But the server must now defend against cross-site request forgery.*

**CLICK** *This course sends the token in a header: Authorization, Bearer, token. Neither choice is free. State the trade-off and move on. The header also makes the browser preflight every request. Session six's CORS setup already allows it.*

**DEEP DIVE · IF TIME** *Two attacks, in plain words.*

*XSS, cross-site scripting: an attacker manages to run their own JavaScript inside your page, for example through an unescaped comment. That script can read local storage, and steal the token. An httpOnly cookie cannot be read by JavaScript at all, so it is safer against XSS.*

*CSRF, cross-site request forgery: a malicious site makes your browser send a request to your site, and the browser automatically adds your cookies. If your login is in a cookie, the request is authenticated, without you knowing. A token in a header is not added automatically, so it is safe against CSRF.*

*So each choice protects against one attack and exposes to the other. Real systems add more defences. For us: header, with the word Bearer, and be aware.*

## SLIDE 17 · Four codes, used precisely

*Four codes, used precisely.*

*Four hundred: the request itself is malformed. The Zod check from session six.*

*Four oh one: I do not know who you are. No token, a bad token, an expired one.*

*Four oh three: I know who you are, and no.*

*Four oh four: for someone else's record, often better than four oh three. It does not even confirm it exists.*

**CLICK** *Four oh one is not not allowed. It means unauthenticated. I know you, and no, is four oh three.*

## SLIDE 18 · Logged in is not enough

**THE CODE ON THE SLIDE** (exactly what the slide shows; read it from here, then explain it):

```sql
SELECT * FROM books
WHERE id = $1
```

```sql
SELECT * FROM books
WHERE id = $1 AND user_id = $2
```

*Ownership. Logged in is not enough.*

*On the left: select from books where id equals dollar one. Any logged-in user can read any book by guessing ids.*

**CLICK** *On the right: where id equals dollar one and user id equals dollar two. Someone else's book looks exactly like a book that does not exist.*

**CLICK** *The most serious mistake in the series. Every select, update and delete on user data carries the user, enforced in the SQL, not remembered in the route.*

**DEEP DIVE · CORE** *This bug has a name: broken access control. It is number one in the list of most serious web security problems, published by OWASP. It has leaked health records, bank data, and private photos, from companies with large security teams.*

*It happens because it is invisible. The login works. The page works. Everything works, for the legitimate user. The hole only appears when a different user changes the id in the address. The program asks: is the user logged in? Yes. And it does not ask: does this record belong to this user?*

*The fix is to make ownership part of the query itself. Where id equals one and user id equals the current user. Then, for another user, the query simply finds nothing. We answer four oh four, so we do not even confirm that the record exists.*

*Notice we put this in the SQL, in the store, and not in a separate if in the route. If it is in the query, it is impossible to forget in a new route, because the store requires the user id as a parameter. The compiler forces every caller to pass it.*

## SLIDE 19 · A stricter limiter on login

**THE CODE ON THE SLIDE** (exactly what the slide shows; read it from here, then explain it):

```ts
const loginLimiter = rateLimit({
  windowMs: 15 * 60_000,   // fifteen minutes
  limit: 10,               // ten attempts
  standardHeaders: "draft-7",
  legacyHeaders: false,
});

app.post("/auth/login", loginLimiter, async (req, res) => {
  const parsed = Credentials.safeParse(req.body);
  if (!parsed.success) throw new AppError(400, "invalid input");

  const user = await users.findByEmail(parsed.data.email);
  const ok = user !== undefined
    && (await argon2.verify(user.passwordHash, parsed.data.password));
  if (!user || !ok) throw new AppError(401, "wrong email or password");
  res.json({ token: signToken(user.id, secret) });
});
```

*One more concept. A stricter limiter on login.*

*Session six's rate limiter, but low, and on this route only. Fifteen minutes, ten attempts.*

**CLICK** *It slows password guessing to a crawl. The whole-API limiter still applies as well.*

**DEEP DIVE · IF TIME** *Why a separate limiter? The general limit, a hundred per minute, is too generous for login. An attacker guessing passwords could try a hundred guesses a minute for one account. A login limiter of ten attempts per fifteen minutes makes online guessing hopeless. A real user who forgets their password does not need more than a few tries.*

*One weakness we mentioned in session six: the counter is per address, in memory. Real systems also limit per account. That is on the where-to-go-next list.*

---

## SLIDE 20 · Nine steps, typed live

*Now we build it. Nine steps. We type everything.*

*One: a users table. Two: register. Three: look at what was stored. Four: login. Five: read the token. Six: require auth. Seven: a tampered token. Eight: ownership. Nine: a login rate limit.*

## SLIDE 21 · The users table

**THE CODE ON THE SLIDE** (exactly what the slide shows; read it from here, then explain it):

```sql
DROP TABLE IF EXISTS books;      -- children first
DROP TABLE IF EXISTS authors;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
  id            integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  email         text NOT NULL UNIQUE,
  password_hash text NOT NULL,
  created_at    timestamptz NOT NULL DEFAULT now()
);

-- books gains: user_id integer NOT NULL REFERENCES users (id),
```

**EXPLAIN THE CODE**

**FULL VERSION, for your notes only.** The slide shows just the essential part, which is the block above.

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

*The drops. Three tables now. The order matters: books depends on authors and now on users, so books goes first. Then authors, then users.*

*The new users table. Id, as before: generated by the database, primary key. Email: text, not null, and unique. Unique is crucial: no two users can have the same email. The database enforces it, even if two registrations arrive at the same moment. Password hash: text, not null. It stores the argon2 hash, never the password. The column name says what it holds. Created at, with a default of now.*

*Authors is unchanged. And in the books table, add one line.*

**CLICK** *In development the data is fake, so we drop and recreate. Real data would need a migration.*

## SLIDE 22 · The Store changes shape

**EXPLAIN THE CODE**

**The code to explain:**

```ts
// What the routes need from storage: every method takes the user.
export interface Store {
  list(userId: number): Promise<Book[]>;
  get(userId: number, id: number): Promise<Book | undefined>;
  create(userId: number, input: NewBook): Promise<Book>;
}
```

*The Book and the new book types are as before.*

*The Store interface changes. Every method now takes the user id as its first parameter. List of user id returns that user's books. Get of user id and book id returns that user's book, or undefined. Create of user id and input creates a book for that user.*

*Why is this powerful? Because the compiler now forces every caller to say whose data it wants. A route cannot call list without a user. You cannot forget.*

**CLICK** *The compiler now lists every route that must change. That is the interface doing its job.*

## SLIDE 23 · Credentials and the user store

**THE CODE ON THE SLIDE** (exactly what the slide shows; read it from here, then explain it):

```ts
// schema.ts
export const Credentials = z.object({
  email: z.email("enter a valid email"),
  password: z.string().min(10, "use at least 10 characters"),
});

// users.ts: a second store, for people
export interface UserStore {
  findByEmail(email: string): Promise<User | undefined>;
  create(email: string, passwordHash: string):
    Promise<{ id: number; email: string } | undefined>;
}
```

**EXPLAIN THE CODE**

**This part of the code, now:**

```ts
// schema.ts
export const Credentials = z.object({
  email: z.email("enter a valid email"),
  password: z.string().min(10, "use at least 10 characters"),
});

// users.ts: a second store, for people
export interface UserStore {
  findByEmail(email: string): Promise<User | undefined>;
  create(email: string, passwordHash: string):
    Promise<{ id: number; email: string } | undefined>;
}
```

*A new Zod schema for registration and login. Credentials is an object with two fields.*

*Email: z dot email is the built-in email check, with a custom message. We never write our own email regex.*

*Password: a string, at least ten characters. A long minimum matters more than complicated rules. Notice I do not set a maximum here. Very long passwords are fine, since we hash them.*

**EXPLAIN THE CODE**

**NOT ON THE SLIDE.** Type it live, or just say it.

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

*This is a second store, for people. The same idea as the book store: an interface, and a function that builds a PostgreSQL version.*

*User is what the rest of the code sees: id, email, password hash, with a camelCase name.*

*User store is the contract with two methods. Find by email returns a user or undefined. Create takes an email and a hash and returns the new id and email, or undefined if the email was already taken. The comment above says so.*

*Create pg user store takes the pool.*

*Find by email. A parameterized select: dollar one is the email. The database column is named with an underscore, password hash, but my interface uses camel case, so I convert. The first row, or undefined. And the line with and: if row is undefined, the expression is undefined. Otherwise it returns the object. This is a short way to say: if there is a row, build the user.*

*Create. Insert, with returning id and email: I get back the new id and email, but never the hash. In a try block. If the database refuses because the email is already there, it throws an error with the code twenty-three five zero five, which means unique violation. I check the error: is it an Error, does it have a code, and is the code that one. If so, I return undefined, meaning taken. Any other error, I throw again.*

**CLICK** *Create returns undefined when the email is taken.*

## SLIDE 24 · A duplicate email, caught by the database

**THE CODE ON THE SLIDE** (exactly what the slide shows; read it from here, then explain it):

```ts
async create(email, passwordHash) {
  try {
    const { rows } = await pool.query(
      "INSERT INTO users (email, password_hash) VALUES ($1, $2) RETURNING id, email",
      [email, passwordHash]);
    return rows[0];
  } catch (err) {
    if (err instanceof Error && "code" in err && err.code === "23505")
      return undefined;     // unique_violation
    throw err;
  }
}
```

*Look at the catch.*

*If the error code is twenty-three five zero five, a unique violation, I return undefined.*

**CLICK** *The unique constraint does the work. PostgreSQL error twenty-three five zero five becomes undefined, and the route turns that into a four oh nine. Two requests at once cannot both win. This is what the database is for.*

**DEEP DIVE · CORE** *Why not first check whether the email exists, and then insert? Because of a race. Two registrations with the same email arrive at the same moment. Both check, both see no existing email, both insert. Now there are two accounts. The unique constraint closes the race, because the database lets only one insert succeed, and refuses the other. So we do not check first. We try to insert, and handle the refusal. This pattern is called: ask forgiveness, not permission.*

## SLIDE 25 · The register route

**EXPLAIN THE CODE**

**The code to explain:**

```ts
app.post("/auth/register", async (req, res) => {
  const parsed = Credentials.safeParse(req.body);
  if (!parsed.success) throw new AppError(400, "invalid input", z.flattenError(parsed.error).fieldErrors);

  const user = await users.create(parsed.data.email, await argon2.hash(parsed.data.password));
  if (!user) throw new AppError(409, "that email is already registered");
  res.status(201).json({ id: user.id, email: user.email }); // never the hash
});
```

*Line one. The route: post, slash auth, slash register.*

*Safe parse checks the body with the Credentials schema. If invalid, I throw a four hundred with the field messages, as in session six.*

*Then the main line. Argon2 dot hash of the password: this takes about a tenth of a second, and returns the hash text. I await it. And I pass the email and the hash to users dot create. Notice that I pass the hash, never the password.*

*If create returned undefined, the email was taken: throw a four oh nine conflict.*

*Otherwise, answer two oh one, with a response that I build by hand: only the id and the email. Not the whole user, and never the hash. The comment says it.*

*Say what the response object is: built by hand, never the row.*

**NOT ON THE SLIDE.** Type it live, or just say it.

```
POST /auth/register  { "email": "nino@example.com", "password": "a long enough password" }  -> 201 {"id":1,"email":"nino@example.com"}
POST /auth/register  (the same again)                                                       -> 409
POST /auth/register  { "email": "nope", "password": "short" }                               -> 400, one message per field
```

**CLICK** *The response object is built by hand, never the database row. Valid: two oh one. Same email again: four oh nine. Bad input: four hundred, one message per field.*

---

## SLIDE 26 · Look at what was stored

**CLICK** *Same password, different hashes. That is the salt. One hash takes about a tenth of a second, and that cost is the feature.*

---

**ALSO ON THE SLIDE** (terminal or output; it appears after the clicks, so do not read it before the room has had a chance to guess):

```text
psql=# SELECT email, password_hash FROM users;
 nino@example.com  | $argon2id$v=19$m=65536,t=3,p=4$...
 tamar@example.com | $argon2id$v=19$m=65536,t=3,p=4$...
```

## SLIDE 27 · Login and signing

**THE CODE ON THE SLIDE** (exactly what the slide shows; read it from here, then explain it):

```ts
// auth.ts
export function signToken(userId: number, secret: string): string {
  return jwt.sign({}, secret,
    { subject: String(userId), expiresIn: "1h", algorithm: "HS256" });
}

// the route
const user = await users.findByEmail(parsed.data.email);
const ok = user !== undefined
  && (await argon2.verify(user.passwordHash, parsed.data.password));
if (!user || !ok) throw new AppError(401, "wrong email or password");
res.json({ token: signToken(user.id, secret) });
```

**EXPLAIN THE CODE**

**NOT ON THE SLIDE.** Type it live, or just say it.

```ts
import jwt from "jsonwebtoken";

export function signToken(userId: number, secret: string): string {
  return jwt.sign({}, secret, { subject: String(userId), expiresIn: "1h", algorithm: "HS256" });
}
```

*I import the jsonwebtoken library as jwt.*

*Sign token takes the user's id and the secret, and returns the token as a string.*

*Jwt dot sign creates the token. Its first argument is the payload: I pass an empty object, because I do not want any custom claims. Its second is the secret. The third is the options. Subject is the standard sub claim, the user's id. It must be a string, so String of user id. Expires in one hour: the library calculates the exp claim from now. And the algorithm: HS256.*

*The library adds the iat claim, issued at, automatically. It builds the header, encodes the payload, computes the signature, and joins the three parts with dots.*

**EXPLAIN THE CODE**

**NOT ON THE SLIDE.** Type it live, or just say it.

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

*As in register, I validate the body first.*

*Then I look the user up by email. User is the user, or undefined.*

*Then the check. Ok is true only if two things are true: the user exists, and the password verifies. The double ampersand means: and, and it stops at the first false. If user is undefined, it never calls verify. If the user exists, I await argon2 dot verify, with the stored hash first and the typed password second. It returns true or false.*

*Then: if there is no user, or the password was wrong, I throw the same four oh one with the same message, wrong email or password. One message for both. That is the generic error we discussed.*

*If everything is right, I answer with a JSON object that has one property: the token, created by sign token with the user's id and the secret.*

**CLICK** *Subject is the user id. Expiry, one hour. Algorithm, named. The same four oh one and message for an unknown email and for a wrong password.*

## SLIDE 28 · JWT_SECRET: a real one, or no start

**THE CODE ON THE SLIDE** (exactly what the slide shows; read it from here, then explain it):

```ts
import { createPgUserStore } from "./users";

const secret = process.env.JWT_SECRET;   // string | undefined
if (!secret) {
  console.error("JWT_SECRET is not set. Add it to .env (see .env.example).");
  process.exit(1);
}
```

*We need a real secret. Let me generate one.*

**EXPLAIN THE CODE**

**This part of the code, now:**

```
$ node -e "console.log('JWT_SECRET=' +
    require('crypto').randomBytes(32).toString('hex'))"
JWT_SECRET=03d14272601210db1d8ecdd9448ffc61b14c95a6a598067d42118612f53bf373
```

*Node dash e runs the text as JavaScript. Require crypto loads Node's cryptography module. Random bytes of thirty-two gives thirty-two bytes from the operating system's secure random source. To string with hex writes them as sixty-four hexadecimal characters. And I print them with the name JWT secret and an equals sign in front, so it is ready to paste into the dot env file.*

*Thirty-two random bytes is two hundred fifty-six bits of randomness. Impossible to guess.*

**CLICK** *Sixty-four hex characters. Goes in dot env, never in Git.*

**EXPLAIN THE CODE**

**This part of the code, now:**

```ts
import { createPgUserStore } from "./users";

const secret = process.env.JWT_SECRET;   // string | undefined
if (!secret) {
  console.error("JWT_SECRET is not set. Add it to .env (see .env.example).");
  process.exit(1);
}
```

*Read the secret from the environment. Its type is string or undefined. If it is missing, I print a clear message on the error channel and exit with code one. Remember exit codes from session one. The server refuses to start without the secret.*

*After that if, TypeScript knows that secret is a string, because the other case ended the program. So I can pass it to create app.*

**CLICK** *Process dot env dot JWT secret is string or undefined. The compiler asks what happens when it is missing. The answer is: stop at startup with a clear message. Never sign tokens with undefined.*

**ALSO ON THE SLIDE** (terminal or output; it appears after the clicks, so do not read it before the room has had a chance to guess):

```text
$ node -e "console.log('JWT_SECRET=' +
    require('crypto').randomBytes(32).toString('hex'))"
JWT_SECRET=03d14272601210db1d8ecdd9448ffc61b14c95a6a598067d42118612f53bf373
```

## SLIDE 29 · requireAuth

**EXPLAIN THE CODE**

**FULL VERSION, for your notes only.** The slide shows just the essential part, which is the block above.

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

*Imports. The Express types, the jwt library, and our app error class.*

*The declare global block I explain in a moment. Skip it for now.*

*Sign token is as before.*

*Require auth is a function that takes the secret, and returns a middleware function. This pattern is called a factory, or a closure: the inner function remembers the secret, which was given to the outer one. So I call require auth of secret once, and get a middleware that already knows the secret.*

*Inside the middleware. Req dot headers dot authorization is the value of the Authorization header, or undefined. The question mark and dot start with checks that the header exists, and that it begins with the word Bearer and a space. Bearer is the standard name of this scheme: the one who bears the token is authorized. If not, throw a four oh one: login required.*

*Then a try block. Header dot slice cuts off the first seven characters, the word Bearer and a space, leaving only the token. Jwt dot verify checks the token with the secret, and the option algorithms with the single value HS256. It checks the signature, and the expiry. If anything is wrong, it throws.*

*If it passes, it returns the payload: either a string or an object. So I check: if the payload is a string, or its sub is not a string, throw an error, which falls into the catch. Only then is the payload what I expect.*

*Now req dot user equals an object with the id. Number of payload dot sub converts the text id back to a number. This is how I pass the identity of the user to the routes: I attach it to the request object. Then next, which passes control to the route.*

*The catch: any problem, a bad signature, an expired token, a wrong shape, becomes one four oh one: invalid or expired token. I do not tell the client which problem.*

**CLICK** *A factory: it takes the secret and returns the middleware. Anything wrong is a four oh one. Next only when the token is verified.*

## SLIDE 30 · Two TypeScript points, said aloud

**THE CODE ON THE SLIDE** (exactly what the slide shows; read it from here, then explain it):

```ts
declare global {
  namespace Express {
    interface Request {
      user?: { id: number };
    }
  }
}
```

**CLICK** *One: jwt dot verify returns string or JwtPayload. The token is untrusted until it is verified, and its shape is checked. A string payload is a four oh one. Never as object with id.*

**CLICK** *Two: req dot user needs a declaration. This declare global block adds user to Express's Request.*

*It is only a type. It is erased before the code runs. So it passes erasable syntax only. Next to require auth, it adds user to Express's Request.*

**DEEP DIVE · CORE** *Why do we need the declaration?*

*Express defines the Request type. It has no property called user. If I write req dot user equals something, TypeScript says: property user does not exist. I need to tell TypeScript that Request has an optional property user.*

*Declare global with namespace Express and interface Request is a way to add to an existing type from the outside. TypeScript merges my interface with Express's one. Now Request has an optional user, with an id.*

*The question mark means it is optional: it exists only after the middleware ran. That is why, in the routes, we write req dot user with an exclamation mark: we know the authentication middleware ran first, so it is there.*

*All of this exists only for the compiler. It is erased when the code runs, so it is allowed under erasable syntax only.*

## SLIDE 31 · On the routes

**EXPLAIN THE CODE**

**The code to explain:**

```ts
const authenticated = requireAuth(secret);

app.get("/books", authenticated, async (req, res) => {
  const books = await store.list(req.user!.id);
  res.json(books);
});
```

*I call require auth once with the secret, and keep the middleware in a constant called authenticated.*

*In the route, I put authenticated between the path and the handler. Express runs the middleware first. If the token is not valid, it throws, and the handler never runs. If valid, the handler runs, and req dot user is set.*

*In the handler I pass req dot user dot id to the store, so the user gets only their own books. The exclamation mark is the non-null assertion: TypeScript thinks user may be undefined, but I know the middleware set it.*

*Do the same for the `GET /books/:id` and `POST /books` routes, passing `req.user!.id` to the store.*

**NOT ON THE SLIDE.** Type it live, or just say it.

```
GET /books  (no Authorization header)                      -> 401 {"error":"login required"}
GET /books  (Authorization: Bearer <token>)                -> 200
```

**CLICK** *No header: four oh one, login required. With the token: two hundred, and the user's own books.*

---

## SLIDE 32 · Two forged tokens

*I take a real token. I decode the payload, change the user from one to two, encode it again, and glue it back with the old header and the old signature.*

**CLICK** *Both are rejected. Without the algorithm pin, the second one is a real, historic vulnerability.*

*Because we passed algorithms with only HS256, the library refuses any token that claims another algorithm.*

*And one more thing: jwt dot decode would accept both. It reads a token without checking it. It looks identical on screen and protects nothing. Always use verify.*

---

## SLIDE 33 · Ownership, live

*Now the most important demo.*

*First, I show the problem. I remove the user id condition from the get query.*

**CLICK** *Condition removed. B reads A's data.*

**CLICK** *Condition restored. B cannot even tell the book exists. B's own list is empty.*

**CLICK** *Say the pinned sentence again: authentication asks who you are, authorization asks what you may do, mixing them up is how data leaks.*

*Notice: B was fully logged in, with a perfectly valid token. Authentication worked perfectly. The leak was a missing authorization check, one missing condition in one query.*

---

**ALSO ON THE SLIDE** (terminal or output; it appears after the clicks, so do not read it before the room has had a chance to guess):

```text
GET /books/1   (as B)
200  { "id": 1, "title": "Dune", "slug": "dune", "author": "Frank Herbert" }
```

```text
GET /books/1   (as B)
404  { "error": "book not found" }
GET /books     (as B)
200  []
```

## SLIDE 34 · Hit the login limit

**EXPLAIN THE CODE**

**NOT ON THE SLIDE.** Type it live, or just say it.

```ts
const loginLimiter = rateLimit({ windowMs: 15 * 60_000, limit: 10, standardHeaders: "draft-7", legacyHeaders: false });

app.post("/auth/login", loginLimiter, async (req, res) => { /* as before */ });
```

*A second rate limiter, as in session six, with different numbers. The window is fifteen times sixty thousand milliseconds: fifteen minutes. The limit is ten.*

**CLICK** *In the checked run the twelfth wrong attempt was the first four twenty-nine. If you are short on time, say this step instead of showing it.*

*Both limiters apply, the whole-API one and this one. And the browser now preflights every request because of the authorization header, which is what session six prepared for.*

---

---

# SHOW THE REST AFTER THE CODING SESSION

*Stop here. Go to Part 2, the coding session. When the demonstrations are done, come back and show the slides below.*

**ALSO ON THE SLIDE** (terminal or output; it appears after the clicks, so do not read it before the room has had a chance to guess):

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

## SLIDE 35 · The usual mistakes

*Mistakes for later. Three to say aloud: returning the user row with the hash in it. A short or committed secret. And checking login but not ownership. That last one is the most serious.*

## SLIDE 36 · Homework (the checklist on screen)

*Your homework. About an hour. Six items.*

**CLICK** *A users table, and user id on your main resource.*

**CLICK** *Register and login. Zod, argon2, a generic error, and a JWT that expires.*

**CLICK** *Require auth on every route that returns or changes data.*

**CLICK** *Ownership enforced in the SQL. A user sees only their own records.*

**CLICK** *A stricter rate limit on slash auth slash login.*

**CLICK** *JWT secret in dot env, and in dot env dot example. Never committed.*

**CLICK** *This is what done looks like. The password hash starts with dollar argon2id. No response contains a password or a hash. Four oh one without a token and with a tampered one. User B cannot read user A's record. Typecheck is clean.*

*Remember: your university courses come first. The homework is extra. If you are short on time, message me.*

## SLIDE 37 · Six myths, busted

**CLICK** six times.

*A JWT is encrypted: it is signed. Anyone can read the payload. SHA-256 is secure enough: it is fast, so guessing is fast. Logged in means allowed: every query must also check ownership. Different errors help users: they help attackers. Logout deletes the token: the server stores nothing, the client forgets it. A hidden id is a secret: ids get guessed, ownership is the protection.*

## SLIDE 38 · Checkpoint

*You made it. Session eight is done.*

*Push your auth and ownership. Post in the homework channel as S8.*

*Next session: testing with Vitest. We turn today's hand checks into tests that run in a second. Thank you.*

---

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

