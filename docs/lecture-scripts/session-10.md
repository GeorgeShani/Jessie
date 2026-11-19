# Session 10 script: Demonstrations

**Thursday 17 December, 20:00 · up to 90 minutes · the deck: `presentations/sessions/10-demonstrations`**

**Pinned sentence:** *Explaining your own work out loud is where you find out what you understood.*

> **This session teaches nothing new.** It is a demonstration session and a short close. Your job is to run the room: keep time, ask gentle questions, and make everyone feel good about showing their work. Most of this script is the opening, the closing, and the next steps. This time the deep dives are about **people**: how to run demos kindly, and what each future topic really is.

---

## How to read this script

| You see | It means |
|---|---|
| *Text in italics* | **Say this out loud**, word for word. Everything else is an instruction to you. |
| **SLIDE 5** | Go to that slide (number in the bottom right). |
| **CLICK** | Press the right arrow once. |
| **DO** | An action for you. |
| **DEEP DIVE · CORE** | A deeper explanation. Say it. |
| **DEEP DIVE · IF TIME** | An even deeper layer. Say it only if you are on schedule. |
| **IF A STUDENT ASKS** | A ready answer to a common question. |
| **ASK** | Ask the room, then count to five in your head. |

**Rules for nerves.** Short sentences, one breath each. You may read everything. Today most of the talking is the students'. You mostly listen and smile.

---

## Before the session (15 minutes before)

- [ ] Deck: `cd presentations`, `node scripts/run.mjs dev 10`, press **F**.
- [ ] A **visible timer** (a browser tab with a countdown is enough) that you can start and stop with one click.
- [ ] Discord voice channel with **screen sharing allowed for students**. Test that a student's share works.
- [ ] A list of who is in the room, to tick off as they demonstrate.
- [ ] The `/badge` command ready (Jessie), and the text channel open for the closing list.
- [ ] A reference API you can start if nobody volunteers first: `docs/demo/s08` (it needs a database and a `JWT_SECRET`; see `docs/demo/README.md`).
- [ ] The next-steps list ready to paste into the text channel (at the end of this script).

## The map of the 90 minutes

| Minutes | What | Slides |
|---|---|---|
| 0 to 5 | How it works | 1 to 10 |
| 5 to 80 | Demonstrations | 10 stays up, or the timer |
| 80 to 90 | The close, and next steps | 11 to 22 |

---

# 0 to 5 minutes · How it works

## SLIDE 1 · Cover

*Welcome, everyone. This is session ten. The last one.*

*Today is different. Today I teach nothing new. Today you show your work.*

*The pinned sentence: explaining your own work out loud is where you find out what you understood.*

## SLIDE 2 · What we'll do

**CLICK** four times.

**CLICK** *One: how it works. Five minutes, the rules said once.*

**CLICK** *Two: demonstrations. Your API, working, and one decision explained.*

**CLICK** *Three: the close. What you built, and what comes next.*

**CLICK** *Four: where to go from here. Seven directions, posted in the text channel.*

## SLIDE 3 · "Today teaches nothing new"

*Today teaches nothing new.*

**CLICK** *It is a demonstration session and a short close. Explaining your own work out loud is where you find out what you understood.*

**DEEP DIVE · CORE** *Why do we do this at all? There is a known effect in learning. When you only read or watch something, you feel that you understand it. But when you have to explain it to another person, out loud, in your own words, you discover the gaps. Every teacher knows this: you really learn a subject the day you teach it.*

*So today is not an exam. It is the last and best exercise of the course. You will say, out loud, why you chose a schema, a status code, a structure. And in the middle of the sentence you may realise: oh, I did not actually know why. That is not a failure. That is the exact moment when learning happens.*

## SLIDE 4 · The rules, said once

*The rules. I say them once.*

*About five minutes each. Four, if more than twelve people stay. A timer is on the screen.*

*Show the API working. Then explain one design decision. Why that schema. Why that status code. Why that structure.*

*Volunteers go first. The rest go in the order people ask.*

**CLICK** *This is not a defense, and nothing is graded. There is no homework. No preparation beyond what is already in your repository.*

**CLICK** *An unfinished project may be shown as it is. Someone with the first six sessions' work and no login still demonstrates a real API.*

**CLICK** *If you share your screen: close private tabs and notifications first, and make sure your dot env is not on screen.*

**DEEP DIVE · CORE** *Let me explain each rule, so nobody is worried.*

*Five minutes is short on purpose. It is not a presentation. It is a quick look: start the server, make four or five requests, and talk for a minute or two about one choice.*

*One decision is enough. You do not need to explain everything. Choose the thing you understood best, or the thing that you found most interesting.*

*No grade, no defense. I am not looking for mistakes. I am curious. What you show may be rough, it may be incomplete, and that is fine.*

*And the dot env warning is a real safety habit. When you share your screen, a secret on screen is a secret leaked: to the room, and to the recording. Close it.*

## SLIDE 5 · A demo in two minutes

*Here is what a demo can look like. You do not need a frontend. Thunder Client is enough.*

*One: get health. It is running. Two: post register, with an email and a long enough password. Registration, and no response contains a hash. Three: post login. A token comes back. Four: get books, with no token. Four oh one. Five: post books with the authorization header. Two oh one. Six: get books with the token. The book is there. Seven: post books with a bad body. Four hundred and a useful message. Eight: get books slash nine nine nine. Four oh four.*

**CLICK** *Your routes will differ. That is fine.*

**DEEP DIVE · CORE** *Look at what these eight requests prove, together.*

*The health check proves the server runs. Register and login prove the account flow, and that no password hash is ever returned. The request without a token shows the door is locked. The request with a token shows the key works. The bad body shows validation and a useful error. And the last request shows an honest not found.*

*In two minutes, you demonstrate authentication, validation, error handling, and status codes: most of what we learned. And you do it without a frontend. A tool like Thunder Client is a perfectly good way to demonstrate an API.*

## SLIDE 6 · With a frontend, or without a login

*If you built a frontend: show the page doing the same things. And the Network tab for the one request you want to talk about. It sends the authorization header, and handles four hundred, four oh one and four oh four, not only success.*

*If you have no login yet: show the API from the first six sessions. That is a real API, and a real demonstration. Attendance and effort in an optional workshop is already the win.*

**CLICK** *I never make an unfinished project a public failure. We look at what runs.*

**DEEP DIVE · CORE** *A note for those with a frontend. The Network tab in the browser's developer tools is the best place to show what is happening. It shows each request, its status, its headers, and its answer. If you click on one request, you can show the Authorization header you send, and the JSON you get back. That is a very clear way to connect the page to the API.*

*And a note for those without a login yet. A working server with a few routes, a store, validation, and errors is a real achievement. Many working developers started exactly there. Show what runs, explain what you chose, and say what you would do next. That is a perfect demonstration.*

## SLIDE 7 · Questions, gently

*How I ask questions. Gently, and curious.*

*Why did you split those into two tables? What happens if someone posts an empty title? How does the second user get blocked from the first user's data? What would you change if you rebuilt it?*

**CLICK** *Never anything that sounds like an exam. And never anything that compares one student with another.*

**DEEP DIVE · CORE** *Why these questions? Each one invites the student to explain a reason, not to recite a fact. Why did you choose this? What happens if? How does this work? What would you change? None has a single right answer, and all of them are things you can answer if you really built it.*

*And the rule I will keep: I ask only one question per student. I will not corner anybody. If someone does not know, I say: that is a good thing to look at next. I never say: you should know that.*

*To the audience: please be kind too. Unmute to cheer. Do not comment on other people's work in a way that compares. We are all at different points, and all of us have worked hard.*

## SLIDE 8 · Pick one decision

*Pick one decision to explain.*

*If you built the schema: why two tables, and which side holds the foreign key. A route: why that status code. The structure: why create app takes the store as an argument. Validation: why Zod at the edge, and what the field messages say. Auth: why a generic login error, and where ownership is checked. Tests: why a fake store for routes and one real-database test.*

**CLICK** *The point is the why, in your own words. "It is what the tutorial did" is a fine place to start, and a better place to leave.*

**DEEP DIVE · IF TIME** *Here are some possible reasons, in case somebody wants help forming a sentence.*

*Schema: I used two tables because an author can have many books, so the author's name lives in one place, and the foreign key sits on the book, the many side.*

*Status code: I returned two oh one on create, and not two hundred, because something new was created, and clients can tell the difference.*

*Structure: create app takes the store as an argument, so I can swap the file for a database, and use a fake in tests, without touching the routes.*

*Validation: I check the body at one boundary with Zod, so inside the app the data is trusted and typed.*

*Auth: the login returns the same message for a wrong email and a wrong password, so an attacker cannot find out which emails exist.*

*Tests: routes use a fake store, so tests are fast and safe, and one test uses a real database, to prove the SQL.*

## SLIDE 9 · The S10 · Shipped badge

*The Shipped badge.*

*It goes to everyone who demonstrates, finished or not. It marks that you stood up and showed working, or not quite working, code to the room. That is the actual milestone.*

*It is not a grade. It has nothing to do with CS534. It lives only in this Discord server.*

**CLICK** *I award it afterwards with Jessie's badge command. Jessie never awards it by herself.*

**DEEP DIVE · IF TIME** *Why a badge for showing, and not for being right? Because the hardest part of this whole series is not any one technique. It is putting your own work in front of other people. Many developers never get comfortable with that. The first time is the hardest. After today, you will have done it once, and every later time is easier.*

*That is also why it is for everyone who demonstrates, finished or not. The milestone is the standing up, not the perfection.*

## SLIDE 10 · "Who goes first?"

*So. Who goes first?*

**ASK** Wait. Give volunteers a few seconds. If nobody volunteers, ask a person you know is ready (or start the reference API yourself).

**CLICK** *Volunteers!*

**CLICK** *Show it running, then one decision. Five minutes each. Everyone else: unmute and cheer.*

---

# 5 to 80 minutes · Demonstrations

**STAY** on slide 10, or put the timer on the screen.

**DEEP DIVE · CORE** *How to run this well. A few principles, for you.*

*Start warm. The first demonstration sets the tone for the whole session. If the first student is welcomed, thanked, and applauded, everyone else relaxes. So give the first one extra warmth.*

*Be curious, not evaluating. When a student shows something, find something you can honestly praise: a clear structure, a good error message, a clever test. Say it in one sentence. Then ask your one question.*

*Keep time kindly. If someone goes over, do not cut them off in the middle of a sentence. Wait for a natural pause and say: thank you, that was great, let us move on so everyone has a turn.*

*Do not fix their code live. If you see a bug, you can note it, and tell them afterwards, privately, in the text channel. A public correction can feel like a failure. The goal today is confidence.*

*Take notes. Write down, for each student, one specific good thing they did. After the session, you can send each a short private message. It means a lot.*

**DO (for each student):**

1. Start the timer (five minutes, or four).
2. Say *"Whenever you are ready. Please share your screen."*
3. Let them show the API working. Do not interrupt.
4. When they finish, say *"Thank you. Now one decision: what did you choose, and why?"*
5. Ask **one** gentle question from slide 7.
6. Say *"Thank you. Everyone, a round of applause."* (Unmute and cheer, or a chat reaction.)
7. Tick them off your list.

**If a share fails:** *"No problem. Take a moment. We will come back to you."* Move to the next person and return.

**If someone did not finish:** let them show what they have. *"Show us what runs."* Never make an unfinished project a public failure.

**If time runs over:** *"Thank you. Let us keep moving so everyone gets a turn."*

**IF YOU BLANK, between students:** *"Thank you. Who is next?"*

**Gentle questions you can ask:**

- *"Why did you split those into two tables?"*
- *"What happens if someone posts an empty title?"*
- *"How does the second user get blocked from the first user's data?"*
- *"What would you change if you rebuilt it?"*

**Nice things to say, if you cannot think of any:**

- *"I liked how clear your error message was."*
- *"That structure is easy to follow."*
- *"Good choice using the generic login error."*
- *"I can see you understood why the store is passed in."*

**Keep a list** of everyone who demonstrates. You need it for the badge.

---

# 80 to 90 minutes · The close

## SLIDE 11 · Ten sessions, ten badges

*Let us close. Look at what you built.*

**CLICK** *Sessions one to five. Runtime Explorer. Loop Reader. File Handler. Wire Protocol. Middleware Hand.*

**CLICK** *Sessions six to nine. Contract Keeper. Query Writer. Gatekeeper. Safety Net.*

**CLICK** *And session ten. Shipped. Today. Congratulations.*

**DEEP DIVE · CORE** *Let me walk through the journey in one minute, so you see it as one story.*

*In session one, you learned that JavaScript is a language, and Node is a runtime that gives it files and processes. In session two, you learned the event loop: one thread, and nobody waits. In session three, you learned files and streams: memory that stays flat. In session four, you built a server from nothing, and saw that HTTP is just text.*

*In session five, you met Express and TypeScript, and a structure that you could swap parts of. In session six, you learned that every field from a client is hostile until checked, and gave your API a contract. In session seven, you moved to real tables, and saw twenty of twenty requests saved. In session eight, you learned to hash passwords, sign tokens, and check ownership. And in session nine, you wrote tests that run in a second.*

*One project, built piece by piece, from an empty folder to a tested API with login. That is not a small thing.*

## SLIDE 12 · What you actually learned

*Here is what you can now explain, and what you built.*

*What a runtime is, and what Node adds to V8. A project with modules, package dot json, and a dot env file.*

*Where asynchronous code actually runs. A script that fails gracefully and runs together.*

*How files and streams keep memory flat. A store, and a streaming line counter.*

*How HTTP works under the framework. A server with no framework at all.*

*What Express and TypeScript buy you. A typed, structured API.*

*What a contract is: validation, errors, CORS, limits. An API that fails the same way every time.*

*How data is modelled, and why SQL is parameterized. Real tables and real queries.*

*How a login is built without fooling yourself. Hashing, JWT, ownership.*

*And how to tell that it still works. Tests that run in a second.*

## SLIDE 13 · Not backend in fifteen hours

*I want to be honest with you.*

*You did not learn backend development in fifteen hours. Nobody does.*

*You learned the models. What a runtime is. Where async runs. How HTTP works. How data is modelled. How a login is built honestly. How to tell it still works.*

*Those models transfer. To Go. To Python. To whatever comes next.*

**CLICK** *They are what make the next framework take a weekend instead of a semester.*

**DEEP DIVE · CORE** *Let me explain what a mental model is, and why they matter more than syntax.*

*Syntax is the exact words you type. It changes from language to language, and from year to year. A mental model is your picture of how things work underneath. The event loop. A request and a response. A table and a foreign key. A token and a signature. These do not change when you change the language.*

*When you learn Python or Go, the syntax is new, but the picture is the same: a server waits for requests, parses them, validates them, talks to a database, answers with a status code. You already know the picture. So you only learn the new words.*

*That is why I say the next framework will take a weekend. You will not be learning backend from zero. You will be learning where the same pieces are placed.*

*And it is also honest to say what you do not yet know: deployment, scale, monitoring, many security topics, and the ecosystem of tools. That is normal, and that is what the next slides are about.*

## SLIDE 14 · After today

*What happens after today.*

*The repository stays up. You can clone any session tag.*

*The chat stays open. Ask questions after the series ends. In the text channels, or by tagging Jessie.*

*And thank you. Thank you for staying through ten sessions of an optional course in the middle of a busy term. I know how much else you had.*

**CLICK** *Numbers fall in an optional course. The few who stay are the reason this was worth doing.*

## SLIDE 15 · Seven directions

*Now, where to go from here. Seven directions.*

*TypeScript, further. Authentication, further. Testing, further. ORMs. Deployment. Streams, further. NestJS and Fastify.*

**CLICK** *Nobody is taught anything new today. I will post the full list in the text channel, so you can come back to it.*

*(Say a short line on each of the next four slides; do not read every bullet.)*

## SLIDE 16 · TypeScript, further

*TypeScript. You already have the part that pays most: interfaces, unknown, narrowing, and a schema that gives a type.*

*Next: generics, discriminated unions, satisfies, and building to plain JavaScript with tsc instead of running through tsx. That is what larger teams do.*

**DEEP DIVE · IF TIME** *Let me explain the new words.*

*Generics let you write one function or type that works with many types, while staying type-safe. You have read them, for example Promise of Book array. Writing your own is the next step.*

*Discriminated unions are a way to model something that can be in several different forms, each with its own fields, and a label that tells which one it is. For example, a result that is either a success with data, or a failure with an error. TypeScript then narrows automatically by that label.*

*Satisfies is a small operator that checks that a value fits a type, without losing its more specific type.*

*And building with tsc means compiling your TypeScript to plain JavaScript files, and running those with plain Node, with no tsx. It is faster to start, and it is the usual way to deploy.*

## SLIDE 17 · Authentication, further

*Authentication. You built the correct foundation, not a complete system.*

*Next: refresh tokens, logout and revocation, password reset by email, OAuth and sign in with Google, rate limits per account, and helmet for security headers.*

**CLICK** *Read carefully before shipping anything real. For a product, consider a maintained service before writing your own.*

**DEEP DIVE · IF TIME** *What each one is.*

*Refresh tokens, and revocation: short-lived access tokens, plus a longer one that the server stores and can cancel. That fixes the problem that a plain token cannot be cancelled.*

*Password reset by email: a one-time link, with a short expiry, that lets the user choose a new password.*

*OAuth, and sign in with Google: letting another service prove who the user is, so you never handle their password.*

*Rate limits per account: not only per address, so an attacker cannot guess one account's password from many addresses.*

*Helmet: a small Express package that sets a bundle of security headers on every response, which makes browsers behave more safely.*

*And the honest advice at the end: authentication is one of the easiest things to get subtly wrong, and one of the most costly. For a real product, many teams use a managed service for it, and focus on their own work.*

## SLIDE 18 · Testing, and ORMs

*Testing. Next: mocking, test databases in CI, and measuring what matters, not the coverage number.*

*ORMs. Prisma and Drizzle. They are much easier to judge now that you know what they hide: the SQL, the pool, the transaction, the schema.*

**CLICK** *Remember: an ORM will faithfully execute your bad schema.*

**DEEP DIVE · IF TIME** *Testing, further. Mocking means replacing a part with a stand-in that records how it was used. CI means continuous integration: a service that runs your tests automatically on every push, in a clean environment. And a test database in CI means the service creates a fresh database for each run.*

*ORMs. An ORM, object relational mapper, lets you describe your tables as code, and work with them through methods. Prisma has its own schema language and generates types. Drizzle stays close to SQL and TypeScript. Both help with migrations: changes to the structure over time. Because you know SQL now, you can tell what they are doing, and when they do something wasteful. And the pinned sentence is the warning: they will run exactly the schema you design, good or bad.*

## SLIDE 19 · Ship it, scale it

*Deployment. Docker, continuous integration, environment configuration, logging and monitoring.*

*Streams, further. Object mode, Readable dot from, web streams, streaming responses and uploads.*

*NestJS and Fastify. Structure and speed, when Express stops being enough.*

**CLICK** *Optional: put your API online. Do not start that on the eighteenth.*

**DEEP DIVE · IF TIME** *Deployment means taking your program off your laptop and running it on a computer that stays on, so other people can reach it. Docker packages your app and everything it needs into a container, so it runs the same everywhere. Logging and monitoring tell you what happened and whether it is healthy, when you are not watching.*

*Streams, further. You met streams in session three and four. Production code uses them for exports, uploads, and proxies, with more tools around them.*

*NestJS is a larger framework that gives a strong structure, popular in big teams. Fastify is a faster, lighter alternative to Express. Both are natural next steps when Express stops being enough.*

## SLIDE 20 · 18 and 19 December

*Now, the two days after.*

*The series ends today. The CS534 submission is on Saturday the nineteenth.*

*I will be honest: that is short. The checklist I posted after session nine is the work. And most of it should already be done.*

**CLICK** *Connecting your frontend to the API is yours to do. The fetch you write produces exactly the request your server now understands.*

**CLICK** *Fresh clone, clean folder. Install. Copy dot env dot example. Set JWT secret. Create the database. Typecheck. Test. Start. If it does not start there, it will not start anywhere.*

*And remember: your other courses matter too. Do not stay up all night for this. A working demo and a good night's sleep beats a clever feature.*

## SLIDE 21 · Last housekeeping

*Last housekeeping.*

*I tag session ten and push the final state of the demo project.*

*The recording is posted, like every session.*

*Badges: if you demonstrated, you get S10 Shipped. If I missed you, tell me and I will add you.*

*The next-steps list is in the text channel.*

**CLICK** *Thank you for ten sessions. Questions after the series ends are always welcome.*

## SLIDE 22 · You shipped it!

*You shipped it. Session ten is done.*

*Ten sessions. One API. Congratulations.*

*Questions any time: tag Jessie, or the text channel.*

*And good luck with CS534 on Saturday.*

*Thank you, everyone.*

---

# After the session

**RUN** (in the shared repository)

```
git tag session-10
git push --tags
```

- [ ] Post the recording.
- [ ] **Award the Shipped badge** to everyone on your list. Use Jessie's `/badge` command (pick the student and session 10), or tell them to post `S10 ...` in their `#homework` thread and react with ✅ yourself. Jessie never awards it by herself.
- [ ] Post the next-steps list in the text channel (below).
- [ ] Remind people the checklist from session 9 is the work for 18 and 19 December.
- [ ] Optional: send each student a short private message with one specific good thing from their demonstration.

## The next-steps list (paste into the text channel)

> **Where to go from here**
>
> - **TypeScript, further.** You used the part that pays most: interfaces, `unknown`, narrowing, and a schema that gives a type. Next: generics, discriminated unions, `satisfies`, and building to plain JavaScript with `tsc` instead of running through `tsx`.
> - **Authentication, further.** What you built is the correct foundation, not a complete system: refresh tokens, logout and revocation, password reset by email, OAuth and "sign in with Google", rate limits per account, and `helmet`. Read carefully before shipping anything real, and consider a maintained service.
> - **Testing, further.** Mocking, test databases in CI, and measuring what matters.
> - **ORMs.** Prisma and Drizzle. Much easier to evaluate now that you know what they hide.
> - **Deployment.** Docker, continuous integration, environment configuration, logging and monitoring.
> - **Streams, further.** Object mode, `Readable.from`, web streams, and streaming API responses and uploads.
> - **NestJS and Fastify.** Structure and speed, when Express stops being enough.
>
> The repository stays up and the chat stays open. Thank you for ten sessions.

---

# Questions students often ask

**IF A STUDENT ASKS** *"What should I learn first after this?"*

*Deployment of this exact project. Put it online, with a real database and environment variables. It shows you the missing half of the picture, and makes the project something you can show. Then go deeper on whichever direction you enjoy most.*

**IF A STUDENT ASKS** *"Should I learn Python or Go now?"*

*Only if you are curious or need it. What you learned transfers, so any of them will feel familiar. It is better to go deeper in one stack first than to jump between many.*

**IF A STUDENT ASKS** *"Can I put this project in my portfolio?"*

*Yes, as long as there are no secrets in the repository, there is a clear README, and you can explain it. Explaining one design decision, like today, is exactly what an interviewer will ask.*

**IF A STUDENT ASKS** *"Was my code good?"*

*It works, and you can explain it, and that is what matters at this stage. There is always more to improve, and we have a list. If you want specific feedback, send me a message and I will happily look.*

**IF A STUDENT ASKS** *"What about frontend frameworks like React?"*

*They are the other half of a full application. Your API is exactly what a frontend would call. Learning one is a natural next step, and your CS534 course already begins that path.*

**IF A STUDENT ASKS** *"Will there be another series?"*

*I cannot promise. The repository and the chat stay open, and if there is interest, I will gladly think about it.*

---

## If it goes wrong

| Problem | What to do |
|---|---|
| Nobody volunteers | Start the reference API (`docs/demo/s08`) and show the eight-step demo yourself. It breaks the ice. |
| A student's screen share fails | *"No problem, take a moment. We will come back to you."* Move on. |
| Someone has nothing to show | *"Show us what runs, even a health route."* Count it as a demonstration. |
| Time runs out before everyone | Offer a short follow-up in the text channel or the next day. Everyone still gets the badge. |
| You blank | *"Thank you. Who is next?"* |
