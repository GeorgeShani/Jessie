# Session 10 script: Demonstrations

**Thursday 17 December, 20:00 · up to 90 minutes · the deck: `presentations/sessions/10-demonstrations`**

**Pinned sentence:** *Explaining your own work out loud is where you find out what you understood.*

> **This session teaches nothing new.** It is a demonstration session and a short close. Your job is to run the room: keep time, ask gentle questions, and make everyone feel good about showing their work. Most of this script is the opening, the closing, and the next steps. This time the deep dives are about **people**: how to run demos kindly, and what each future topic really is.

---

## How to read this script

| You see | It means |
|---|---|
| *Text in italics* | **Say this out loud**, word for word. Everything else is an instruction to you. |
| **SLIDE 5** | Go to that slide. The number is in the bottom right of the deck. |
| **ON THE SLIDE** | What is on the screen right now, copied exactly: the text, the tables, and the code. It is there so you can see what the students see. Do not read it out. |
| **CLICK** | Press the right arrow once. The lines under it are what appears. |
| **DO** | An action for you. |
| **ASK** | Ask the room, then count to five in your head. |
| **IF A STUDENT ASKS** | A ready answer to a common question. Read it only if somebody asks. |

**Every code block in this script is a copy of a code block on a slide.** Nothing is shown here that is not on the screen, and nothing on the screen is missing here.

**Rules for nerves.** Short sentences, one breath each. You may read everything. Today most of the talking is the students'. You mostly listen and smile.

---

## Before the session (15 minutes before)

- [ ] Deck: `cd presentations`, `node scripts/run.mjs dev 10`, press **F**.
- [ ] A **visible timer** (a browser tab with a countdown is enough) that you can start and stop with one click.
- [ ] Discord voice channel with **screen sharing allowed for students**. Test that a student's share works.
- [ ] A list of who is in the room, to tick off as they demonstrate.
- [ ] The `/badge` command ready (Jessie), and the text channel open for the closing list.
- [ ] Your own finished session 8 API, to start if nobody volunteers first (it needs a database and a `JWT_SECRET`).
- [ ] The next-steps list ready to paste into the text channel (at the end of this script).

## The map of the 90 minutes

| Minutes | What | Slides |
|---|---|---|
| 0 to 5 | How it works | 1 to 10 |
| 5 to 80 | Demonstrations | 10 stays up, or the timer |
| 80 to 90 | The close, and next steps | 11 to 22 |

---

## The slides in this part

| Slide | Topic |
|---|---|
| 1 | Cover |
| 2 | What we'll do |
| 3 | Today teaches nothing new |
| 4 | The rules, said once |
| 5 | A demo in two minutes |
| 6 | With a frontend, or without a login |
| 7 | Questions, gently |
| 8 | Pick one decision |
| 9 | The S10 · Shipped badge |
| 10 | Who goes first? |
| 11 | Ten sessions, ten badges |
| 12 | What you actually learned |
| 13 | Not backend in fifteen hours |
| 14 | After today |
| 15 | Seven directions |
| 16 | TypeScript, further |
| 17 | Authentication, further |
| 18 | Testing, and ORMs |
| 19 | Ship it, scale it |
| 20 | 18 and 19 December |
| 21 | Last housekeeping |
| 22 | You shipped it! Session 10 ✓ |

---

# 0 to 5 minutes · How it works

## SLIDE 1 · Cover

**ON THE SLIDE**

- Node.js · JavaScript on the server
- Session 10
- Demonstrations
- Thu 17 Dec · 20:00
- CS534 · optional workshop

*Welcome to session ten, the last one. Today is for you: you will show what you built.*

**CLICK**

Appears:

- Explaining your own work out loud is where you find out what you understood.

*The sentence for today: explaining your own work out loud is where you find out what you understood.*

## SLIDE 2 · What we'll do

**ON THE SLIDE**

Jessie's speech bubble: “Last session!”

*Last session! Here is how today goes.*

**CLICK**

Appears:

- 1
- How it works
- five minutes, the rules said once

Jessie's speech bubble: “First: how today works.”

*First, five minutes about how today works, so there are no surprises.*

**CLICK**

Appears:

- 2
- Demonstrations
- your API, working, and one decision explained

Jessie's speech bubble: “Then: your demonstrations.”

*Then your demonstrations: your API, running, and one decision explained.*

**CLICK**

Appears:

- 3
- The close
- what you built, what comes next

Jessie's speech bubble: “Then: a short close.”

*Then a short close: what you built and what comes next.*

**CLICK**

Appears:

- 4
- Where to go from here
- seven directions, posted in the text channel

Jessie's speech bubble: “And where to go next!”

*And last, where to go from here.*

## SLIDE 3 · Today teaches nothing new

**ON THE SLIDE**

Jessie's speech bubble: “Ten sessions. You are here!”

*Ten sessions, and you are here. I want to start with a promise: today I will teach you nothing new.*

**CLICK**

Appears:

- It is a demonstration session and a short close. Explaining your own work out loud is where you find out what you understood.

Jessie's speech bubble: “Nothing new gets taught today.”

*Today is a demonstration and a short close. The reason is simple: explaining your own work out loud is where you find out what you really understood. That is more valuable than any new topic I could add.*

## SLIDE 4 · The rules, said once

**ON THE SLIDE**

- About five minutes each (four, if more than twelve people stay). A timer is on screen.
- Show the API working , then explain one design decision: why that schema, why that status code, why that structure.
- Volunteers go first. The rest go in the order people ask.

*Let me say the rules once, and then I will not repeat them. Each demonstration is about five minutes, or four if many people stay, and a timer is visible. Show your API working, and then explain one design decision, a choice and the reason for it. Volunteers go first, and then people in the order they ask.*

**CLICK**

Appears:

- It is not a defense and nothing is graded . No homework, no preparation beyond what is already in your repository.

*This is not an exam and nothing is graded. There is no preparation beyond what is already in your repository. The point is to speak, not to perform.*

**CLICK**

Appears:

- An unfinished project may be shown as it is. Someone with the first six sessions' work and no login still demonstrates a real API.

*An unfinished project is welcome. Someone who has the first six sessions and no login still demonstrates a real API, and that is a real achievement.*

**CLICK**

Appears:

- If you are sharing your screen: close private tabs and notifications first, and make sure your .env is not on screen.

*A practical tip if you share your screen: close private tabs and notifications first, and make sure your settings file is not visible, because it contains secrets.*

## SLIDE 5 · A demo in two minutes

**ON THE SLIDE**

| # | Request | What it shows |
|---|---|---|
| 1 | GET /health | it is running |
| 2 | POST /auth/register with an email and a long enough password | registration, and that no response contains a hash |
| 3 | POST /auth/login with the same body | a token comes back |
| 4 | GET /books with no token | 401 |
| 5 | POST /books with Authorization: Bearer <token> and a valid body | 201 |
| 6 | GET /books with the token | the book is there |
| 7 | POST /books with a bad body | 400 and a useful message |
| 8 | GET /books/999 with the token | 404 |

*If you are not sure what to show, here is a demonstration that fits in two minutes. It follows the life of a request: start with a health check, register, log in, try the protected route without a token and see it refused, create something with a token, list it, send a bad body and see a helpful error, and ask for something that does not exist. Each step shows one idea from the course.*

**CLICK**

Appears:

- Your routes will differ. Nobody needs a frontend: Thunder Client against your own API is enough.

*Your routes will be different from these, and that is fine. Nobody needs a frontend. Thunder Client against your own API is enough.*

## SLIDE 6 · With a frontend, or without a login

**ON THE SLIDE**

- You built a frontend
- Show the page doing the same things, and the Network tab for the one request you want to talk about.
- It sends the Authorization header and handles 400, 401 and 404, not only success.
- You have no login yet
- Show the first-six-sessions API. That is a real API and a real demonstration.
- Attendance and effort in an optional workshop is already the win.

*Two situations deserve a word. If you built a frontend, show it doing the same things, and show the Network tab for the one request you want to talk about. If you have no login yet, show the API from the first six sessions. Attendance and effort in an optional workshop is already a success, and that API is a real one.*

**CLICK**

Appears:

- Never make an unfinished project a public failure. We look at what runs.

*I will never turn an unfinished project into a public failure. We look at what runs, and we celebrate it.*

## SLIDE 7 · Questions, gently

**ON THE SLIDE**

- "Why did you split those into two tables ?"
- "What happens if someone posts an empty title ?"
- "How does the second user get blocked from the first user’s data?"
- "What would you change if you rebuilt it ?"

Jessie's speech bubble: “How questions are asked.”

*Let me tell you how I will ask questions, so you know what to expect. They are curious, and about your choices: why two tables, what happens with an empty title, how the second user is kept out, what you would change if you started again. They are never trick questions, and they are never comparisons between people.*

**CLICK**

Appears:

- Never anything that sounds like an exam, and never anything that compares one student with another.

Jessie's speech bubble: “Gently, and curious.”

*If a question feels like an exam, it is my mistake, and you can say so. I will ask gently and be curious.*

## SLIDE 8 · Pick one decision

**ON THE SLIDE**

| If you built | A decision worth explaining |
|---|---|
| the schema | why two tables, and which side holds the foreign key |
| a route | why that status code: 201, 204, 404 or 409 |
| the structure | why createApp({ store }) takes the store as an argument |
| validation | why Zod at the edge, and what the field messages say |
| auth | why a generic login error, and where ownership is checked |
| tests | why a fake store for routes and one real-database test |

*If you wonder which decision to explain, here are ideas matched to what you built. About the schema: why two tables, and where the foreign key lives. About a route: why that status code. About structure: why the app is built from a store. About validation: why check at the edge. About authentication: why a generic login error, and where you check ownership. About tests: why a fake store for routes and one real database test.*

**CLICK**

Appears:

- The point is the why , in your own words. "It is what the tutorial did" is a fine place to start and a better place to leave.

*The point is the why, in your own words. Saying it is what the tutorial did is a fine place to start, and a better place to leave.*

## SLIDE 9 · The S10 · Shipped badge

**ON THE SLIDE**

- It goes to everyone who demonstrates, finished or not .
- It marks that you stood up and showed working, or not quite working, code to the room. That is the actual milestone.
- It is not a grade and has nothing to do with CS534: it lives only in this Discord server.

Jessie's speech bubble: “The Shipped badge!”

*A word about the last badge. It goes to everyone who demonstrates, finished or not. It is not a grade and it has nothing to do with CS five thirty-four: it only exists in this Discord server. What it recognises is that you stood in front of the room and showed working, or almost working, code. That is the real milestone of this series.*

**CLICK**

Appears:

- I award it afterwards with Jessie's /badge command. Jessie never awards it by herself.

Jessie's speech bubble: “For everyone who demonstrates.”

*I give it afterwards, with Jessie's badge command. Jessie never gives it on her own. It is for everyone who shows something.*

## SLIDE 10 · Who goes first?

**ON THE SLIDE**

Jessie's speech bubble: “Demonstration time!”

*Demonstration time!*

**CLICK**

Appears:

- Volunteers!

Jessie's speech bubble: “Volunteers first.”

*Volunteers first, please.*

**CLICK**

Appears:

- Show it running, then one decision. Five minutes each. Everyone else: unmute and cheer.

Jessie's speech bubble: “Timer on the screen.”

*Show it running, then one decision. Five minutes each. And everyone else, please unmute and cheer. The timer is on the screen.*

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

**ON THE SLIDE**

- S1
- Runtime Explorer
- what Node is
- S2
- Loop Reader
- async, the event loop
- S3
- File Handler
- files and streams
- S4
- Wire Protocol
- HTTP from scratch
- S5
- Middleware Hand
- Express, in TypeScript
- S6
- Contract Keeper
- REST, validation, errors
- S7
- Query Writer
- PostgreSQL
- S8
- Gatekeeper
- authentication, JWT
- S9
- Safety Net
- testing with Vitest
- S10
- Shipped
- you showed it

Jessie's speech bubble: “Look what you built!”

*Let us close. Look at what you built over ten sessions. Each session had a badge, and each badge is a milestone with a name. The early ones are about understanding the machine: the runtime, the loop, files, the wire. The middle ones are about building a proper API: middleware, contracts, queries. And the last ones are about trust: authentication and tests. The final badge is today's.*

**CLICK**

Appears:

Jessie's speech bubble: “Runtime Explorer to Safety Net.”

*From the first badge to the ninth, that is a lot of ground.*

**CLICK**

Appears:

Jessie's speech bubble: “Nine badges, nine homeworks.”

*Nine badges, nine homeworks. Each was a small piece of real work.*

**CLICK**

Appears:

Jessie's speech bubble: “And Shipped is today. Congratulations!”

*And Shipped is today's. Congratulations!*

## SLIDE 12 · What you actually learned

**ON THE SLIDE**

| You can now explain | And you built |
|---|---|
| what a runtime is, and what Node adds to V8 | a project with modules, package.json , .env |
| where asynchronous code actually runs | a script that fails gracefully and runs together |
| how files and streams keep memory flat | a store and a streaming line counter |
| how HTTP works under the framework | a server with no framework at all |
| what Express and TypeScript buy you | a typed, structured API |
| what a contract is: validation, errors, CORS, limits | an API that fails the same way every time |
| how data is modelled , and why SQL is parameterized | real tables and real queries |
| how a login is built without fooling yourself | hashing, JWT, ownership |
| how to tell that it still works | tests that run in a second |

*Here is what you can now do, in pairs. On the left, something you can explain. On the right, something you built to prove it. For example, you can explain where asynchronous code actually runs, and you built a script that fails gracefully and runs tasks together. You can explain what a contract is, with validation, errors and limits, and you built an API that fails the same way every time. You can explain how a login is built honestly, and you built hashing, tokens and ownership. Each row is a real skill, with real work behind it.*

## SLIDE 13 · Not backend in fifteen hours

**ON THE SLIDE**

- You did not learn backend development in fifteen hours. Nobody does.
- You learned the models : what a runtime is, where async runs, how HTTP works, how data is modelled, how a login is built honestly, how to tell it still works.
- Those models transfer to Go, to Python, to whatever comes next.

Jessie's speech bubble: “You did not learn backend in fifteen hours.”

*I want to be honest with you. You did not learn backend development in fifteen hours. Nobody does. What you learned is the models: what a runtime is, where asynchronous code runs, how HTTP works, how data is modelled, how a login is built honestly, how to tell that something still works. Those models are not specific to Node. They carry over to other languages and frameworks.*

**CLICK**

Appears:

- They are what makes the next framework take a weekend instead of a semester .

Jessie's speech bubble: “You learned how it works. That transfers!”

*They are what makes the next framework take a weekend instead of a semester. You learned how it works, and that transfers.*

## SLIDE 14 · After today

**ON THE SLIDE**

- The repository stays up. Clone any session-NN tag.
- The chat stays open. Ask questions after the series ends, in the text channels or by tagging @Jessie .
- Thank you for staying through ten sessions of an optional course in the middle of a busy term.

*What happens after today. The repository stays up, and you can clone the state of any session. The chat stays open: ask questions after the series ends, in the text channels or by tagging Jessie. And thank you. Staying through ten sessions of an optional course, in the middle of a busy term, is not a small thing.*

**CLICK**

Appears:

- Numbers fall in an optional course. The few who stay are the reason this was worth doing.

*Numbers fall in an optional course. The few who stay are the reason this was worth doing.*

## SLIDE 15 · Seven directions

**ON THE SLIDE**

| Direction | Why now |
|---|---|
| TypeScript , further | you used the part that pays most |
| Authentication , further | you built the foundation, not a whole system |
| Testing , further | mocks, CI, and measuring what matters |
| ORMs | easy to judge now that you know what they hide |
| Deployment | Docker, CI, logging, monitoring |
| Streams , further | production code uses them for exports, uploads, proxies |
| NestJS and Fastify | structure and speed, when Express stops being enough |

Jessie's speech bubble: “Where to go next.”

*Where to go next. Each of these seven directions matches something you already touched, so you will not start from zero. TypeScript, because you used the part that pays most. Authentication, because you built a foundation and not a whole system. Testing, because there is more to measure than coverage. O R Ms, which are easy to judge now that you know what they hide. Deployment, to put your work online. Streams, which production code uses a lot. And frameworks that give more structure and speed.*

**CLICK**

Appears:

- Nobody is taught anything new today: the full list goes in the text channel, so you can come back to it.

Jessie's speech bubble: “Seven directions. Posted in the text channel.”

*Nobody is taught anything new today. The complete list goes into the text channel, so you can come back to it whenever you want.*

## SLIDE 16 · TypeScript, further

**ON THE SLIDE**

- You already have
- Interfaces, unknown , narrowing, and a schema that gives a type: the part that pays most.
- Next
- generics
- discriminated unions
- satisfies
- building to plain JavaScript with tsc instead of running through tsx , which is what larger teams do

*On TypeScript: you already have the most useful part, interfaces, unknown with narrowing, and schemas that give a type. The next steps are the rest of the type system, and a way to build to plain JavaScript, which is what larger teams do instead of running through the helper tool.*

## SLIDE 17 · Authentication, further

**ON THE SLIDE**

- You already have
- Hashed passwords, signed expiring tokens, ownership in the SQL, a limited login. The correct foundation .
- Next
- refresh tokens , logout and revocation
- password reset by email
- OAuth and "sign in with Google"
- rate limits per account
- helmet for security headers

*On authentication: you have the correct foundation, hashed passwords, signed expiring tokens, ownership, and a limited login. A real product also needs ways to renew and revoke tokens, password reset, signing in through other services, and better protection of the API. Each of these is a project on its own.*

**CLICK**

Appears:

- Read carefully before shipping anything real. For a product, consider a maintained service before writing your own.

*Read carefully before you ship anything real. For a product, consider using a maintained service instead of writing your own.*

## SLIDE 18 · Testing, and ORMs

**ON THE SLIDE**

- Testing, further
- mocking
- test databases in CI
- measuring what matters , not the coverage number
- ORMs
- Prisma and Drizzle .
- Much easier to evaluate now that you know what they hide: the SQL, the pool, the transaction, the schema.

*On testing and O R Ms. In testing, the next topics are replacing parts with mocks, running tests in an automated pipeline, and measuring what matters, rather than the coverage number. O R Ms like Prisma and Drizzle become much easier to evaluate now, because you know what they hide: the SQL, the pool, the transactions, and the schema.*

**CLICK**

Appears:

- Remember: an ORM will faithfully execute your bad schema.

*And remember: an O R M will faithfully execute your bad schema.*

## SLIDE 19 · Ship it, scale it

**ON THE SLIDE**

- Deployment
- Docker , continuous integration, environment configuration, logging and monitoring.
- The short version is take-home material.
- Streams, further
- Object mode, Readable.from , web streams, streaming API responses and uploads .
- You met the idea in sessions 3 and 4.
- NestJS, Fastify
- Structure and speed , when Express stops being enough.

*Three more directions. Deployment: packaging with containers, automated checks on every push, configuration per environment, and logs and monitoring. It is take-home material for you. Streams, in more depth: you met the idea in sessions three and four, and production code uses it for exports, uploads and proxies. And frameworks like NestJS and Fastify, which provide structure and speed when Express stops being enough.*

**CLICK**

Appears:

- Optional: put your API online. Do not start that on the 18th.

*Putting your API online is optional. Please do not start it on the eighteenth.*

## SLIDE 20 · 18 and 19 December

**ON THE SLIDE**

- The series ends today. The CS534 submission is on Saturday the 19th .
- Be honest: that is short. The checklist posted after session 9 is the work , and most of it should already be done.

Jessie's speech bubble: “The two days after.”

*A practical note about the next two days. The series ends today, but the CS five thirty-four submission is on Saturday the nineteenth. Let me be honest: that is short. The checklist that I posted after session nine is the real work, and most of it should already be done.*

**CLICK**

Appears:

- Connecting your frontend to the API is yours to do : the fetch() you write produces exactly the request your server now understands.

Jessie's speech bubble: “The submission is on the 19th.”

*Connecting your frontend to your API is your job. And you already understand it: the request that your frontend sends is exactly the one your server now knows how to receive.*

**CLICK**

Appears:

- Fresh clone, clean folder: install, copy .env.example , set JWT_SECRET , create the database, npm run typecheck , npm test , start. If it does not start there, it will not start anywhere.

*One last advice: try your project from a fresh clone in a clean folder, with the whole list: install, settings, secret, database, checks, start. If it does not start there, it will not start anywhere.*

## SLIDE 21 · Last housekeeping

**ON THE SLIDE**

- git tag session-10 and push: the final state of the demo project.
- The recording is posted, like every session.
- Badges: if you demonstrated, you get S10 · Shipped . If you did not get to, tell me and I will add you.
- The next-steps list is in the text channel.

*A little housekeeping. I will tag the final state of the demo project and push it. The recording will be posted, like for every session. If you demonstrated, you will receive the last badge. If you did not get a chance, tell me and I will add you. And the next steps list is in the text channel.*

**CLICK**

Appears:

- Thank you for ten sessions. Questions after the series ends are always welcome.

*Thank you for ten sessions. Questions after the series are always welcome.*

## SLIDE 22 · You shipped it! Session 10 ✓

**ON THE SLIDE**

- Ten sessions. One API. Congratulations.
- Questions any time: tag @Jessie or the text channel
- Good luck with CS534 on Saturday

*You shipped it! Ten sessions, one API. Congratulations. Ask me anything, any time, in the text channel or by tagging Jessie. And good luck with CS five thirty-four on Saturday.*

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
| Nobody volunteers | Start your own finished session 8 API and show the eight-step demo yourself. It breaks the ice. |
| A student's screen share fails | *"No problem, take a moment. We will come back to you."* Move on. |
| Someone has nothing to show | *"Show us what runs, even a health route."* Count it as a demonstration. |
| Time runs out before everyone | Offer a short follow-up in the text channel or the next day. Everyone still gets the badge. |
| You blank | *"Thank you. Who is next?"* |
