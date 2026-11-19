---
theme: ../../theme
title: "Session 10 · Demonstrations"
layout: jessie
mascot: none
clicks: 1
---

<Cover :n="10" title="Demonstrations" when="Thu 17 Dec · 20:00" pinned="Explaining your own work out loud is where you find out what you understood." />

---
layout: jessie
mascot: "waving|celebrating|coding|thinking|happy"
say: "Last session!|First: how today works.|Then: your demonstrations.|Then: a short close.|And where to go next!"
clicks: 4
transition: jump
---

<div class="s-head"><div class="j-kicker">Today · up to 90 minutes</div><h1 class="j-title">What we'll do</h1></div>
<div class="s-agenda">
  <div v-click class="row"><div class="num">1</div><div class="txt">How it works<small>five minutes, the rules said once</small></div></div>
  <div v-click class="row"><div class="num">2</div><div class="txt">Demonstrations<small>your API, working, and one decision explained</small></div></div>
  <div v-click class="row"><div class="num">3</div><div class="txt">The close<small>what you built, what comes next</small></div></div>
  <div v-click class="row"><div class="num">4</div><div class="txt">Where to go from here<small>seven directions, posted in the text channel</small></div></div>
</div>

---
layout: jessie
mascot: "celebrating|laughing"
say: "Ten sessions. You are here!|Nothing new gets taught today."
clicks: 1
---

<div class="s-question">
  <h1 class="j-title">Today teaches <span class="j-hl">nothing new</span></h1>
  <div v-click class="why">It is a demonstration session and a short close. Explaining your own work out loud is where you find out what you understood.</div>
</div>

---
layout: jessie
mascot: none
clicks: 3
---

<div class="s-head"><div class="j-kicker">01 · How it works</div><h1 class="j-title">The rules, <span class="j-hl">said once</span></h1></div>

<div class="pts">

- About **five minutes each** (four, if more than twelve people stay). A timer is on screen.
- **Show the API working**, then explain **one** design decision: why that schema, why that status code, why that structure.
- **Volunteers go first.** The rest go in the order people ask.

</div>

<div v-click class="rule">It is <b>not a defense and nothing is graded</b>. No homework, no preparation beyond what is already in your repository.</div>

<div v-click class="note">An unfinished project may be shown as it is. Someone with the first six sessions' work and no login still demonstrates a real API.</div>

<div v-click class="note">If you are sharing your screen: close private tabs and notifications first, and make sure your <code>.env</code> is not on screen.</div>

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">02 · Demonstrations</div><h1 class="j-title">A demo in <span class="j-hl">two minutes</span></h1></div>

<div class="tbl sm">

| # | Request | What it shows |
|---|---|---|
| 1 | `GET /health` | it is running |
| 2 | `POST /auth/register` with an email and a long enough password | registration, and that no response contains a hash |
| 3 | `POST /auth/login` with the same body | a token comes back |
| 4 | `GET /books` with **no** token | `401` |
| 5 | `POST /books` with `Authorization: Bearer <token>` and a valid body | `201` |
| 6 | `GET /books` with the token | the book is there |
| 7 | `POST /books` with a bad body | `400` and a useful message |
| 8 | `GET /books/999` with the token | `404` |

</div>

<div v-click class="note">Your routes will differ. Nobody needs a frontend: Thunder Client against your own API is enough.</div>

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">02 · Demonstrations</div><h1 class="j-title">With a <span class="j-hl">frontend</span>, or without a login</h1></div>

<div class="cols">
<div class="pn">

#### You built a frontend

Show the page doing the same things, and the **Network tab** for the one request you want to talk about.

It sends the `Authorization` header and handles 400, 401 and 404, not only success.

</div>
<div class="pn">

#### You have no login yet

Show the first-six-sessions API. **That is a real API and a real demonstration.**

Attendance and effort in an optional workshop is already the win.

</div>
</div>

<div v-click class="rule">Never make an unfinished project a public failure. We look at what runs.</div>

---
layout: jessie
mascot: "thinking|happy"
say: "How questions are asked.|Gently, and curious."
clicks: 1
---

<div class="s-head"><div class="j-kicker">02 · Demonstrations</div><h1 class="j-title">Questions, <span class="j-hl">gently</span></h1></div>

<div class="pts sm">

- "Why did you split those into **two tables**?"
- "What happens if someone **posts an empty title**?"
- "How does the **second user get blocked** from the first user's data?"
- "What would you **change if you rebuilt it**?"

</div>

<div v-click class="rule bad">Never anything that sounds like an exam, and never anything that compares one student with another.</div>

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">02 · Demonstrations</div><h1 class="j-title">Pick <span class="j-hl">one decision</span></h1></div>

<div class="tbl sm">

| If you built | A decision worth explaining |
|---|---|
| the schema | why two tables, and which side holds the foreign key |
| a route | why that status code: 201, 204, 404 or 409 |
| the structure | why `createApp({ store })` takes the store as an argument |
| validation | why Zod at the edge, and what the field messages say |
| auth | why a generic login error, and where ownership is checked |
| tests | why a fake store for routes and one real-database test |

</div>

<div v-click class="note">The point is the <b>why</b>, in your own words. "It is what the tutorial did" is a fine place to start and a better place to leave.</div>

---
layout: jessie
mascot: "celebrating|happy"
say: "The Shipped badge!|For everyone who demonstrates."
clicks: 1
---

<div class="s-head"><div class="j-kicker">02 · Demonstrations</div><h1 class="j-title">The <span class="j-hl">S10 · Shipped</span> badge</h1></div>

<div class="pts">

- It goes to **everyone who demonstrates, finished or not**.
- It marks that you stood up and showed working, or not quite working, code to the room. That is the actual milestone.
- It is **not a grade** and has nothing to do with CS534: it lives only in this Discord server.

</div>

<div v-click class="rule">I award it afterwards with Jessie's <code>/badge</code> command. <b>Jessie never awards it by herself.</b></div>

---
layout: jessie
mascot: "thinking|waving|celebrating|happy"
say: "Demonstration time!|Volunteers first.|Timer on the screen.|Questions welcome."
clicks: 2
transition: jump
---

<div class="s-question">
  <h1 class="j-title">Who <span class="j-hl">goes first</span>?</h1>
  <div v-click class="answer j-glitch">Volunteers!</div>
  <div v-click class="why">Show it running, then one decision. Five minutes each. Everyone else: unmute and cheer.</div>
</div>

---
layout: jessie
mascot: "celebrating|thinking|coding|happy"
say: "Look what you built!|Runtime Explorer to Safety Net.|Nine badges, nine homeworks.|And Shipped is today. Congratulations!"
clicks: 3
---

<div class="s-head"><div class="j-kicker">03 · The close</div><h1 class="j-title">Ten sessions, <span class="j-hl">ten badges</span></h1></div>

<Journey />

---
layout: jessie
mascot: none
clicks: 0
---

<div class="s-head"><div class="j-kicker">03 · The close</div><h1 class="j-title">What you actually <span class="j-hl">learned</span></h1></div>

<div class="tbl sm">

| You can now explain | And you built |
|---|---|
| what a **runtime** is, and what Node adds to V8 | a project with modules, `package.json`, `.env` |
| where **asynchronous code actually runs** | a script that fails gracefully and runs together |
| how **files and streams** keep memory flat | a store and a streaming line counter |
| how **HTTP** works under the framework | a server with no framework at all |
| what **Express** and **TypeScript** buy you | a typed, structured API |
| what a **contract** is: validation, errors, CORS, limits | an API that fails the same way every time |
| how data is **modelled**, and why SQL is parameterized | real tables and real queries |
| how a **login is built without fooling yourself** | hashing, JWT, ownership |
| how to tell that **it still works** | tests that run in a second |

</div>

---
layout: jessie
mascot: "celebrating|happy"
say: "You did not learn backend in fifteen hours.|You learned how it works. That transfers!"
clicks: 1
---

<div class="s-head"><div class="j-kicker">03 · The close</div><h1 class="j-title">Not backend in <span class="j-hl">fifteen hours</span></h1></div>

<div class="pts">

- You did not learn backend development in fifteen hours. **Nobody does.**
- You learned the **models**: what a runtime is, where async runs, how HTTP works, how data is modelled, how a login is built honestly, how to tell it still works.
- Those models **transfer** to Go, to Python, to whatever comes next.

</div>

<div v-click class="rule">They are what makes the next framework take <b>a weekend instead of a semester</b>.</div>

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">03 · The close</div><h1 class="j-title">After <span class="j-hl">today</span></h1></div>

<div class="pts">

- **The repository stays up.** Clone any `session-NN` tag.
- **The chat stays open.** Ask questions after the series ends, in the text channels or by tagging `@Jessie`.
- **Thank you** for staying through ten sessions of an optional course in the middle of a busy term.

</div>

<div v-click class="note">Numbers fall in an optional course. The few who stay are the reason this was worth doing.</div>

---
layout: jessie
mascot: "waving|thinking"
say: "Where to go next.|Seven directions. Posted in the text channel."
clicks: 1
transition: jump
---

<div class="s-head"><div class="j-kicker">04 · Where to go from here</div><h1 class="j-title">Seven <span class="j-hl">directions</span></h1></div>

<div class="tbl sm">

| Direction | Why now |
|---|---|
| **TypeScript**, further | you used the part that pays most |
| **Authentication**, further | you built the foundation, not a whole system |
| **Testing**, further | mocks, CI, and measuring what matters |
| **ORMs** | easy to judge now that you know what they hide |
| **Deployment** | Docker, CI, logging, monitoring |
| **Streams**, further | production code uses them for exports, uploads, proxies |
| **NestJS and Fastify** | structure and speed, when Express stops being enough |

</div>

<div v-click class="note">Nobody is taught anything new today: the full list goes in the text channel, so you can come back to it.</div>

---
layout: jessie
mascot: none
clicks: 0
---

<div class="s-head"><div class="j-kicker">04 · Next · TypeScript</div><h1 class="j-title">TypeScript, <span class="j-hl">further</span></h1></div>

<div class="cols">
<div class="pn good">

#### You already have

Interfaces, `unknown`, narrowing, and a schema that gives a type: the part that pays most.

</div>
<div class="pn">

#### Next

- **generics**
- **discriminated unions**
- **`satisfies`**
- building to plain JavaScript with **`tsc`** instead of running through `tsx`, which is what larger teams do

</div>
</div>

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">04 · Next · Authentication</div><h1 class="j-title">Authentication, <span class="j-hl">further</span></h1></div>

<div class="cols">
<div class="pn good">

#### You already have

Hashed passwords, signed expiring tokens, ownership in the SQL, a limited login. The **correct foundation**.

</div>
<div class="pn">

#### Next

- **refresh tokens**, logout and revocation
- **password reset** by email
- **OAuth** and "sign in with Google"
- rate limits **per account**
- **`helmet`** for security headers

</div>
</div>

<div v-click class="rule bad">Read carefully before shipping anything real. For a product, consider a <b>maintained service</b> before writing your own.</div>

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">04 · Next · Testing and ORMs</div><h1 class="j-title">Testing, <span class="j-hl">and ORMs</span></h1></div>

<div class="cols">
<div class="pn">

#### Testing, further

- **mocking**
- **test databases in CI**
- measuring **what matters**, not the coverage number

</div>
<div class="pn">

#### ORMs

**Prisma** and **Drizzle**.

Much easier to evaluate now that you know what they hide: the SQL, the pool, the transaction, the schema.

</div>
</div>

<div v-click class="note">Remember: an ORM will faithfully execute your bad schema.</div>

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">04 · Next · Deployment, streams, frameworks</div><h1 class="j-title">Ship it, <span class="j-hl">scale it</span></h1></div>

<div class="cols three">
<div class="pn">

#### Deployment

**Docker**, continuous integration, environment configuration, logging and monitoring.

The short version is take-home material.

</div>
<div class="pn">

#### Streams, further

Object mode, `Readable.from`, web streams, streaming **API responses and uploads**.

You met the idea in sessions 3 and 4.

</div>
<div class="pn">

#### NestJS, Fastify

**Structure** and **speed**, when Express stops being enough.

</div>
</div>

<div v-click class="rule">Optional: put your API online. <b>Do not start that on the 18th.</b></div>

---
layout: jessie
mascot: "thinking|startled"
say: "The two days after.|The submission is on the 19th."
clicks: 2
---

<div class="s-head"><div class="j-kicker">The two days after</div><h1 class="j-title">18 and <span class="j-hl">19 December</span></h1></div>

<div class="pts">

- The series ends today. The **CS534 submission is on Saturday the 19th**.
- Be honest: that is short. The **checklist posted after session 9 is the work**, and most of it should already be done.

</div>

<div v-click class="rule">Connecting your frontend to the API is <b>yours to do</b>: the <code>fetch()</code> you write produces exactly the request your server now understands.</div>

<div v-click class="note">Fresh clone, clean folder: install, copy <code>.env.example</code>, set <code>JWT_SECRET</code>, create the database, <code>npm run typecheck</code>, <code>npm test</code>, start. If it does not start there, it will not start anywhere.</div>

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">After the session</div><h1 class="j-title">Last <span class="j-hl">housekeeping</span></h1></div>

<div class="pts">

- `git tag session-10` and push: the final state of the demo project.
- The **recording** is posted, like every session.
- Badges: if you demonstrated, you get **S10 · Shipped**. If you did not get to, tell me and I will add you.
- The next-steps list is in the text channel.

</div>

<div v-click class="rule">Thank you for ten sessions. Questions after the series ends are always welcome.</div>

---
layout: jessie
mascot: none
clicks: 1
---

<Finale>
  <div class="s-finale">
    <div>
      <div class="j-kicker">The series</div>
      <h1 class="j-title">You shipped it! <span class="j-hl">Session 10</span> ✓</h1>
      <ul>
        <li>Ten sessions. One API. <b>Congratulations.</b></li>
        <li>Questions any time: tag <code>@Jessie</code> or the text channel</li>
        <li class="j-green">Good luck with CS534 on Saturday</li>
      </ul>
    </div>
    <Mascot pose="celebrating" :size="440" />
  </div>
</Finale>
