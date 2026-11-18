# Session 10 script: Demonstrations

**Thursday 17 December, 20:00 · up to 90 minutes · the deck: `presentations/sessions/10-demonstrations`**

**Pinned sentence:** *Explaining your own work out loud is where you find out what you understood.*

> **This session teaches nothing new.** It is a demonstration session and a short close. Your job is to run the room: keep time, ask gentle questions, and make everyone feel good about showing their work. Most of this script is the opening, the closing, and the next steps.

---

## How to read this script

| You see | It means |
|---|---|
| *Text in italics* | **Say this out loud**, word for word. Everything else is an instruction to you. |
| **SLIDE 5** | Go to that slide (number in the bottom right). |
| **CLICK** | Press the right arrow once. |
| **DO** | An action for you. |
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

## SLIDE 4 · The rules, said once

*The rules. I say them once.*

*About five minutes each. Four, if more than twelve people stay. A timer is on the screen.*

*Show the API working. Then explain one design decision. Why that schema. Why that status code. Why that structure.*

*Volunteers go first. The rest go in the order people ask.*

**CLICK** *This is not a defense, and nothing is graded. There is no homework. No preparation beyond what is already in your repository.*

**CLICK** *An unfinished project may be shown as it is. Someone with the first six sessions' work and no login still demonstrates a real API.*

**CLICK** *If you share your screen: close private tabs and notifications first, and make sure your dot env is not on screen.*

## SLIDE 5 · A demo in two minutes

*Here is what a demo can look like. You do not need a frontend. Thunder Client is enough.*

*One: get health. It is running. Two: post register, with an email and a long enough password. Registration, and no response contains a hash. Three: post login. A token comes back. Four: get books, with no token. Four oh one. Five: post books with the authorization header. Two oh one. Six: get books with the token. The book is there. Seven: post books with a bad body. Four hundred and a useful message. Eight: get books slash nine nine nine. Four oh four.*

**CLICK** *Your routes will differ. That is fine.*

## SLIDE 6 · With a frontend, or without a login

*If you built a frontend: show the page doing the same things. And the Network tab for the one request you want to talk about. It sends the authorization header, and handles four hundred, four oh one and four oh four, not only success.*

*If you have no login yet: show the API from the first six sessions. That is a real API, and a real demonstration. Attendance and effort in an optional workshop is already the win.*

**CLICK** *I never make an unfinished project a public failure. We look at what runs.*

## SLIDE 7 · Questions, gently

*How I ask questions. Gently, and curious.*

*Why did you split those into two tables? What happens if someone posts an empty title? How does the second user get blocked from the first user's data? What would you change if you rebuilt it?*

**CLICK** *Never anything that sounds like an exam. And never anything that compares one student with another.*

## SLIDE 8 · Pick one decision

*Pick one decision to explain.*

*If you built the schema: why two tables, and which side holds the foreign key. A route: why that status code. The structure: why create app takes the store as an argument. Validation: why Zod at the edge, and what the field messages say. Auth: why a generic login error, and where ownership is checked. Tests: why a fake store for routes and one real-database test.*

**CLICK** *The point is the why, in your own words. "It is what the tutorial did" is a fine place to start, and a better place to leave.*

## SLIDE 9 · The S10 · Shipped badge

*The Shipped badge.*

*It goes to everyone who demonstrates, finished or not. It marks that you stood up and showed working, or not quite working, code to the room. That is the actual milestone.*

*It is not a grade. It has nothing to do with CS534. It lives only in this Discord server.*

**CLICK** *I award it afterwards with Jessie's badge command. Jessie never awards it by herself.*

## SLIDE 10 · "Who goes first?"

*So. Who goes first?*

**ASK** Wait. Give volunteers a few seconds. If nobody volunteers, ask a person you know is ready (or start the reference API yourself).

**CLICK** *Volunteers!*

**CLICK** *Show it running, then one decision. Five minutes each. Everyone else: unmute and cheer.*

---

# 5 to 80 minutes · Demonstrations

**STAY** on slide 10, or put the timer on the screen.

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

**Keep a list** of everyone who demonstrates. You need it for the badge.

---

# 80 to 90 minutes · The close

## SLIDE 11 · Ten sessions, ten badges

*Let us close. Look at what you built.*

**CLICK** *Sessions one to five. Runtime Explorer. Loop Reader. File Handler. Wire Protocol. Middleware Hand.*

**CLICK** *Sessions six to nine. Contract Keeper. Query Writer. Gatekeeper. Safety Net.*

**CLICK** *And session ten. Shipped. Today. Congratulations.*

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

## SLIDE 17 · Authentication, further

*Authentication. You built the correct foundation, not a complete system.*

*Next: refresh tokens, logout and revocation, password reset by email, OAuth and sign in with Google, rate limits per account, and helmet for security headers.*

**CLICK** *Read carefully before shipping anything real. For a product, consider a maintained service before writing your own.*

## SLIDE 18 · Testing, and ORMs

*Testing. Next: mocking, test databases in CI, and measuring what matters, not the coverage number.*

*ORMs. Prisma and Drizzle. They are much easier to judge now that you know what they hide: the SQL, the pool, the transaction, the schema.*

**CLICK** *Remember: an ORM will faithfully execute your bad schema.*

## SLIDE 19 · Ship it, scale it

*Deployment. Docker, continuous integration, environment configuration, logging and monitoring.*

*Streams, further. Object mode, Readable dot from, web streams, streaming responses and uploads.*

*NestJS and Fastify. Structure and speed, when Express stops being enough.*

**CLICK** *Optional: put your API online. Do not start that on the eighteenth.*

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

## If it goes wrong

| Problem | What to do |
|---|---|
| Nobody volunteers | Start the reference API (`docs/demo/s08`) and show the eight-step demo yourself. It breaks the ice. |
| A student's screen share fails | *"No problem, take a moment. We will come back to you."* Move on. |
| Someone has nothing to show | *"Show us what runs, even a health route."* Count it as a demonstration. |
| Time runs out before everyone | Offer a short follow-up in the text channel or the next day. Everyone still gets the badge. |
| You blank | *"Thank you. Who is next?"* |
