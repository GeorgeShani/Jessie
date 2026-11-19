# Session 8 coding session: Authentication and JWT

**Part 2 of session 8. You do this after the presentation ([session-08-presentation.md](session-08-presentation.md)).**

**Pinned sentence:** *Signed is not encrypted. The signature proves who wrote it, not that it is secret.*

---

## What this part is

The presentation already explained the code on the slides (the users table, register and login, signing, `JWT_SECRET`, `requireAuth`, ownership, the login limit). **You do not retype that.** This part is different: **live demonstrations** that let students *see* what a password hash really looks like, what is inside a token, what happens when someone tampers with it, and how a guard decides.

**The rule of this part: never type in silence.** Code is typed in small **chunks**. Before each chunk, say what you are about to write and why. While you type, name every piece out loud. The italic text under each chunk is what to say **while your fingers are typing**.

| You see | It means |
|---|---|
| **GOAL** | The one thing this demo proves. Say it before you type. |
| **TYPE chunk N** | Code to type, one small piece at a time. Type it, do not paste it. |
| **SAY WHILE TYPING** | Italic words for that chunk. Say them as the code appears. |
| **RUN** | The command to run. |
| **YOU SEE** | What should appear. Hashes, tokens, and times differ every run. |
| **EXPLAIN THE RESULT** | What to say after the output appears. |
| **ASK THE ROOM** | A question that makes students predict before you run. |
| **IF A STUDENT ASKS** | A ready answer. |

**Time.** Each demo takes 6 to 10 minutes. Do all four.

## Before the coding session

- [ ] VS Code open on a new empty folder called `session-08-demos`: `npm init -y`, `npm pkg set type=module`, `npm install express jsonwebtoken argon2`, `npm install -D typescript tsx @types/express @types/node @types/jsonwebtoken`. Copy `tsconfig.json` from session 5.
- [ ] The finished copies are in `docs/lecture-scripts/labs/session-08` if you get lost.

## The demos

| # | Demo | Proves | Core |
|---|---|---|---|
| 1 | What a hash looks like | Same password, different hash. Slow on purpose. Verify without reversing | yes |
| 2 | Take a token apart | A JWT is three readable pieces. Tampering breaks the signature | yes |
| 3 | The guard | `requireAuth` answers 401 for six different kinds of bad request | yes |
| 4 | The thief and the secret | Anyone can read a payload. Only the secret can sign | yes |

---

## Demo 1 · What a hash looks like

**GOAL:** *Show that a stored password is not the password, that the same password gives different hashes, and that verifying works without ever recovering the password.*

**VS CODE** Create `hash-lab.ts`.

**THE FINISHED FILE `hash-lab.ts`.** This is where we are going. Keep it open in your notes. Do not read it aloud: the chunks below build it in order.

```ts
import argon2 from "argon2";

const password = "correct horse battery staple";

let t = performance.now();
const hash1 = await argon2.hash(password);
console.log(`hashing took ${(performance.now() - t).toFixed(0)} ms`);
const hash2 = await argon2.hash(password);

console.log("hash 1:", hash1);
console.log("hash 2:", hash2);
console.log("same password, same hash?", hash1 === hash2);
console.log("verify right password :", await argon2.verify(hash1, password));
console.log("verify wrong password :", await argon2.verify(hash1, "hunter2"));
console.log("verify against hash 2 :", await argon2.verify(hash2, password));
```

**TYPE chunk 1**

```ts
import argon2 from "argon2";

const password = "correct horse battery staple";
```

**SAY WHILE TYPING**

*Argon2 is a library for hashing passwords. A hash is a one-way scramble: easy to compute from the password, practically impossible to reverse. We store the hash, never the password itself. I take an example password, a famous one: four ordinary words.*

**TYPE chunk 2**

```ts
let t = performance.now();
const hash1 = await argon2.hash(password);
console.log(`hashing took ${(performance.now() - t).toFixed(0)} ms`);
const hash2 = await argon2.hash(password);
```

**SAY WHILE TYPING**

*I hash the password, and measure how long it takes. Argon2 dot hash is asynchronous, so I await it. This is deliberately slow: remember the thread pool from session two. And then I hash the very same password a second time. Same input twice.*

**TYPE chunk 3**

```ts
console.log("hash 1:", hash1);
console.log("hash 2:", hash2);
console.log("same password, same hash?", hash1 === hash2);
```

**SAY WHILE TYPING**

*I print both hashes, and compare them with three equals signs. Before I run it: what do you think? The same input twice. Same output?*

**ASK THE ROOM** *The same password, hashed twice. Same hash, or different?* Wait.

**TYPE chunk 4**

```ts
console.log("verify right password :", await argon2.verify(hash1, password));
console.log("verify wrong password :", await argon2.verify(hash1, "hunter2"));
console.log("verify against hash 2 :", await argon2.verify(hash2, password));
```

**SAY WHILE TYPING**

*Then verification. Argon2 dot verify takes a stored hash and a password to test, and answers true or false. I test the right password against hash one. A wrong password against hash one. And the right password against hash two. Notice: I never decode a hash. I never get the password back. I only ask: is this password the one that made this hash?*

**RUN**

```
npx tsx hash-lab.ts
```

**YOU SEE** (the hashes will differ every time)

```
hashing took 79 ms
hash 1: $argon2id$v=19$m=65536,t=3,p=4$APJ+QPE3vxkZPVI07Iqj7Q$0ou+7QdTX8xoywt+x0zg/WNusW3YEoV0MPkw2WvdLKY
hash 2: $argon2id$v=19$m=65536,t=3,p=4$vz+9E0IHZ28lpG8xhzM9Ew$gsYAVfFgR0qcb0vySQUpAZg10H6WDkakemGkxAkIpBc
same password, same hash? false
verify right password : true
verify wrong password : false
verify against hash 2 : true
```

**EXPLAIN THE RESULT**

*The hashes are different, though the password is the same. Why? Look inside: a hash is built from parts, separated by dollar signs. The first part is the algorithm: argon two i d. Then the version. Then the settings: memory, time, and parallelism. And then a random salt, which is different each time. Then the hash itself.*

*The salt is the reason the hashes differ. A random value is mixed into each hash. So two users with the same password get different hashes, and an attacker cannot use one pre-computed table for everybody.*

*And everything verify needs is inside that string: the algorithm, the settings, and the salt. So I can store just one text per user.*

*The time: about eighty milliseconds on this computer. That is on purpose. For one login, nobody notices. For an attacker trying a billion guesses, it is a wall. This is why a fast hash like SHA is wrong for passwords, and a slow one, like argon two, is right.*

**IF A STUDENT ASKS** *"Can I decrypt the hash to get the password back?"*

*No. A hash is not encryption. There is no key and no way back. The only way to find the password is to guess, hash the guess, and compare. That is why it must be slow, and why long passwords are strong.*

---

## Demo 2 · Take a token apart

**GOAL:** *Open a JWT, show that anyone can read it, and show exactly what breaks when it is edited.*

**VS CODE** Create `jwt-lab.ts`.

**THE FINISHED FILE `jwt-lab.ts`.** This is where we are going. Keep it open in your notes. Do not read it aloud: the chunks below build it in order.

```ts
import jwt from "jsonwebtoken";

const secret = "a-long-random-secret-for-the-demo-only";
const token = jwt.sign({ sub: "42", role: "user" }, secret, { expiresIn: "15m" });
console.log("token:", token, "\n");

const [header, payload, signature] = token.split(".");
const decode = (part: string) => JSON.parse(Buffer.from(part, "base64url").toString());
console.log("header   :", decode(header));
console.log("payload  :", decode(payload));
console.log("signature:", signature, "(bytes, not JSON)\n");

console.log("verify with the right secret:", jwt.verify(token, secret));

try { jwt.verify(token, "the-wrong-secret"); } catch (e) { console.log("wrong secret   ->", (e as Error).message); }

const forgedPayload = Buffer.from(JSON.stringify({ sub: "42", role: "admin" })).toString("base64url");
const forged = `${header}.${forgedPayload}.${signature}`;
try { jwt.verify(forged, secret); } catch (e) { console.log("edited payload ->", (e as Error).message); }

const noneHeader = Buffer.from(JSON.stringify({ alg: "none", typ: "JWT" })).toString("base64url");
const noneToken = `${noneHeader}.${forgedPayload}.`;
try { jwt.verify(noneToken, secret, { algorithms: ["HS256"] }); } catch (e) { console.log("alg none      ->", (e as Error).message); }

const old = jwt.sign({ sub: "42" }, secret, { expiresIn: -10 });
try { jwt.verify(old, secret); } catch (e) { console.log("expired       ->", (e as Error).message); }
```

**TYPE chunk 1**

```ts
import jwt from "jsonwebtoken";

const secret = "a-long-random-secret-for-the-demo-only";
const token = jwt.sign({ sub: "42", role: "user" }, secret, { expiresIn: "15m" });
console.log("token:", token, "\n");
```

**SAY WHILE TYPING**

*A secret first. In real life it comes from the environment, and it is long and random. Here it is only for the demo. Then jwt dot sign creates a token. The first argument is the payload: who is this? Sub, short for subject, is the user id, forty-two, and a role, user. The second argument is the secret. The third: options. Expires in fifteen minutes. I print the token.*

**TYPE chunk 2**

```ts
const [header, payload, signature] = token.split(".");
const decode = (part: string) => JSON.parse(Buffer.from(part, "base64url").toString());
console.log("header   :", decode(header));
console.log("payload  :", decode(payload));
console.log("signature:", signature, "(bytes, not JSON)\n");
```

**SAY WHILE TYPING**

*Now I open the token, with no library and no secret. A token is three parts, separated by dots, so I split on the dot, and name them: header, payload, and signature. Then a helper, decode: it takes a part, turns it from base sixty-four URL text into bytes, then into a string, and then parses it as JSON. Remember session three: JSON parse. I decode the header, and the payload, and print them. The signature is not JSON, just bytes, so I print it as it is.*

**TYPE chunk 3**

```ts
console.log("verify with the right secret:", jwt.verify(token, secret));
```

**SAY WHILE TYPING**

*Now the proper way: jwt dot verify, with the right secret. It checks the signature and the expiry, and returns the payload if all is well.*

**TYPE chunk 4**

```ts
try { jwt.verify(token, "the-wrong-secret"); } catch (e) { console.log("wrong secret   ->", (e as Error).message); }
```

**SAY WHILE TYPING**

*Attack one: verify with the wrong secret. Verify throws, so I catch it, and print its message.*

**TYPE chunk 5**

```ts
const forgedPayload = Buffer.from(JSON.stringify({ sub: "42", role: "admin" })).toString("base64url");
const forged = `${header}.${forgedPayload}.${signature}`;
try { jwt.verify(forged, secret); } catch (e) { console.log("edited payload ->", (e as Error).message); }
```

**SAY WHILE TYPING**

*Attack two: the interesting one. I am a user, and I want to be admin. I create my own payload, with role admin, and encode it as base sixty-four URL. I build a new token from the original header, my forged payload, and the original signature. Then I ask the server to verify it, with the real secret. Will it believe me?*

**ASK THE ROOM** *I changed the role from user to admin inside the token. Will the server accept it?* Wait.

**TYPE chunk 6**

```ts
const noneHeader = Buffer.from(JSON.stringify({ alg: "none", typ: "JWT" })).toString("base64url");
const noneToken = `${noneHeader}.${forgedPayload}.`;
try { jwt.verify(noneToken, secret, { algorithms: ["HS256"] }); } catch (e) { console.log("alg none      ->", (e as Error).message); }
```

**SAY WHILE TYPING**

*Attack three, a famous one. The header of a token says which algorithm signed it. An attacker writes: algorithm none, which means no signature at all, and sends the token with an empty signature. Some old libraries accepted this. I verify with an options object: algorithms, only HS two fifty-six allowed. The server decides which algorithm to accept, not the token.*

**TYPE chunk 7**

```ts
const old = jwt.sign({ sub: "42" }, secret, { expiresIn: -10 });
try { jwt.verify(old, secret); } catch (e) { console.log("expired       ->", (e as Error).message); }
```

**SAY WHILE TYPING**

*Attack four: not an attack, only time. I sign a token that expired ten seconds ago, with a negative expiry. This simulates a token that is too old. I verify it.*

**RUN**

```
npx tsx jwt-lab.ts
```

**YOU SEE** (the token and times will differ)

```
token: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiI0MiIsInJvbGUiOiJ1c2VyIiwiaWF0IjoxNzk1MDk5NjUyLCJleHAiOjE3OTUxMDA1NTJ9.YKHM-VDkSeL4nYwequIDhfKmQ7s5wZNr-siYbpEU8p8

header   : { alg: 'HS256', typ: 'JWT' }
payload  : { sub: '42', role: 'user', iat: 1795099652, exp: 1795100552 }
signature: YKHM-VDkSeL4nYwequIDhfKmQ7s5wZNr-siYbpEU8p8 (bytes, not JSON)

verify with the right secret: { sub: '42', role: 'user', iat: 1795099652, exp: 1795100552 }
wrong secret   -> invalid signature
edited payload -> invalid signature
alg none      -> jwt signature is required
expired       -> jwt expired
```

**EXPLAIN THE RESULT**

*The token: three parts. The header says algorithm H S two fifty-six. The payload shows my data, sub and role, and two I did not write: iat, issued at, and exp, expires at, both as times in seconds. I read all of that with no secret. Anyone can. That is the pinned sentence: signed is not encrypted. Never put a password, or anything secret, in a token.*

*The right secret: verify returns the payload. The wrong secret: invalid signature.*

*The edited payload, my attempt to become admin: invalid signature. The signature was calculated from the header and the original payload, with the secret. I changed the payload, so the signature no longer matches, and I cannot make a new one, because I do not have the secret. That is the whole security of a JWT.*

*The none algorithm: rejected, because we only allow H S two fifty-six. The expired token: rejected, jwt expired.*

*Four ways to attack, four rejections. And the one thing that would break everything: if the secret leaks, anyone can sign any token. That is why JWT secret must be real, long, and kept out of the repository.*

---

## Demo 3 · The guard

**GOAL:** *Show `requireAuth` deciding, for six different requests.*

**VS CODE** Create `guard.ts`.

**THE FINISHED FILE `guard.ts`.** This is where we are going. Keep it open in your notes. Do not read it aloud: the chunks below build it in order.

```ts
import express, { type NextFunction, type Request, type Response } from "express";
import jwt from "jsonwebtoken";

const secret = "demo-secret-demo-secret-demo-secret";
const app = express();

function requireAuth(req: Request, res: Response, next: NextFunction) {
  const header = req.get("authorization") ?? "";
  const [scheme, token] = header.split(" ");
  if (scheme !== "Bearer" || !token) return void res.status(401).json({ error: "missing token" });
  try {
    const claims = jwt.verify(token, secret, { algorithms: ["HS256"] }) as jwt.JwtPayload;
    (req as Request & { userId?: string }).userId = claims.sub;
    next();
  } catch {
    res.status(401).json({ error: "invalid or expired token" });
  }
}

app.get("/public", (_req, res) => res.json({ hello: "anyone" }));
app.get("/me", requireAuth, (req, res) => res.json({ userId: (req as Request & { userId?: string }).userId }));

const server = app.listen(0, async () => {
  const { port } = server.address() as { port: number };
  const call = async (label: string, headers: Record<string, string> = {}, path = "/me") => {
    const res = await fetch(`http://localhost:${port}${path}`, { headers });
    console.log(`${label.padEnd(18)} -> ${res.status} ${await res.text()}`);
  };
  const good = jwt.sign({ sub: "42" }, secret, { expiresIn: "15m" });
  const expired = jwt.sign({ sub: "42" }, secret, { expiresIn: -5 });
  await call("public route", {}, "/public");
  await call("no header");
  await call("good token", { Authorization: `Bearer ${good}` });
  await call("expired token", { Authorization: `Bearer ${expired}` });
  await call("garbage token", { Authorization: "Bearer abc.def.ghi" });
  await call("wrong scheme", { Authorization: `Token ${good}` });
  server.close();
});
```

**TYPE chunk 1**

```ts
import express, { type NextFunction, type Request, type Response } from "express";
import jwt from "jsonwebtoken";

const secret = "demo-secret-demo-secret-demo-secret";
const app = express();
```

**SAY WHILE TYPING**

*Express and jsonwebtoken, and a secret for the demo. Same imports as the last two sessions put together.*

**TYPE chunk 2**

```ts
function requireAuth(req: Request, res: Response, next: NextFunction) {
  const header = req.get("authorization") ?? "";
  const [scheme, token] = header.split(" ");
  if (scheme !== "Bearer" || !token) return void res.status(401).json({ error: "missing token" });
```

*This chunk leaves a bracket open on purpose. The next chunk closes it. While you type, say: "I will finish this block in a moment."*

**SAY WHILE TYPING**

*The guard is a middleware: the same shape we learned in session five, req, res, next. First step: read the Authorization header, with a default of an empty text. The convention is two words: Bearer, a space, and the token. I split on the space. If the first word is not Bearer, or there is no token, I answer four oh one, missing token, and stop. The word void before res only tells TypeScript that I do not care about the return value.*

**TYPE chunk 3**

```ts
  try {
    const claims = jwt.verify(token, secret, { algorithms: ["HS256"] }) as jwt.JwtPayload;
    (req as Request & { userId?: string }).userId = claims.sub;
    next();
  } catch {
    res.status(401).json({ error: "invalid or expired token" });
  }
}
```

**SAY WHILE TYPING**

*Second step: verify the token, with the secret and the allowed algorithm. If it is good, I get the claims. I save the user id on the request, so later handlers know who is calling, and call next: pass the request on. The odd typing on the request line only tells TypeScript that the request may have a user id. If verify throws, for any reason, bad signature, expired, garbage, I answer four oh one. One answer for all the reasons: I do not tell the client which part failed.*

**TYPE chunk 4**

```ts
app.get("/public", (_req, res) => res.json({ hello: "anyone" }));
app.get("/me", requireAuth, (req, res) => res.json({ userId: (req as Request & { userId?: string }).userId }));
```

**SAY WHILE TYPING**

*Two routes. A public one, with no guard. And slash me, with the guard placed before the handler: a route can take several functions, and they run in order. So the guard runs first, and the handler runs only if the guard called next.*

**TYPE chunk 5**

```ts
const server = app.listen(0, async () => {
  const { port } = server.address() as { port: number };
  const call = async (label: string, headers: Record<string, string> = {}, path = "/me") => {
    const res = await fetch(`http://localhost:${port}${path}`, { headers });
    console.log(`${label.padEnd(18)} -> ${res.status} ${await res.text()}`);
  };
```

*This chunk leaves a bracket open on purpose. The next chunk closes it. While you type, say: "I will finish this block in a moment."*

**SAY WHILE TYPING**

*The script calls itself. A helper, call, takes a label, headers, and a path with a default of slash me. It prints the label, the status, and the answer. Pad end makes the labels line up.*

**TYPE chunk 6**

```ts
  const good = jwt.sign({ sub: "42" }, secret, { expiresIn: "15m" });
  const expired = jwt.sign({ sub: "42" }, secret, { expiresIn: -5 });
  await call("public route", {}, "/public");
  await call("no header");
  await call("good token", { Authorization: `Bearer ${good}` });
  await call("expired token", { Authorization: `Bearer ${expired}` });
  await call("garbage token", { Authorization: "Bearer abc.def.ghi" });
  await call("wrong scheme", { Authorization: `Token ${good}` });
  server.close();
});
```

**SAY WHILE TYPING**

*Two tokens: a good one, and one that expired five seconds ago. And six calls. The public route. No header at all. The good token. The expired token. A garbage token, made of three random words with dots. And a good token, but with the wrong word, Token, instead of Bearer. Which of these six do you think the guard lets through?*

**ASK THE ROOM** *Six requests. Which ones get through to the handler?* Wait.

**RUN**

```
npx tsx guard.ts
```

**YOU SEE**

```
public route       -> 200 {"hello":"anyone"}
no header          -> 401 {"error":"missing token"}
good token         -> 200 {"userId":"42"}
expired token      -> 401 {"error":"invalid or expired token"}
garbage token      -> 401 {"error":"invalid or expired token"}
wrong scheme       -> 401 {"error":"missing token"}
```

**EXPLAIN THE RESULT**

*Only two got through: the public route, and the good token. The good token reached the handler, and the handler knew the user id, forty-two, because the guard saved it on the request.*

*All four others: four oh one. Look at the messages: no header and wrong scheme say missing token. Expired and garbage say the same thing: invalid or expired. The client learns only that it is not allowed. An attacker learns nothing about why.*

*A note about words. Four oh one is called unauthorized, but it means: I do not know who you are. Four oh three, forbidden, means: I know who you are, and you may not do this. In the presentation, ownership used four oh three, or four oh four, for somebody else's data.*

---

## Demo 4 · The thief and the secret

**GOAL:** *Summarize the model: a stolen token works until it expires, a leaked secret is a disaster. Make the consequences concrete, using the same code from demo 2.*

**VS CODE** Create `thief.ts`.

**THE FINISHED FILE `thief.ts`.** This is where we are going. Keep it open in your notes. Do not read it aloud: the chunks below build it in order.

```ts
import jwt from "jsonwebtoken";

const realSecret = "the-real-secret-the-real-secret-1234";
const aliceToken = jwt.sign({ sub: "alice", role: "user" }, realSecret, { expiresIn: "15m" });

console.log("1. the thief steals Alice's token (from a log, a shared screen, a bad link)");
console.log("   the server accepts it:", jwt.verify(aliceToken, realSecret));

console.log("\n2. the thief does NOT know the secret and tries to forge a token");
const guessed = jwt.sign({ sub: "alice", role: "admin" }, "a-guess");
try {
  jwt.verify(guessed, realSecret);
} catch (e) {
  console.log("   the server says:", (e as Error).message);
}

console.log("\n3. the secret LEAKS (it was committed to a public repository)");
const leaked = realSecret;
const forged = jwt.sign({ sub: "alice", role: "admin" }, leaked, { expiresIn: "30d" });
console.log("   the server accepts a token nobody issued:", jwt.verify(forged, realSecret));
```

**TYPE chunk 1**

```ts
import jwt from "jsonwebtoken";

const realSecret = "the-real-secret-the-real-secret-1234";
const aliceToken = jwt.sign({ sub: "alice", role: "user" }, realSecret, { expiresIn: "15m" });
```

**SAY WHILE TYPING**

*Alice logs in, and the server signs her a token with the real secret. A fifteen-minute token. A thief is going to get involved now.*

**TYPE chunk 2**

```ts
console.log("1. the thief steals Alice's token (from a log, a shared screen, a bad link)");
console.log("   the server accepts it:", jwt.verify(aliceToken, realSecret));
```

**SAY WHILE TYPING**

*Scenario one: the thief gets a copy of the token. Maybe it appeared in a log, or a screenshot. The server has no way to know who is holding it. It checks the signature, the signature is valid, and it accepts it. A token is like a key: whoever holds it, gets in. That is why tokens are short-lived, and why we use HTTPS, and why we never log them.*

**TYPE chunk 3**

```ts
console.log("\n2. the thief does NOT know the secret and tries to forge a token");
const guessed = jwt.sign({ sub: "alice", role: "admin" }, "a-guess");
try {
  jwt.verify(guessed, realSecret);
} catch (e) {
  console.log("   the server says:", (e as Error).message);
}
```

**SAY WHILE TYPING**

*Scenario two: the thief wants more than a stolen token. They want to create their own, as an admin. They do not know the secret, so they sign with a guess. The server verifies with the real secret.*

**TYPE chunk 4**

```ts
console.log("\n3. the secret LEAKS (it was committed to a public repository)");
const leaked = realSecret;
const forged = jwt.sign({ sub: "alice", role: "admin" }, leaked, { expiresIn: "30d" });
console.log("   the server accepts a token nobody issued:", jwt.verify(forged, realSecret));
```

**SAY WHILE TYPING**

*Scenario three: the disaster. The secret was committed to a public repository, and the thief reads it. Now the thief can sign anything: any user, any role, and a thirty-day expiry. And the server's verify says it is genuine, because it is: it was signed with the real secret. A leaked secret means every token ever issued, and every token the thief can make, is trusted. The only fix is to change the secret, which logs everybody out.*

**RUN**

```
npx tsx thief.ts
```

**YOU SEE** (times will differ)

```
1. the thief steals Alice's token (from a log, a shared screen, a bad link)
   the server accepts it: { sub: 'alice', role: 'user', iat: 1795100213, exp: 1795101113 }

2. the thief does NOT know the secret and tries to forge a token
   the server says: invalid signature

3. the secret LEAKS (it was committed to a public repository)
   the server accepts a token nobody issued: { sub: 'alice', role: 'admin', iat: 1795100213, exp: 1797692213 }
```

**EXPLAIN THE RESULT**

*Three scenarios, three lessons. A stolen token works until it expires, so keep them short and keep them out of logs. A forged token fails without the secret, which is the strength of the design. And a leaked secret ends the game, which is why the application in the presentation refuses to start without a real JWT secret, and why it is never committed.*

*That is the picture to take home. The signature is the lock. The secret is the key to the lock. The token is a ticket. Protect the key, keep tickets short, and always use HTTPS.*

---

## After the demos

- [ ] Go back to the deck and show the homework and checkpoint slides. The words are at the end of the presentation script.
- [ ] Remind students: `JWT_SECRET` goes in `.env`, and `.env` is in `.gitignore`.

## If it goes wrong

| Problem | What to do |
|---|---|
| `argon2` fails to install | It needs a prebuilt binary or build tools. Say *"Use the version from the repository. For the demo, I will show it on my computer."* |
| `jwt expired` appears in demo 2 before the end | That is the planned last line. Only an unplanned one means your clock is off. |
| Token output is different from the slide | Tokens contain the current time. They differ every run. Only the shape matters. |
| `Property 'userId' does not exist` | In demo 3, keep the `as Request & { userId?: string }` casts. They are only for TypeScript. |
| You blank | *"Let me read the next point from my notes."* |
