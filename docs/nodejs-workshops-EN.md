# Node.js Fundamentals and Basics of Back-End Development
## Instructor Playbook

| | |
|---|---|
| **Instructor** | George Shanidze |
| **Host course** | CS534 — JavaScript Programming |
| **Host lecturer** | Miranda Makharashvili |
| **Format** | 10 sessions of up to 90 minutes, Tuesdays and Thursdays, 17 November – 17 December 2026, over a Discord voice channel |
| **Project** | Each student builds an API as the back-end of their own CS534 project (CS534 submission: 19 December 2026) |
| **Status** | Optional, no credit, no grades |
| **Semester** | Autumn 2026–2027 |
| **Cohort size** | 5–15 students |
| **Revision** | 14 November 2026: Miranda's validation (nine sessions, 90 minutes, authentication and JWT, unit testing with Jest, extended session 6, collaboration voice channel), then the instructor's changes: streams in session 3, TypeScript from session 5 with Express (run with `tsx`, checked with `tsc`), testing moved to its own session 9 after authentication, and a tenth session for demonstrations (ten sessions in all) |

---

## How this document is organized

This is the **Instructor Playbook**: the private how-to-run-it document for the person teaching. Students never see it. Three things go together:

| File | For | What it is |
|---|---|---|
| `nodejs-workshops-EN.md` / `nodejs-workshops-KA.md` (this file) | The instructor | The playbook: how to run every session |
| `nodejs-syllabus-EN.md` / `nodejs-syllabus-KA.md` | Students and Miranda | The syllabus: what the course covers, the dates, how recognition works |
| `discord-workshop-bot/` and `claude-code-prompt-discord-and-jessie.md` | The instructor | The setup script and bot (Jessie) for the Discord server, and the prompt that updates them for this revision |

**The eight parts of this file**

| Part | What is in it | When you open it |
|---|---|---|
| I. How to run this | The teaching model, the schedule, the shape of a 90-minute session, how to do a live build, the checklist before session 1 | Once, before session 1 |
| II. Environment setup | What students install, the three-command check, and the library versions the demos were checked against | When you write the messages to students: before session 1, after session 4, after session 6, after session 7 |
| III. The project, classwork, and recognition | What every student builds, how it grows, how to give feedback, classwork rules, the badge system | Once, then whenever you give feedback or award a badge |
| IV. The sessions | One chapter per session, with the same headings in every chapter | The evening before each session |
| V. Practical arrangements | Recordings, the shared repository, the collaboration room, priorities, where your role stops | When a situation comes up |
| VI. Agreement with Miranda | What she proposed on 14 November, where it lives in this document, and what is still open | When you write to her |
| VII. The Discord server and the setup bot | Channels, roles, permissions, and what the bot does | When you set up or run the server |
| VIII. Hosting the backend | A short take-home guide: what changes between a laptop and a host, the free options, a checklist | After session 8, when you post it for students |

**Inside a session chapter (Part IV).** Every chapter has the same parts, in this order:

1. **Pinned sentence:** the one line to post and pin in the session's text channel
2. **Objective:** what a student can do afterwards
3. **Review (10 min):** what to do with the previous homework
4. **Concept:** what you explain
5. **Live build:** what you type on screen, step by step, including the scripted failure
6. **Classwork (20 min):** the tasks students do themselves, with the acceptance line
7. **Homework:** what you set, with the **Acceptance** line that earns the badge
8. **Common mistakes, and what to say:** what you will see in the submissions
9. **Official reading:** one to four pages from nodejs.org/learn, optional

The last five minutes of every session are the wrap-up. It has no heading in the chapters; Part I describes it. Session 1 also ends with "After the session". Session 9 is a testing session. Session 10 is demonstrations and nothing else, and its closing has its own shape.

**Three words that recur**

- **Acceptance** is a plain yes-or-no check on a homework. If it is met, the student gets that session's badge. It is not a grade.
- **Scripted failure** is a mistake you make on purpose during the live build, so students see the error and watch you diagnose it.
- **Live build** is you writing code while students follow; **classwork** is students doing the work themselves while you stay available.

**Looking for something?**

| I want to | Go to |
|---|---|
| Know what to do before session 1 | Part I, "Before session 1" |
| Send students the setup instructions | Part II |
| Prepare tomorrow's session | The session's chapter in Part IV |
| Know what to say about a common error | "Common mistakes, and what to say" in that chapter |
| Give feedback on homework | Part III, "Homework: how to give feedback" |
| Award a badge | Part III (the rules) and Part VII (the reaction and the bot) |
| See what Miranda proposed and what is still open | Part VI |
| Help students put their API online | Part VIII |
| Set up or fix the Discord server | Part VII |

If you read only a little before session 1, read Part I through "Before session 1", then the chapter for session 1.

---

# Part I — How to run this

## The teaching model

Fifteen hours is not enough to teach backend development. It is enough to do two things well: build accurate mental models, and get every student to one working, tested, authenticated API they can explain.

Everything in this document follows from that constraint.

**The live build is the course.** From session 4 onward you build one API on screen, one layer per session, while students follow along building the same structure for their own CS534 project. The demo is not an illustration of the lesson — it *is* the lesson, and it is also their project. This is why the homework can stay light: the hard work happens in the room, with you unblocking people in real time.

**Ninety minutes is the ceiling, not the target.** Miranda set it. Optional courses die on friction, and ninety minutes is already a long time to hold attention on a screen, so the plan has a fixed shape (below) and a few built-in pauses. If a session finishes early, let it. Never fill the time because it is there.

**Light homework by design.** Between 45 minutes and an hour, always a small variation on what you just built live, because there are only two days between sessions. A four-hour assignment in an optional course is a resignation letter you hand your students.

**TypeScript starts with Express, in session 5.** Sessions 1 to 4 are plain JavaScript. In session 5 the project turns into TypeScript and Express is written in it from the first line. That is two new things in one session, so the session is built to carry it: five TypeScript ideas in the first ten minutes, the first live step converts a file students wrote themselves (`store.js`), and the extras of Express are the first thing to cut. `tsx` runs the code, `tsc --noEmit` checks it, and `ts-node` is not used.

**Testing comes after the code it protects.** Jest arrives in session 9, once authentication exists, because by then there is something worth protecting: a login that must keep working and rules about who may see what. Until then students check their work by hand in Thunder Client and with `npm run typecheck`, and the code is written to be testable (a store passed in, `listen` kept out of `app.ts`) so that session 9 is quick. Session 9 teaches unit tests and integration tests together, on the student's own API.

**nodejs.org/learn is the reading list.** The official Node.js Learn site is maintained by the Node.js project, it is free, and it covers the runtime topics of sessions 1 to 5 well. Each chapter in Part IV ends with the pages that match it. Nothing is homework and no textbook is needed. Where this playbook and the official pages differ, the official pages win, and Part IV already follows them (for example on `NODE_ENV`, in session 6).

**Attrition is normal.** You will lose people. Sessions 1–3 stand alone (the runtime, async, files and streams) so that anyone who attends only those still leaves with something real. Do not chase anyone, do not ask for explanations, do not take it personally.

## The schedule

| Session | Date | Topic |
|---|---|---|
| 1 | Tue 17 Nov | What Node.js Actually Is, and How a Project Is Put Together |
| 2 | Thu 19 Nov | Async, and Where It Actually Runs |
| 3 | Tue 24 Nov | Files and Streams |
| 4 | Thu 26 Nov | HTTP From Scratch |
| 5 | Tue 1 Dec | Express, in TypeScript |
| 6 | Thu 3 Dec | REST Design, Validation, Errors, and API Safety (Zod, regex, CORS, rate limiting) |
| 7 | Tue 8 Dec | PostgreSQL and Real Persistence |
| 8 | Thu 10 Dec | Authentication and JWT |
| 9 | Tue 15 Dec | Testing with Jest |
| 10 | Thu 17 Dec | Demonstrations |
| — | Sat 19 Dec | CS534 project submission (not part of this series) |

Ten sessions in four weeks and a few days, with the API existing well before the CS534 submission. Four things shape the plan.

**Two days between sessions, not seven.** The review block works on homework from two days ago, which is fresher but leaves you less time to read it. Homework is sized for that gap, and from session 4 onward it is the student's own project, time they would spend on CS534 anyway. A student's total load is about 15 hours in the room plus about 9 hours of homework, roughly five and a half hours a week over a little more than four weeks. Say so in the announcement instead of letting people find out.

**The API is usable after session 5.** A TypeScript Express API with one resource, saving its data to a JSON file with the `fs` code from session 3, is enough for a student to start connecting a frontend on 1 December. PostgreSQL arrives on 8 December and replaces the storage underneath without changing a route. Login arrives on 10 December. Tell students this order, because it keeps frontend work from waiting on the back-end.

**Authentication comes last on purpose.** It needs a database (users), validation (registration), error handling (401 and 403), rate limiting (login attempts) and CORS (the `Authorization` header). Sessions 5 to 7 are what make session 8 possible, and session 8 is where students see why those layers exist.

**Two days remain after the last session.** The tenth session is a demonstration, so teaching still ends on 15 December, but the demonstration is on 17 December and the CS534 submission is on the 19th. The checklist posted after session 9 is therefore the real deadline: students should have a working project before the demonstration, and 18–19 December is for polish. See the end of session 10, and Part VI.

## Session anatomy

Every session runs the same shape, so students can predict it by session 3.

| Minutes | Block | Purpose |
|---|---|---|
| 0–10 | **Review** | Last session's homework, common mistakes, questions |
| 10–65 | **Concept and live build** | Explanation and building, interleaved. Concept first (20–25 min), then the live build (30–35 min) |
| 65–85 | **Classwork** | Students do the work themselves, with help available |
| 85–90 | **Wrap-up** | Set the homework, post the pinned sentence, name next session's topic, push the tagged code |

Take a two-minute pause at about the 45-minute mark: stop talking, let people stretch and catch up, and ask for questions in the text channel. It is the cheapest thing you can do for a ninety-minute session.

**The review block is not a formality.** It is where most of the actual teaching happens. Open with a mistake several people made, put the broken code on screen, and fix it together. Never name whose code it is. "Three of you hit this, and it's a good mistake" is the right framing — it makes errors public property rather than private shame.

**The concept block should have one diagram and one sentence you want remembered.** Say it, then post it in the session's text channel and pin it — it should stay visible for the whole session the same way it would on a board.

**The live build block is where you must go slowly.** Instinct says speed up when time is short. Resist it. Better to build half of what you planned properly than all of it too fast to follow. Each chapter marks which steps to say instead of show when time runs out.

**The classwork block is the one thing you do not demonstrate.** You just finished showing them something; now they do a bounded version of it themselves, live, voice channel open, while you circulate in the text channel answering whoever is stuck. Twenty minutes is enough for two small tasks, and exactly enough to find out, in the room, who followed the live build and who only watched it. That difference is worth knowing before homework, not after. Each session below specifies the tasks; keep them small enough that most students finish, and say the acceptance out loud before they start so nobody is guessing what "done" means.

**The wrap-up is short on purpose.** Say the homework and its acceptance line out loud once, post it, say what the next session is about in one sentence, and stop. Students who feel the session overrunning stop attending.

## How to run a live build

This is the skill the whole series depends on, so it is worth being deliberate about.

**Type everything. Never paste.** Pasting a block of code teaches nothing. Typing it — with pauses, with narration, with the occasional typo — shows the order in which a real developer thinks. Students learn the sequence, not just the result.

**Narrate your reasoning, not your keystrokes.** Not "now I type `app.get`". Instead: "I need this to answer only GET requests, so I reach for `app.get` — and the first argument is the path it should match."

**Break things on purpose, at least once per session.** Every session below has a scripted failure. Run it, let the error appear, read it out loud, and diagnose it in front of everyone. Watching someone competent read a stack trace calmly is one of the most useful things a beginner can see, and almost nobody teaches it explicitly.

**Let real mistakes stand.** When you make an unplanned typo, do not quietly fix it — say "good, this is useful" and debug it live. These moments are worth more than the planned material.

**Font size 18 or larger on your shared screen.** Check how it looks scaled down on a laptop before you start — a student squinting at a shrunk window is your back row now. A student who cannot read the screen is a student who has left.

**Say the shape before you write it.** "We're going to write three things: a route, a handler, and a response." Then write them. People follow code far better when they know how many pieces are coming.

**Run the checks in front of them.** From session 5 on, whenever you change something, run `npm run typecheck` before you say it works, and from session 9 `npm test` as well. It models the habit more effectively than any lecture on testing.

**Commit and push at the end of every session,** tagged by session. Say out loud that you are doing it. A student who falls behind needs a known-good starting point, not a transcript.

## Before session 1 — preparation checklist

Session 1 is on Tuesday 17 November, three days from now. Two things cannot slip: the announcement with the setup guide, and a rehearsed session 1.

**Saturday 14 – Sunday 15 November**

- Confirm the time of day with Miranda (whatever creates least friction with CS534 labs). Her validation is done; the time slot is the one thing still open from the arrangement. No room is needed — sessions run over a Discord voice channel, with screen share for the live build.
- Update the Discord server and Jessie with the changes of this revision (ten sessions, new badges, the collaboration voice channel). Part VII lists them, and `claude-code-prompt-discord-and-jessie.md` is the prompt for making them. Check `#start-here` and `#verify` as a student would see them.
- Create the shared repository. Public. A `README` explaining what this is.

**Sunday 15 – Monday 16 November**

- Send the announcement, through Miranda or whichever channel she prefers. Framed as optional, unrelated to grades, with the dates, the roughly five hours a week, and the invite link. Attach the setup guide (Part II) and the verification script.
- Build the entire session 1 live demo yourself, start to finish, timed. Whatever you think it takes, it takes longer.
- Test your recording setup. Record yourself for five minutes and watch it back — check that the code is readable.
- Prepare the session 1 fallback: at least two students will arrive with no working Node. Have a plan (pair them with someone, or a browser-based sandbox) so they are not spectators.

**Before every session during the series**

- Run the live build yourself, the evening before. Every time, without exception. With two sessions a week there is no slack, and a demo that fails on screen because you did not rehearse it costs you more than the hour it would have taken.
- Read the submitted homework. Note the two or three most common mistakes — those open the next session.
- Push the tagged code and the recording the same evening.

---

# Part II — Environment setup

Send this to students **before session 1**. Setup during the session eats the time and teaches nothing.

## What to install

**1. Node.js (via a version manager)**

Not from the system package manager. Version managers avoid the permission problems that appear a month later.

- macOS/Linux: `fnm` or `nvm`
- Windows: `fnm` or `nvm-windows`

Then install the current LTS release (Node 24 or 26; Jest needs a version that can strip TypeScript types, which every release from 22.18 on can) and confirm:

```
node -v
npm -v
```

**2. A code editor**

VS Code, because the API client below is a VS Code extension. A student on another editor can use `curl` instead.

**3. An API client**

For testing APIs without a frontend. The course uses **Thunder Client**, a VS Code extension, so students stay in one window and you can read their screen shares easily. `curl` (already installed on macOS/Linux) is the terminal variant and gives the same results; every command in this playbook works either way.

Two things to know, both checked on Thunder Client's pricing page on 14 November 2026. The free plan is restricted to non-commercial use, which covers a student workshop. It also has no saved collections or environments, so each request is built by hand, and in session 8 the token is pasted into the `Authorization` header (the value is `Bearer <token>`). If the plan changes, `curl` still works and a student can switch to Bruno or Postman without losing anything.

**4. Git and a GitHub account**

Homework is submitted as a repository.

**5. PostgreSQL — session 7 only**

Do not ask for this before session 1. Send it as a separate message after session 6 (Thursday 3 December), so people install it when they need it, with five days to spare. Either a local install or a free hosted database (Neon or Supabase) works.

**6. A pre-flight for session 5 — after session 4**

Send a short message after session 4 (Thursday 26 November): "In your project folder, run `npm install -D typescript tsx @types/node` once, today. If it prints an error, post it in the text channel." `tsx` downloads a small platform-specific binary, and a network that blocks it is better discovered two days early than at the start of a live build.

**7. A pre-flight for session 8 — after session 7**

Send a short message after session 7 (Tuesday 8 December): "In your project folder, run `npm install argon2 jsonwebtoken` and `npm install -D @types/jsonwebtoken` once, today. If it prints an error, post it in the text channel." `argon2` ships prebuilt binaries for the usual platforms, but a native package is the one thing that can fail on a laptop, and you want to find out two days early. The fallback is `bcryptjs`, which is pure JavaScript and installs everywhere; the lesson is identical.

Nothing needs installing for Jest in advance. It arrives through `npm install` in session 9.

**8. Hosting accounts — optional, after session 8**

Students who want to put their API online need an account with a host and a hosted PostgreSQL database. Send the link to Part VIII's student guide after session 8 (Thursday 10 December). Nothing in the series depends on it.

## Verification script

Ask students to run this before session 1 and report failures in the Discord text channel:

```
node -v
npm -v
git --version
```

If all three print a version, they are ready.

## Library versions the demos were checked against

These were installed and exercised in a throwaway project on 14 November 2026. Use the same major versions in your live builds, and tell students to install the current release (which will normally match).

| Library | Version checked | Why it matters |
|---|---|---|
| Express | 5.x | `npm install express` now gives Express 5. A rejected promise or an error thrown inside an `async` handler reaches the error middleware by itself. Many tutorials still show Express 4, where it did not, and teach a wrapper function for it |
| Zod | 4.x | `z.flattenError(error).fieldErrors` gives field-level messages; a regex rule takes a custom message as its second argument |
| Jest | 30.x | Works with ES modules only through `node --experimental-vm-modules node_modules/jest/bin/jest.js`. It prints an `ExperimentalWarning`; tell students that is normal. TypeScript tests run with no `ts-jest` and no Babel: with `transform: {}` and `extensionsToTreatAsEsm: [".ts"]` in `jest.config.js`, Jest uses Node's own type stripping (checked on Node 22.23 with Jest 30.5) |
| TypeScript | 7.x (checked with 7.0.2) | Used only as `tsc --noEmit`, the checker. Node's TypeScript page recommends TypeScript 5.8 or newer for the options used here |
| `tsx` | 4.x | Runs and watches `.ts` files (`tsx src/server.ts`, `tsx watch ...`), and forwards Node flags such as `--env-file`. It does **not** type-check; nodejs.org's own page says to check with `tsc` first |
| `@types/express`, `@types/node`, `@types/cors`, `@types/pg`, `@types/jsonwebtoken`, `@types/supertest` | current | Dev dependencies. `zod` and `express-rate-limit` ship their own types |
| `supertest` | 7.x | Lets tests call an Express app without opening a port |
| `express-rate-limit` | 8.x | Sends `RateLimit` and `Retry-After` headers and a `429` status once the limit is hit |
| `cors` | 2.x | Replies with the one allowed origin you configure; the browser does the comparing |
| `jsonwebtoken` | 9.x | Pin `algorithms: ["HS256"]` on `verify` |
| `argon2` | 0.4x | Produces `$argon2id$...` hashes; about 0.1 s per hash on a laptop |
| `pg` | 8.x | |

## The TypeScript files the shared repository carries

Put `tsconfig.json` and the scripts in the repository before session 5, and `jest.config.js` and the `test` script before session 9; say where they are in the announcement.

`tsconfig.json`:

```json
{
  "compilerOptions": {
    "target": "es2022",
    "module": "esnext",
    "moduleResolution": "bundler",
    "strict": true,
    "noEmit": true,
    "skipLibCheck": true,
    "erasableSyntaxOnly": true,
    "verbatimModuleSyntax": true,
    "types": ["node"]
  },
  "include": ["src"]
}
```

`jest.config.js`:

```js
export default {
  transform: {},
  extensionsToTreatAsEsm: [".ts"],
};
```

The `scripts` in `package.json`:

| Script | Command | Used for |
|---|---|---|
| `dev` | `tsx watch --env-file=.env src/server.ts` | Working on the API |
| `start` | `tsx src/server.ts` | The host (Part VIII) |
| `typecheck` | `tsc --noEmit` | The check `tsx` does not do |
| `test` | `node --experimental-vm-modules node_modules/jest/bin/jest.js` | Jest (added in session 9) |

I ran this exact combination on 14 November 2026 against a small Express 5 app with Zod, supertest and a fake store: `tsx` started it and watched it, `--env-file` was honoured, `tsc --noEmit` passed and caught a deliberate type error, and Jest ran the `.ts` tests. `erasableSyntaxOnly` is there from session 5 because Jest, in session 9, strips types the way Node does and Node refuses `enum`, `namespace` and parameter properties; with the option on, `tsc` flags them before a test does. `verbatimModuleSyntax` is there for the same reason: type-only imports must say `import type`.

## Expect failures anyway

Two or three people will arrive with something broken regardless. Plan for it: pair them with a working neighbour for session 1, then fix it properly in the ten minutes after the session. Never spend the shared session debugging one machine.

---

# Part III — The project, classwork, and recognition

## What each student builds

One small REST API, built incrementally from session 4 onward: **the backend of the student's own CS534 project.**

**Subject: the CS534 project itself**, wherever it has data worth storing (a tracker, a catalogue, a log, a list of anything), with one hard constraint — it names **one main resource and one related resource**, which means two domain tables. Session 8 adds a `users` table, so the finished API has three tables. Enforce this. A student who picks something ambitious will not finish, and an unfinished project teaches less than a small complete one. A student whose CS534 project has no natural data picks any small subject instead.

Suggested subjects: a book tracker (books, authors), a workout log (workouts, exercises), a recipe box (recipes, ingredients), a film watchlist (films, reviews), a task list (tasks, projects).

**The structure is the same for everyone**, which is what makes your single live demo transferable:

- One main resource with full CRUD: `GET` list, `GET` one, `POST`, `PATCH`, `DELETE`
- One related resource, properly joined
- TypeScript from session 5 on: `npm run typecheck` passes, no `any` to hide an error
- Input validation on every write, including at least one field checked with a regular expression
- Consistent error responses with correct status codes
- Rate limiting, and CORS for the origin of the student's frontend
- Persistence: a JSON file through session 6, PostgreSQL from session 7 (parameterized queries only)
- Registration, login with a hashed password, JWT-protected writes, and a rule that users change only their own records (session 8)
- Jest tests, from session 9: for the validation, the auth helpers, and a few requests to the whole API
- A README with an endpoint table and instructions to run it

**The frontend is the student's CS534 project.** Connecting the two is the student's own work. Session 6 covers the thing that blocks almost everyone the first time a browser talks to their API (CORS), session 8 covers sending the token from the frontend, and the days between sessions, plus 18–19 December, are for the rest. A student with no frontend yet tests with Thunder Client (or `curl`).

## How it accumulates

| Session | Date | What gets added |
|---|---|---|
| 1 | Tue 17 Nov | An npm project with ES modules, a `.gitignore`, and a first script |
| 3 | Tue 24 Nov | A short project brief (homework): which CS534 project, which two resources. Plus `src/store.js` over a JSON file, and a small streaming line counter |
| 4 | Thu 26 Nov | A raw `http` server — throwaway, but they understand what Express replaces |
| 5 | Tue 1 Dec | Express skeleton in TypeScript, in the `createApp` shape (`src/app.ts`, `src/server.ts`, `src/store.ts`), one resource saved to a JSON file — a frontend can start calling it |
| 6 | Thu 3 Dec | Validation with Zod (the schema also gives the type) and a regex, error handling, correct status codes, CORS, rate limiting |
| 7 | Tue 8 Dec | PostgreSQL replaces the JSON file — real schema, safe concurrent writes |
| 8 | Thu 10 Dec | Users, login, JWT, ownership rules |
| 9 | Tue 15 Dec | Jest tests for the validation, the auth helpers and the whole API |
| 10 | Thu 17 Dec | Demonstration |
| — | 18–19 Dec | Final integration with the CS534 frontend, in the students' own time |

By session 9, a student who attended and did the light homework has a working, authenticated API, and by the end of that session a tested one. Not because they did heavy solo work, but because ten sessions accumulated into one.

## Homework: how to give feedback

Individual written comments where time allows. With ten students and one-hour assignments this is roughly forty minutes per session, and with two sessions a week it is the heaviest part of this schedule for you. Protect your time: write comments on the three or four submissions that show the most useful mistake, give the rest a ✅ and a single line, and let the review block carry the common cases in public. This is still where most of your teaching happens.

**Comment on two things and stop.** One thing that is right, one thing to fix. More than that is not read.

**Address recurring mistakes publicly, individual mistakes privately.** If five people made the same error, it opens the next session. If one person did something unusual, message them.

**Never compare students to each other**, in either direction.

## Classwork, in general

Classwork is the twenty minutes at the end of each session where students do a small, specific piece of what you just built — themselves, live, with you still in the voice channel. It is not a quiz and it is not graded. It exists because a live build looks clear to everyone watching it and feels completely different the moment you have to type the next line yourself. Twenty minutes surfaces that gap while you are still in the room to close it.

Keep three things true every session:

- **State the tasks and the acceptance before anyone starts.** One or two sentences each. If it takes longer to explain than to do, it is the wrong task.
- **Stay reachable, do not hover.** Open the floor in the text channel for questions; do not call on people one by one — that turns a safe twenty minutes into an exam.
- **Do not collect it, do not score it.** A show of hands or a one-line "done" in the text channel is enough. The value is in the doing, not in a record of who did it.

Students may also use the collaboration voice channel (Part V) during classwork, with you still in the main channel. Pairing on classwork is welcome.

## Assessment and recognition — the honest version of grading

This series carries no grade, no credit, and no effect on CS534 — that is a fixed term of the arrangement with Miranda, and nothing below changes it. But "no grades" is not the same as "no feedback," and a cohort that gets zero signal on where it stands tends to quietly stop showing up. What replaces grading is smaller, visible, and deliberately low-stakes.

**Per-session badges, not scores.** Sessions 1 to 9 each have one acceptance line in their homework section — a plain, binary check ("the function runs faster and the README names the mechanism," for instance). A student who meets it gets a badge: a Discord role tied to that session, applied as soon as you have read the submission. Nine acceptance badges, plus one closing role — **S10 · Shipped** — given to everyone who demonstrates in session 10, finished or not. Badges accumulate; none can be lost once given, and none are required to continue attending.

**Public, but never ranked.** Badge roles show up next to a student's name in the server, the same way any Discord role does. There is no leaderboard, no visible count, no "most badges" anything. Visibility is the point — it is a small, pleasant marker of progress — ranking is not, and ranking is exactly what turns an optional workshop competitive and starts the attrition you are trying to avoid.

**A badge is evidence of acceptance criteria met, not of quality.** Do not hold a badge back to signal that the work could have been better — that is what your two-things-and-stop written feedback is for. The badge answers one question only: did this land. Keep those two signals separate, or the badge quietly becomes the grade you were told not to give.

**Nobody fails.** There is no minimum badge count, no removal from the server, no consequence for missing sessions or skipping homework for a CS534 deadline. A student with two badges who shows up to session 10 still gets to demo and still gets **Shipped** if they demo. The badges measure engagement for the student's own benefit — a visible "yes, I did that" — not a bar anyone has to clear.

**This is also the automation layer.** Each badge is a Discord role, which means the setup described later in this document can assign them automatically once you approve a submission — see Part VII. The grading-shaped problem and the bot's role-management feature are the same piece of infrastructure, built once.

---

# Part IV — The sessions

---

## Session 1 (Tue 17 Nov) — What Node.js Actually Is, and How a Project Is Put Together

**One sentence to pin in the text channel:** *JavaScript is a language; the runtime decides what it can touch.*

**Objective.** Students understand that JavaScript was never a browser feature, that Node gives the same language a completely different set of powers, and how a Node project is laid out: modules, `package.json`, npm.

### Review (10 min)

No homework yet. Use this time for:

- Who you are, briefly. Your actual company experience is the credential that matters here, not your year of study.
- What this is: ten optional sessions of up to ninety minutes, no grades, no attendance, no effect on CS534.
- **Say plainly that CS534 comes first.** If they have to choose, they choose CS534. Meaning it makes the rest of the series easier.
- What they will have by session 10: a working, tested API with login that they can explain and put on GitHub.
- The two voice channels: this one for sessions, and the collaboration room for working together any time. Say that you are not in the collaboration room.
- Environment check — who is broken, pair them up.

### Concept (20 min)

**Engine versus runtime.** V8 parses and executes JavaScript. That is all it does. It cannot open a file or listen on a port — it has no concept that such things exist. A *runtime* wraps an engine and hands it the outside world.

The engines worth naming: **V8** (Chrome, Node), **SpiderMonkey** (Firefox), **JavaScriptCore** (Safari, Bun).

The runtimes: **Node.js** (V8 + libuv, the incumbent, enormous ecosystem). **Deno** and **Bun** get a sentence each — newer, differently compromised, not better simply by being newer.

**What disappears on a server:** `document`, `window`, the DOM, `alert`, `localStorage`. Every browser habit that assumed a page is now a runtime error.

**What appears:** a filesystem, `process` (arguments, environment variables, exit codes), and a network socket you can *listen on* rather than only call out to.

**The framing to land:** same language, different standard library, different threat model. In the browser your code is a guest on a stranger's machine and is sandboxed accordingly. On the server it owns the machine.

*Diagram: two boxes, "Browser" and "Node.js", both containing "V8", with different surrounding APIs listed underneath each.*

**ES Modules.** `import`/`export`, and `"type": "module"` in `package.json` to switch them on. **CommonJS** (`require`) gets two minutes because half the ecosystem still uses it and they will meet it immediately.

> *Note the overlap:* CS534 covers modules in lectures 14–15. Node needs them now. Say this out loud — "you'll see this again from a different angle" — so nobody thinks they are being taught the same thing twice by accident.

**`package.json` and npm.** What each field does. `dependencies` versus `devDependencies` (the second one matters from session 5). Scripts. What actually lands in `node_modules`, why the folder is enormous, and why `package-lock.json` is committed and `node_modules` is not.

**Configuration lives in the environment.** `process.env` holds values the program is started with. A `.env` file keeps them in one place, `node --env-file=.env` loads it, and the file never enters Git: a `.env.example` with the names and no values is committed instead. Sessions 5, 7 and 8 read the port, the database address and the token secret this way, so it is worth ten minutes now, while the `process` object is already on screen.

**Dependencies are a decision.** Installed code runs with your permissions. Adding a package for a three-line function is a bad trade. Mention `left-pad` briefly.

### Live build (35 min)

1. **The same snippet in three places.** Write a three-line script that logs `typeof window`, `typeof document`, `typeof process`. Run it in the browser console. Run it with `node`. The output difference is the entire session in one screen.
2. **`node -p "process.versions"`** — the whole stack visible at once. Point at the V8 version and the libuv version; say you will come back to libuv on Thursday.
3. **Install Node via a version manager**, live, for anyone still broken. Explain why not the system package manager.
4. **The REPL.** Open `node`, do arithmetic, define a function. Then move the same code into a file and run it. The point: a file, not a page.
5. **`process` in practice.** `process.argv` (index 0 is the Node binary, 1 is the script, user arguments start at 2), `process.exit(1)`, and `console.error` writing to a different pipe than `console.log`. Then `process.env.GREETING`: show `undefined` when it is missing, put it in a `.env` file, and run with `node --env-file=.env`.
6. **Make it a project.** `npm init -y`, set `"type": "module"`, add a `start` script, split a `greet` function into its own file with `export`, import it. Run with `npm start -- Nino`, and with `node --watch` so it restarts on save.
7. **Scripted failure:** change `"type": "module"` to `"type": "commonjs"` and run again. Read `SyntaxError: Cannot use import statement outside a module` out loud, then put it back. Two things to say about it. First, on the current LTS releases (Node 24 and 26) a `package.json` with **no** `"type"` field no longer fails: Node notices the `import` and runs the file anyway, with a `MODULE_TYPELESS_PACKAGE_JSON` warning (checked on 26.13), so a student who forgot the field sees a warning, not an error, and you have to write `"commonjs"` yourself to show the error. Second, the mistake students really make is the opposite one: `require` inside a `"type": "module"` project gives `ReferenceError: require is not defined in ES module scope`. Show it in a scratch file, thirty seconds.
8. **Install one small package** and look at what appears: `node_modules`, the lock file, the new line in `package.json`. Then write `.gitignore` with `node_modules` and `.env`, explain each line, and commit a `.env.example` that lists `GREETING` with no value.
9. **Scripted failure:** `console.log(document)`. Let the `ReferenceError` appear. Read it out loud. Say: *this error is the whole lesson.* If time is short, do this one earlier, right after step 1.

If time runs out, say step 8's package install instead of showing it, and write `.gitignore` only.

#### Run sheet: the deck and VS Code, minute by minute

**The deck is the Concept block, not the session.** The 18 slides take about 20 minutes of talking in all. The rest of the 90 minutes is you typing in VS Code (about 35 minutes), students working on their own (20 minutes), the review at the start (10) and the wrap-up (5). The homework slide appears once, near the end, for about two minutes. So the deck never has to fill the time: it appears in short bursts, each one followed by something typed.

| Minutes | You do | Deck slides | VS Code |
|---|---|---|---|
| 0–10 | Welcome, "CS534 comes first", the two voice channels, environment check | 1 Cover, 2 Agenda | Terminal: `node -v`, `npm -v`, `git --version`. Pair up anyone who is broken |
| 10–20 | Engine versus runtime | 3 Is JavaScript a browser feature?, 4 What's inside Node?, 5 Engines and runtimes, 6 What changes on a server | Nothing yet: talk and draw |
| 20–30 | The same code in two places | 7 Predict the output, 8 Ask Node for a document | V1, V2, V3 below |
| 30–43 | `process` | 9 Arguments live in `argv`, 10 Two pipes | V4, V5, V6 |
| 43–45 | **Pause**, two minutes, questions in the text channel | stay on slide 10 | none |
| 45–63 | Make it a project | 11 Two module styles, 12 What's in `package.json`, 13 What goes into Git, 14 Settings live in the environment, 15 Is a package for three lines a good trade? | V7, V8, V9, V10 |
| 63–65 | Set the classwork | 16 Homework (leave it on screen) | none |
| 65–85 | **Classwork**, students type, you watch the text channel | 16 stays up | none |
| 85–90 | Wrap-up: say the homework and acceptance once, name next session | 17 Six myths (skip if short), 18 Checkpoint | `git tag session-01`, push |

If you fall behind, drop slide 17 and V9 first, never V1 to V6.

**What to type, in order.** Make a folder `session-01` and open it in VS Code. Type everything; do not paste. Keep a finished copy in the shared repository under the `session-01` tag for anyone who gets lost. On Windows PowerShell the exit code is `$LASTEXITCODE`; on macOS and Linux it is `echo $?`. Say both once.

**V1. Three lines, two places (3 min).** `three.js`:

```js
console.log(typeof window);
console.log(typeof document);
console.log(typeof process);
```

Run it in the browser console first (`object`, `object`, `undefined`), then `node three.js` (`undefined`, `undefined`, `object`). Leave both outputs on screen. Slide 7 is the moment to ask for predictions before you press Enter.

**V2. The whole stack (1 min).** In the terminal: `node -p "process.versions"`. Point at `v8` and `uv`.

**V3. The error that is the lesson (1 min).** `oops.js` containing `console.log(document)`, then `node oops.js`. Read `ReferenceError: document is not defined` out loud. This is slide 8, so do it right after it.

**V4. The REPL, then a file (3 min).** Type `node`, then `2 + 2`, then `const add = (a, b) => a + b`, then `add(2, 3)`, then Ctrl+C twice. Now the same thing in a file, `add.js`:

```js
const add = (a, b) => a + b;
console.log(add(2, 3));
```

`node add.js`. Say: a file, not a page. While you are here, say that Node came from a version manager (`fnm install --lts`), not from the system package manager.

**V5. `process.argv` (3 min).** `info.js`, first line only:

```js
console.log(process.argv);
```

`node info.js Nino` prints an array of three strings. Point at index 0, 1 and 2. This is slide 9.

**V6. Exit codes and the two pipes (6 min).** Grow `info.js` to:

```js
const name = process.argv[2];

if (!name) {
  console.error("error: name required");
  process.exit(1);
}

console.log(`Hello, ${name}!`);
```

Run `node info.js Nino`, then `node info.js` and check the exit code (`1`). Then redirect the normal output into a file: `node info.js Nino > out.txt` prints nothing on screen and `out.txt` holds the greeting, but `node info.js > out.txt` still prints the error on screen and leaves the file empty, because the message went down the other pipe. (Use `>` only: `2>` behaves differently in Windows PowerShell.) This is slide 10.

**V7. Make it a project (8 min).** Terminal: `npm init -y`. In `package.json` add `"type": "module"` and a start script, so it contains:

```json
{
  "name": "session-01",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "start": "node info.js"
  }
}
```

New file `greet.js`:

```js
export function greet(name, word = "Hello") {
  return `${word}, ${name}!`;
}
```

In `info.js`, add `import { greet } from "./greet.js";` at the top and replace the last line with:

```js
console.log(greet(name));
console.log(`Node ${process.version} · ${process.platform} · ${process.arch}`);
```

Run `npm start -- Nino`, then `node --watch info.js Nino`, change the greeting word in `greet.js`, save, and watch it restart. Ctrl+C. Say what the `--` is for: without it npm swallows the argument.

**V8. The scripted failure (3 min).** Change `"type": "module"` to `"type": "commonjs"`, run `npm start -- Nino`, read `SyntaxError: Cannot use import statement outside a module`, and put the field back. Then make a scratch file `cjs.js` containing `const { greet } = require("./greet.js");` and run `node cjs.js` to show `ReferenceError: require is not defined in ES module scope`, and delete it. Slide 11 is the picture of this.

**V9. A package, and what appears (4 min).** `npm install chalk`. Open `node_modules` (look how big it is), open `package-lock.json` for ten seconds, and point at the new `dependencies` line in `package.json`. Then `npm uninstall chalk`, so the project stays clean. This is slides 12 and 13.

**V10. Settings, and what stays out of Git (6 min).** In `info.js` change the greeting line to `console.log(greet(name, process.env.GREETING));`. Run `node info.js Nino` (still `Hello`, because `GREETING` is missing; `node -p "process.env.GREETING"` shows `undefined`). Create `.env` with one line, `GREETING=Hi`, then run `node --env-file=.env info.js Nino` (`Hi, Nino!`). Change the start script to `"start": "node --env-file=.env info.js"` and run `npm start -- Nino`. Then create `.gitignore` containing the two lines `node_modules` and `.env`, and `.env.example` containing `GREETING=`. Finish with `git init` and `git status` (or `git add -n .`): `node_modules` and `.env` are not in the list, `.env.example` and `package-lock.json` are. This is slide 14. A missing file stops `--env-file` with `not found`; newer Node versions also have `--env-file-if-exists`, which carries on without it. Mention it once and move on.

At the end of V10 the folder holds `info.js`, `greet.js`, `package.json`, `package-lock.json`, `.gitignore`, `.env.example` (and your own `.env`). That is exactly the homework project, so tell the class that.

### Classwork (20 min)

State the acceptance before they start, then go quiet in the voice channel and watch the text channel.

1. **Extend `info.js`.** Print `process.cwd()` and `process.pid` as well. Acceptance: running it prints four facts about the process, not three.
2. **Move the greeting into its own module.** `greet.js` exports a function; `info.js` imports it; `npm start -- Nino` still works. Acceptance: the greeting code is no longer in `info.js`, and the `start` script is in `package.json`.

Most will finish both in under fifteen minutes; use the rest to unstick whoever is not done.

### Homework (~45 min)

Make an npm project, `info`, with `"type": "module"`, a `start` script and a `.gitignore`. In it, `info.js` and `greet.js` such that `info.js`:

- Prints the Node version, platform, and CPU architecture from `process`
- Takes a name as a command-line argument and greets it using the function from `greet.js`, with the greeting word (`GREETING`, default `Hello`) read from the environment through `.env`
- Exits with code 1 and a message on stderr if no name was given

Push it to a repository. That repository is used for the rest of the series.

**Acceptance:** `npm start -- Nino` prints a greeting; `npm start` prints an error and `echo $?` shows 1; `package.json` has `"type": "module"` and a `start` script; `node_modules` is not in the repository; `.env` is not in the repository and `.env.example` is.

### Common mistakes, and what to say

- **"V8 is Node."** They are different things; one contains the other. Worth correcting immediately every time.
- **`process.argv[0]`** is the Node binary, `[1]` is the script path, user arguments start at `[2]`. Everyone hits this once.
- **`console.log` for errors.** Introduce `console.error` now — stdout and stderr are different pipes and it matters later.
- **Reaching for `document`.** Habit. It fades by session 3.
- **Committing `node_modules`.** Happens every single time. Check repositories after this session and message anyone who did.
- **Committing `.env`.** The same check, and a more serious mistake; if a real secret was in it, say that it has to be treated as leaked, even in a private repository.
- **Not committing `package-lock.json`** — the opposite error, equally common.
- **Mixing the two module styles.** `require` in a `"type": "module"` project (`require is not defined in ES module scope`), or `import` in a project that says `"commonjs"` (the scripted failure). A missing `"type"` field only prints a warning on Node 24 and 26, but older Node versions fail on it, so tell students to set the field.
- **Forgetting the `--` in `npm start -- Nino`.** Without it, npm swallows the argument.


### Official reading

Optional, from the official Node.js Learn site. Post the links in the session's text channel; nobody is required to read them.

- [Introduction to Node.js](https://nodejs.org/learn/getting-started/introduction-to-nodejs)
- [Differences between Node.js and the Browser](https://nodejs.org/learn/getting-started/differences-between-nodejs-and-the-browser)
- [An introduction to the npm package manager](https://nodejs.org/learn/getting-started/an-introduction-to-the-npm-package-manager)
- [Run Node.js scripts from the command line](https://nodejs.org/learn/command-line/run-nodejs-scripts-from-the-command-line)
- [How to read environment variables from Node.js](https://nodejs.org/learn/command-line/how-to-read-environment-variables-from-nodejs)

### After the session

- Push `session-01` tag with the demo code.
- Post the recording and the homework spec in the chat.
- Fix broken environments individually.

---

## Session 2 (Thu 19 Nov) — Async, and Where It Actually Runs

**One sentence to pin in the text channel:** *One thread, thousands of users — because nobody waits.*

> **This is the session that justifies the series.** CS534 teaches students how to *write* `async`/`await`. Almost nothing teaches them where it runs. Put your best preparation here.

**Objective.** Students can explain how a single-threaded runtime serves many users at once, can predict the output order of mixed synchronous and asynchronous code, and can run independent async work in parallel without losing track of failures.

### Review (10 min)

Homework review. Expect: `process.argv` index confusion, missing error handling for the no-argument case, and `import` errors from a missing `"type": "module"`. Put one anonymised version on screen and fix it together. Check repositories for `node_modules`.

### Concept (20 min)

**Recap, five minutes, not more.** Callbacks → Promises → `async`/`await`. They have seen this in CS534 or are seeing it now. You are confirming, not teaching. Show the same operation written all three ways, side by side, and move on.

**The problem.** I/O is roughly a million times slower than CPU. A server that waits for a database does nothing else during that time. In the browser, blocking freezes one tab; on a server it freezes every user simultaneously. The stakes are different.

**The event loop.** Keep it at a useful level of detail, not an exhaustive one. The loop takes callbacks from queues and runs them, forever: timers, then I/O callbacks, then `setImmediate`, then close handlers.

**Microtasks jump the queue.** Promise callbacks drain *completely* between every phase. This is why `Promise.resolve().then()` always beats `setTimeout(fn, 0)`, regardless of which was scheduled first. `process.nextTick` jumps even further ahead; name it, say you will rarely need it, and move on.

**"Single-threaded" is a half-truth.** libuv keeps a thread pool for file and crypto work. Network I/O is handled by the operating system, not by threads.

**Blocking the loop** — the central operational hazard of Node. A tight synchronous loop over a million items stops the entire server, including every other user's request. `await` was never the problem. CPU work is.

**Running things together, and failing together.** `Promise.all` starts independent work at once and rejects as soon as one of them does. `Promise.allSettled` waits for all and reports each outcome. `Promise.race` takes the first to finish, which is how a timeout is built. The choice is a decision about what a failure should mean.

**Errors in async code.** `try`/`catch` works around `await`. A rejected promise that nobody handles crashes the process in current Node versions, so an unhandled rejection is a crash, not a warning.

*Diagram: the loop as a circle with the phases marked, and the microtask queue drawn as a small box that empties between every step.*

### Live build (35 min)

1. **The ordering puzzle.** A file with a synchronous log, `setTimeout(fn, 0)`, and `Promise.resolve().then()`. **Collect predictions from the room before running it.** Most will be wrong. Then run it and explain each position using the diagram. This is the highest-value five minutes in the series.
2. **Two HTTP handlers**, one blocking and one not. Hit both with two concurrent requests. The blocking one makes the second request wait; the async one interleaves. Visible, undeniable. Do not explain the server yet; say that Thursday you build one from nothing.
3. **Scripted failure:** add a heavy synchronous `for` loop to an async handler. Watch it poison every other request. Say clearly: this is how a Node server dies in production.
4. **Sequential by accident.** Five fake tasks, each a promise that resolves after one second. `await` them in a loop: five seconds. Then `Promise.all`: one second. Time both with `console.time`.
5. **When one of them fails.** Make one task reject. `Promise.all` rejects immediately and the other four results are lost. `Promise.allSettled` reports all five. Ask the room which one they want and why.
6. **A timeout with `Promise.race`.** Race a slow task against a rejecting timer. About five lines.
7. **Scripted failure:** a promise that rejects with no handler. Watch the process exit with an error. Say: *no `catch` is not "ignore it", it is "crash".* If time is short, say this step instead of showing it.

#### Run sheet: minute by minute

The deck for this session is still a stub, so the "Talk" column says what a slide or a drawing would cover. The finished code is in `docs/demo/s02`. Type everything; do not paste. Make a folder `session-02` with a `package.json` that has `"type": "module"`, and open it in VS Code.

| Minutes | You do | Talk | VS Code |
|---|---|---|---|
| 0–10 | Review: put one anonymised broken homework on screen and fix it together. Check repositories for `node_modules` and `.env` | the common mistakes from session 1 | the student's repo |
| 10–30 | Concept | the recap in five minutes (V0), why I/O is the problem, the event loop diagram, microtasks, the thread pool, blocking, `all`/`allSettled`/`race` | V0 only |
| 30–36 | The ordering puzzle | collect predictions first | V1 |
| 36–43 | Two handlers | | V2 |
| 43–45 | **Pause**, two minutes | | none |
| 45–49 | The loop poisoned | | V3 |
| 49–54 | Sequential by accident | | V4 |
| 54–59 | When one of them fails | | V5 |
| 59–62 | A timeout with `race` | | V6 |
| 62–65 | A promise nobody catches | | V7 |
| 65–85 | **Classwork**, you do not demonstrate | | none |
| 85–90 | Wrap-up: push the starter script, say the homework and acceptance once | | `docs/demo/s02/starter` |

If you fall behind, say V7 instead of showing it, then shorten V6. Never cut V1 or V2.

**V0. The same job three ways (5 min).** `recap.js`:

```js
import { readFile } from "node:fs";
import { readFile as readFileAsync } from "node:fs/promises";

// The same job, three ways.
readFile("package.json", "utf-8", (err, text) => {
  if (err) throw err;
  console.log("callback:", text.length, "characters");
});

readFileAsync("package.json", "utf-8").then((text) => console.log("promise: ", text.length, "characters"));

const text = await readFileAsync("package.json", "utf-8");
console.log("await:   ", text.length, "characters");
```

Run it. All three print the same number, but the lines do not come out in the order they are written (on the machine this was checked on: callback, await, promise). That is a first hint of what today is about.

**V1. The ordering puzzle (6 min).** `order.js`:

```js
console.log("1. sync");
setTimeout(() => console.log("2. setTimeout 0"), 0);
Promise.resolve().then(() => console.log("3. promise"));
console.log("4. sync, end of file");
```

Ask for predictions before you run it. The answer is `1`, `4`, `3`, `2`. Then add one more line and run it again:

```js
process.nextTick(() => console.log("5. nextTick"));
```

In a `"type": "module"` project (which is what every student has) this prints `5. nextTick` **after** `3. promise`, because the file itself is running inside a promise job. In a CommonJS file the order is the reverse, which is what most tutorials show. Say that once, say that you will rarely need `nextTick`, and move on. Do not make it a prediction question: you will lose the room.

**V2. Two handlers, one blocking (7 min).** `server.js`:

```js
import http from "node:http";

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function blockFor(ms) {
  const end = Date.now() + ms;
  while (Date.now() < end) {} // a busy loop: nothing else can run
}

const server = http.createServer(async (req, res) => {
  if (req.url === "/async") {
    await sleep(2000); // waiting: the loop is free
    res.end("async done\n");
  } else if (req.url === "/blocking") {
    blockFor(2000); // working: the loop is stuck
    res.end("blocking done\n");
  } else {
    res.end("ok\n");
  }
});

server.listen(3000, () => console.log("http://localhost:3000"));
```

Do not explain the server: say that on Thursday they build one from nothing. Start it in one terminal. In a second terminal, `hit.js` sends two requests at the same moment and prints how long both took:

```js
// Sends two requests at the same time and prints how long both took.
const path = process.argv[2] ?? "async";
const url = `http://localhost:3000/${path}`;
console.time(`two requests to /${path}`);
await Promise.all([fetch(url).then((r) => r.text()), fetch(url).then((r) => r.text())]);
console.timeEnd(`two requests to /${path}`);
```

`node hit.js async` takes about 2 seconds for both. `node hit.js blocking` takes about 4: the second request waited for the first. (Measured: 2.07 s and 4.05 s.)

**V3. The scripted failure: one blocking request poisons everyone (4 min).** `poison.js` starts a blocking request, then times a request that should be instant:

```js
// Starts a request that blocks the server, then times a request that should be instant.
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const slow = fetch("http://localhost:3000/blocking").then((r) => r.text());
await sleep(200);
console.time("GET / (should be instant)");
await fetch("http://localhost:3000/").then((r) => r.text());
console.timeEnd("GET / (should be instant)");
await slow;
```

The "instant" request takes about 1.8 seconds. Say: this is how a Node server dies in production. Stop the server (Ctrl+C).

**V4. Sequential by accident (5 min).** `tasks.js`:

```js
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const task = async (n) => {
  await sleep(1000);
  return `task ${n}`;
};

console.time("one after another");
for (const n of [1, 2, 3, 4, 5]) {
  await task(n);
}
console.timeEnd("one after another");

console.time("together");
const results = await Promise.all([1, 2, 3, 4, 5].map(task));
console.timeEnd("together");
console.log(results);
```

About 5 seconds, then about 1.

**V5. When one of them fails (5 min).** `fail.js`:

```js
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const task = async (n) => {
  await sleep(300 * n);
  if (n === 3) throw new Error(`task ${n} failed`);
  return `task ${n}`;
};

try {
  console.log(await Promise.all([1, 2, 3, 4, 5].map(task)));
} catch (err) {
  console.log("Promise.all rejected:", err.message);
}

const settled = await Promise.allSettled([1, 2, 3, 4, 5].map(task));
console.log(settled.map((s) => (s.status === "fulfilled" ? s.value : `FAILED (${s.reason.message})`)));
```

`Promise.all` loses the other four results; `allSettled` reports all five. Ask which one they want and why.

**V6. A timeout with `race` (3 min).** `race.js`:

```js
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const timeout = (ms) => new Promise((_, reject) => setTimeout(() => reject(new Error("timed out")), ms));

try {
  console.log(await Promise.race([sleep(2000).then(() => "slow result"), timeout(500)]));
} catch (err) {
  console.log(err.message);
}
```

Prints `timed out` after half a second.

**V7. A promise nobody catches (2 min).** `unhandled.js`:

```js
Promise.reject(new Error("nobody catches me"));
setTimeout(() => console.log("this line never prints"), 1000);
```

The process dies with the error and exit code 1; the second line never prints. Say: no `catch` is not "ignore it", it is "crash".

**The homework starter.** Push `docs/demo/s02/starter` to the shared repository before you end the session. It is `process-files.js` plus a `data/` folder with four small files. The script lists five files, one of which (`missing.txt`) does not exist, and waits 1.6 seconds per file, so five files take about eight seconds. As provided it crashes at the missing file after about five seconds, so students will see the crash first and the slowness second; both are part of the task.

### Classwork (20 min)

1. **In pairs over voice:** write three lines — one `console.log`, one `setTimeout(fn, 0)`, one `Promise.resolve().then(fn)`. Predict the output order out loud to your partner before running it, then swap the order of the three lines and predict again. Acceptance: both of you can explain, not just state, why the microtask ran before the timer.
2. **Alone:** take the five-second sequential script from the live build and make it take one second with `Promise.all`, timed with `console.time`. Then make one task fail and switch to `Promise.allSettled`. Acceptance: the timing printed is about one second, and a failing task does not hide the other four results.

### Homework (~1 hr)

A short script is provided (push it to the repo) that processes five files sequentially and takes about eight seconds. One of the five files does not exist. Make it faster, and make it survive the missing file: the other four must still be processed, and the failure reported at the end.

Then, in three sentences in the README, explain *why* it was slow. **"It wasn't async" is not an acceptable answer** — name the mechanism.

**Acceptance:** measurably faster with `console.time`, the missing file is reported without stopping the other four, and the README identifies sequential awaiting of independent operations.

### Common mistakes, and what to say

- **"Async makes code faster."** It makes it non-blocking. Different thing, and the difference is the session.
- **`await` in a loop** over independent operations — sequential by accident. This is the most common backend performance bug there is.
- **`await` inside `forEach`** — does not wait at all. Show it once; it is memorable.
- **Expecting `setTimeout(fn, 100)` to run at exactly 100ms.** It runs *no earlier than* 100ms.
- **`Promise.all` where one failure should not cancel the rest.** That is `allSettled`.
- **A `catch` that logs and carries on as if nothing happened.** Say what the program should do after the failure, not just that it should print something.

### Official reading

Optional, from the official Node.js Learn site. Post the links in the session's text channel; nobody is required to read them.

- [Overview of Blocking vs Non-Blocking](https://nodejs.org/learn/asynchronous-work/overview-of-blocking-vs-non-blocking)
- [The Node.js Event Loop](https://nodejs.org/learn/asynchronous-work/event-loop-timers-and-nexttick)
- [Don't Block the Event Loop](https://nodejs.org/learn/asynchronous-work/dont-block-the-event-loop)

---

## Session 3 (Tue 24 Nov) — Files and Streams

**One sentence to pin in the text channel:** *A stream's memory does not depend on the file's size.*

**Objective.** Students can read and write files safely with `fs/promises` and `path`, process a file larger than memory as a stream with `pipeline`, and build the storage layer their project will use until session 7.

### Review (10 min)

Expect the homework fix to be `Promise.all` and `allSettled`. Ask *why* it works before accepting it — several will have found it by searching rather than reasoning. Also expect one person who parallelised something that genuinely had to be sequential; that is a good discussion.

### Concept (20 min)

**Files and paths (about 8 minutes).** `fs/promises`: `readFile`, `writeFile`, `readdir`, `stat`, `mkdir({ recursive: true })`. Why the promise version is the default and `readFileSync` belongs only in startup scripts — session 2 explained why, so connect it explicitly. Reading and writing JSON (`JSON.parse`, `JSON.stringify`) is all a file-based storage layer is, and it is the storage layer the project uses until session 7. `path`: `join`, `resolve`, `extname`. Why concatenating path strings is both a Windows bug and a security hole. Environment variables were session 1; this session reads `PORT`-style values the same way.

**Streams (about 12 minutes).** `readFile` hands you the whole file as one value in memory. That is right for a small JSON file and wrong for a large log, where memory use grows with the file. A *stream* hands the data over in chunks, so memory stays flat whatever the size. Four kinds, and the names are the vocabulary: **Readable** (a source), **Writable** (a destination), **Duplex** (both, such as a socket), **Transform** (a duplex that changes data as it passes, such as compression or upper-casing). A great deal of Node is a stream: files, `process.stdin` and `process.stdout`, compression, and, next session, the HTTP request and response.

**Backpressure, as an idea.** If the reader is faster than the writer, data piles up in memory. A writable has a buffer (16 KiB by default, the `highWaterMark`), `write()` returns `false` when it is full, and the source must pause until the writable emits `drain`. Say that this exists and why. Do not implement it: `pipeline` does it for you.

**Use `pipeline`, not `.pipe()`.** nodejs.org says it plainly: `.pipe()` leaves error handling to the programmer, so when one stream fails the others are not closed. `pipeline` from `node:stream/promises` forwards errors, destroys every stream in the chain, and rejects, so an ordinary `try`/`catch` around `await pipeline(...)` is enough. The other standard way to consume a stream is `for await (const chunk of readable)`, which also respects backpressure.

**When not to stream.** The project's JSON store reads the whole file on purpose: the file is small and `JSON.parse` needs all of it. Streams are for data that is large or has no known end. Saying when not to use a tool is half of teaching it.

**Build things so they can be checked.** The store takes its file path as an argument instead of hard-coding it. That costs nothing now, lets a small script check it against a temporary file today, and is what makes real tests easy in session 9. Do not explain testing yet; plant the design habit and move on.

### Live build (35 min)

1. **A directory scanner, and the path failure.** Read a folder, `stat` each entry, print a sorted table of names and sizes. About twenty lines, fully async. **Scripted failure:** hardcode a `/` separator, then show `path.join` fixing it, and mention Windows even if nobody in the room uses it. If time is short, say this step instead of showing it.
2. **Make a big file with a stream.** An `async function*` yields three million lines; `Readable.from(...)` turns it into a stream; `await pipeline(...)` writes it with `createWriteStream`. About 120 MB on disk, written in a couple of seconds, and the script itself never holds it.
3. **Count its lines two ways, and print the memory.** First `readFile`, then `split("\n")`. Then `for await (const chunk of createReadStream(...))`, counting newline bytes. Print `process.memoryUsage().rss` after each. On the machine this playbook was checked on, the whole-file version ended near 340 MB and the stream version near 130 MB for a 120 MB file, and the gap widens with the file. Your numbers will differ; the shape will not. Say the sentence: *the stream's memory does not depend on the file's size.*
4. **A Transform.** Write one that upper-cases each chunk, and run `pipeline(createReadStream(...), upper, createWriteStream(...))`. Look at the start of the output file.
5. **Scripted failure: a stream that errors.** Point the pipeline at a file that does not exist and catch the error: `ENOENT`, with every stream closed. Then, in a scratch file, do the same with `.pipe()` and no handler, and watch the process crash with an unhandled `error` event. This is the whole argument for `pipeline`.
6. **`store.js`.** `createStore(filePath)` returns `readAll()` and `writeAll(items)`. `readAll()` returns `[]` when the file does not exist yet. The path comes in as an argument, and the real one is built with `path.join` from the module's own location, not from the working directory. About twenty lines, whole-file on purpose. Tell them this file is their project's storage layer until session 7.
7. **Check it by hand.** A short `src/try-store.js`: write an array to a temporary path (`os.tmpdir()`), read it back and print both; read a path that does not exist and print the result; write a file containing broken JSON and show that `readAll()` fails with a readable message rather than a bare `SyntaxError`. Run it and read the output together. This is the manual version of what session 9 automates; say so.

Both `store.js` and `try-store.js` live in a `src/` folder from now on, so that session 5 can convert the whole folder at once.

#### Run sheet: minute by minute

The deck for this session is still a stub, so the "Talk" column says what a slide or a drawing would cover. The finished code is in `docs/demo/s03`. Type everything; do not paste. Make a folder `session-03` with a `package.json` that has `"type": "module"`.

**The demo subject from here on is a book tracker.** The playbook's steps say "items" because students pick their own subject; the demo uses `books` and, from session 7, `authors`, so that a `JOIN` has something real to join. Say this once.

| Minutes | You do | Talk | VS Code |
|---|---|---|---|
| 0–10 | Review: `Promise.all` and `allSettled`; ask *why* before accepting a fix | the one parallelised thing that had to stay sequential | the student's repo |
| 10–30 | Concept | `fs/promises`, `path`, JSON as storage (8 min); streams, the four kinds, backpressure, `pipeline` against `.pipe()`, when not to stream (12 min) | none, or draw the pipe |
| 30–36 | A directory scanner | | V1 |
| 36–42 | A big file, written by a stream | | V2 |
| 42–45 | Count its lines two ways | the sentence: *a stream's memory does not depend on the file's size* | V3 (**pause at 45**) |
| 45–50 | A Transform | | V4 |
| 50–56 | A stream that errors | | V5 |
| 56–65 | `store.js`, checked by hand | build things so they can be checked | V6, V7 |
| 65–85 | **Classwork** | | none |
| 85–90 | Wrap-up: homework, acceptance, the project brief, `git tag session-03` | | push |

If you fall behind, say V1 instead of showing it, and write V6 and V7 but skip the broken-JSON case. Do not cut V3 or V5.

**V1. A directory scanner, and the path failure (6 min).** `scan.js`:

```js
import { readdir, stat } from "node:fs/promises";
import path from "node:path";

const dir = process.argv[2] ?? ".";
const names = await readdir(dir);

const rows = await Promise.all(
  names.map(async (name) => {
    const info = await stat(path.join(dir, name));
    return { name, type: info.isDirectory() ? "folder" : "file", bytes: info.size };
  }),
);

rows.sort((a, b) => a.name.localeCompare(b.name));
console.table(rows);
```

Run `node scan.js` and `node scan.js ..`. For the scripted failure replace `path.join(dir, name)` with `dir + "/" + name`: it works on your machine today, and the playbook's point is that it is a Windows bug waiting for someone else. Put `path.join` back.

**V2. Make a big file with a stream (6 min).** `make-big.js`:

```js
import { createWriteStream } from "node:fs";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";

async function* lines() {
  for (let i = 1; i <= 3_000_000; i++) {
    yield `line ${i}: the quick brown fox jumps over the lazy dog\n`;
  }
}

await pipeline(Readable.from(lines()), createWriteStream("big.txt"));
console.log("written");
```

It takes a couple of seconds and writes about 165 MB. Say that the script never holds the file: it makes one line at a time. Add `big.txt` to `.gitignore` now, before anyone commits it.

**V3. Count its lines two ways, and print the memory (3 min).** `count.js`:

```js
import { createReadStream } from "node:fs";
import { readFile } from "node:fs/promises";

const mb = () => `${Math.round(process.memoryUsage().rss / 1024 / 1024)} MB in memory`;
const mode = process.argv[2];

if (mode === "whole") {
  const text = await readFile("big.txt", "utf-8");
  console.log(`${text.split("\n").length - 1} lines, ${mb()}`);
} else if (mode === "stream") {
  let lines = 0;
  for await (const chunk of createReadStream("big.txt")) {
    for (const byte of chunk) {
      if (byte === 10) lines++;
    }
  }
  console.log(`${lines} lines, ${mb()}`);
} else {
  console.error("usage: node count.js whole|stream");
  process.exit(1);
}
```

Run `node count.js whole`, then `node count.js stream`, as two separate processes so the numbers are clean. On the machine this was checked on (Node 26.13): **about 520 MB for the whole file, about 60 MB for the stream**, for a 165 MB file. Your numbers will differ; the shape will not. Say the sentence.

**V4. A Transform (5 min).** `upper.js`:

```js
import { createReadStream, createWriteStream } from "node:fs";
import { Transform } from "node:stream";
import { pipeline } from "node:stream/promises";

const upper = new Transform({
  transform(chunk, _encoding, callback) {
    callback(null, chunk.toString().toUpperCase());
  },
});

const source = process.argv[2] ?? "big.txt";

try {
  await pipeline(createReadStream(source), upper, createWriteStream("big-upper.txt"));
  console.log("done");
} catch (err) {
  console.log(`pipeline failed: ${err.code}`);
}
```

Run `node upper.js` and look at the first lines of `big-upper.txt`. (`chunk.toString()` is fine for this ASCII file; say that a real Transform over text has to care about characters split across chunks, and leave it there.)

**V5. The scripted failure: a stream that errors (6 min).** `node upper.js nope.txt` prints `pipeline failed: ENOENT`: the error was caught with an ordinary `try`/`catch`, and every stream in the chain was closed. Now `pipe-crash.js`:

```js
import { createReadStream, createWriteStream } from "node:fs";

// No error handler anywhere: the missing file kills the process.
createReadStream("nope.txt").pipe(createWriteStream("out.txt"));
```

`node pipe-crash.js` dies with `Unhandled 'error' event`. That is the whole argument for `pipeline`. Delete `out.txt`.

**V6. `store.js` (6 min).** Make a folder `src` and put it in `src/store.js`:

```js
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

export function createStore(filePath) {
  return {
    async readAll() {
      try {
        return JSON.parse(await readFile(filePath, "utf-8"));
      } catch (err) {
        if (err.code === "ENOENT") return [];
        if (err instanceof SyntaxError) throw new Error(`${filePath} does not contain valid JSON`);
        throw err;
      }
    },
    async writeAll(items) {
      await mkdir(path.dirname(filePath), { recursive: true });
      await writeFile(filePath, JSON.stringify(items, null, 2));
    },
  };
}
```

Point at the three things: the path comes in as an argument, a missing file is an empty list, and broken JSON becomes a readable message instead of a bare `SyntaxError`. Say it is whole-file on purpose, and that it is their project's storage until session 7.

**V7. Check it by hand (3 min).** `src/try-store.js`:

```js
import { mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { createStore } from "./store.js";

const dir = await mkdtemp(path.join(tmpdir(), "try-store-"));

// 1. A round trip.
const store = createStore(path.join(dir, "books.json"));
await store.writeAll([{ id: 1, title: "Dune" }]);
console.log("round trip:", await store.readAll());

// 2. A file that does not exist yet.
console.log("missing file:", await createStore(path.join(dir, "nope.json")).readAll());

// 3. A file with broken JSON.
await writeFile(path.join(dir, "broken.json"), "{ not json");
try {
  await createStore(path.join(dir, "broken.json")).readAll();
} catch (err) {
  console.log("broken JSON:", err.message);
}
```

Run it and read the three lines. Say: this is the manual version of what session 9 automates. Everything lives in a temporary folder, so running it twice gives the same answer.

**The homework utility, for your own reference.** `linecount.js` (it is in `docs/demo/s03`; do not show it before the students have tried):

```js
import { createReadStream } from "node:fs";
import readline from "node:readline";

const [file, word] = process.argv.slice(2);

if (!file) {
  console.error("usage: node linecount.js <file> [word]");
  process.exit(1);
}

try {
  const lines = readline.createInterface({ input: createReadStream(file), crlfDelay: Infinity });
  let total = 0;
  let matching = 0;
  for await (const line of lines) {
    total++;
    if (word && line.includes(word)) matching++;
  }
  console.log(word ? `${total} lines, ${matching} contain "${word}"` : `${total} lines`);
} catch (err) {
  console.error(`cannot read ${file}: ${err.code ?? err.message}`);
  process.exit(1);
}
```

Checked: a missing path prints `cannot read nope.txt: ENOENT` and exits with code 1.

### Classwork (20 min)

1. **Your own store, checked by hand:** copy the idea into your own `src/try-store.js` for your own `store.js`. Acceptance: it prints the array it wrote, an empty array for a missing file, and a readable error for broken JSON, and it used a temporary path, not `data/`.
2. **A Transform of your own:** write one that upper-cases (or reverses, or numbers) its input and run it with `pipeline` from the generated big file to a new file. Then point it at a missing file and print one readable line instead of a crash. Acceptance: the first line of the output file is transformed, and the missing-file run ends with a message, not a stack trace.

If someone finishes early, they check what `store.js` does when the folder it writes into does not exist, and then help a neighbour in the collaboration room.

### Homework (~1 hr)

**Twenty-five minutes:** finish `store.js` for your own subject, over `data/<your-subject>.json`, with `src/try-store.js` showing the three cases (round trip, missing file, broken JSON), using a temporary path.

**Thirty minutes:** write `src/linecount.js`. It takes a file path and an optional word, reads the file as a stream (`createReadStream` with `node:readline`, or `for await`), and prints the total number of lines and, if a word was given, how many lines contain it. A nonexistent path prints one readable line and exits with code 1. Use a library for the line splitting; a chunk can end in the middle of a line, which is exactly why not to split on `\n` by hand.

**Plus five minutes:** post a project brief in your `#homework` thread, starting the message with `S3`. Say which CS534 project this API is for, which **two** resources it will store (nouns, not features) and the fields of the main one. Do this before Thursday, because session 4 builds on it.

**Acceptance:** `try-store.js` shows the round trip, the missing-file case and the broken-JSON case, none of them touching the real data file; `store.js` survives a missing file; `linecount.js` streams the file (it never calls `readFile`) and a missing path ends with one readable line and exit code 1; project brief posted, with no more than two resources.

### Common mistakes, and what to say

- **`try`/`catch` around an async call with no `await` inside.** The catch never fires. Session 2's lesson, now with real consequences.
- **Assuming the current working directory is where the script lives.** It is not.
- **Writing an object to the file without `JSON.stringify`.** The file then contains `[object Object]`. Everyone does it once.
- **Checking the store against the real data file.** Run the check twice; the second run behaves differently. Use a temporary path.
- **A `pipeline(...)` that is not awaited.** The function returns before the copy is finished and a failure becomes an unhandled rejection.
- **`readFile` on a file of unknown size.** Fine for the JSON store, wrong for a log. Ask "how big could this get?"
- **`.pipe()` with no error handler.** It works until the day a file is missing, then the process dies.
- **Splitting a chunk on `\n` by hand.** A chunk is a piece of bytes, not a line; the last line of one chunk continues in the next.

### Official reading

Optional, from the official Node.js Learn site. Post the links in the session's text channel; nobody is required to read them.

- [Reading files with Node.js](https://nodejs.org/learn/manipulating-files/reading-files-with-nodejs)
- [Node.js File Paths](https://nodejs.org/learn/manipulating-files/nodejs-file-paths)
- [How to use streams](https://nodejs.org/learn/modules/how-to-use-streams)
- [Backpressuring in Streams](https://nodejs.org/learn/modules/backpressuring-in-streams)

---

## Session 4 (Thu 26 Nov) — HTTP From Scratch

**One sentence to pin in the text channel:** *There is no `req.body`. Somebody has to build it.*

> **The pivot.** Everything before this was preparation. From here, one project is built continuously to the end of the series. Say so at the start of the session.

**Objective.** Students can build a working HTTP server with no framework, read what a request really contains, and articulate exactly what a framework will later do for them.

### Review (10 min)

Check repositories for `node_modules` and `.env`. Expect path handling errors, tests that touch the real data file, and a `linecount.js` that reads the whole file. Expect at least one person who did the whole thing synchronously — a good opening for a thirty-second recap of why that matters.

### Concept (20 min)

**HTTP is text.** Show a raw request on screen: request line, headers, blank line, body. This demystifies more than any diagram.

**Methods and status codes** that actually matter: 200, 201, 204, 400, 401, 403, 404, 405, 409, 429, 500. What each one communicates to a client. You will use all of them by session 8; name them now so they are familiar when they arrive.

**Headers.** `Content-Type` (what the body is), `Content-Length`, and, as a preview, `Authorization` (who is asking). Headers are how a request and a response describe themselves.

**The URL has parts.** `new URL(req.url, "http://localhost")` gives `pathname` and `searchParams`. A query string like `?limit=2` is how a client narrows a list.

**`http.createServer`, and session 3 pays off.** `req` is a Readable stream and `res` is a Writable stream, not finished objects handed to you. That is why the body arrives in pieces, and why you can read it with `for await (const chunk of req)` and send a file with `pipeline(createReadStream(file), res)`.

**There is no `req.body`.** The body arrives in pieces and someone has to assemble it. Today, that someone is you.

**Manual routing:** a `switch` on method and URL, and watching it become unmaintainable at around four routes.

**The connection to CS534.** This is the session where their AJAX lectures meet the other side. The `fetch()` they send from the browser produces exactly the request now arriving here. Make this explicit — it lands hard.

### Live build (35 min)

1. **A server in eight lines.** Then send it a request from Thunder Client and read every response header out loud. Repeat once with `curl -v`, which also shows the request the client sent; it is the closest view of the wire you can give them.
2. **Three routes by hand**, plus a 404 and a 405 for a known path with the wrong method. Let the `if`-chain become ugly on purpose. Point at the ugliness. Name it as the next session's problem. Serve real data: `GET /items` returns what the `store.js` from session 3 holds.
3. **A query string.** `GET /items?limit=2` returns at most two items, using `URL` and `searchParams`. Show what happens with `?limit=abc` and decide out loud what the server should do.
4. **Read a JSON POST body from the request stream.** `for await (const chunk of req)`, join, `JSON.parse`. Handle malformed JSON with a 400. Say out loud how much code this took for something so basic.
5. **Scripted failure:** send a response twice. Read `ERR_HTTP_HEADERS_SENT` and explain what it means.
6. **Stream a file as the response.** `GET /export` checks the file with `stat` (404 if it is missing), sets `Content-Type`, and runs `pipeline(createReadStream(file), res)`. Same stream as session 3, other end.
7. **Pull the routing out.** Extract a pure function `matchRoute(method, path)` that returns a route name or `null`, and print a `console.table` of a dozen method and path pairs with what it returns, including an unknown path and a wrong method. It is a small step, and it shows that logic separated from the server is logic you can check without starting anything. Say that in session 9 this table becomes a real test.

If time runs short, say step 6 instead of showing it.

#### Run sheet: minute by minute

The deck for this session is still a stub, so the "Talk" column says what a slide or a drawing would cover. The finished code is in `docs/demo/s04`. Type everything; do not paste. Work in a folder `session-04` with `"type": "module"` and copy your own `store.js` from session 3 into `src/` (the demo does the same). Put `data/books.json` next to it with three books:

```json
[
  { "id": 1, "title": "Dune", "author": "Frank Herbert" },
  { "id": 2, "title": "Neuromancer", "author": "William Gibson" },
  { "id": 3, "title": "Solaris", "author": "Stanislaw Lem" }
]
```

On Windows PowerShell, `curl` is an alias for something else: type `curl.exe`. Thunder Client does the same job and is what students use.

| Minutes | You do | Talk | VS Code |
|---|---|---|---|
| 0–10 | Review: check repositories for `node_modules` and `.env`; show a path-handling mistake and a `linecount.js` that reads the whole file | | the student's repo |
| 10–30 | Concept | a raw request on screen, methods and status codes, headers, the parts of a URL, `req` and `res` are streams, no `req.body`, manual routing, how `fetch()` becomes this request | a raw request in `curl -v` |
| 30–36 | A server in eight lines | read every response header aloud | V1 |
| 36–44 | Routes by hand, a 404 and a 405 | let the `if`-chain become ugly on purpose | V2 |
| 44–45 | **Pause** at 45 | | none |
| 45–49 | A query string | decide what `?limit=abc` should do | V3 |
| 49–54 | Reading a JSON body | how much code for something so basic | V4 |
| 54–57 | The scripted failure | | V5 |
| 57–61 | Stream a file as the response | session 3, the other end | V6 |
| 61–65 | Pull the routing out | | V7 |
| 65–85 | **Classwork** | | none |
| 85–90 | Wrap-up: homework, "the annoying list is next session's agenda", the TypeScript pre-flight message, `git tag session-04` | | push |

If you fall behind, say V6 instead of showing it.

**V1. A server in eight lines (6 min).** `src/server.js`:

```js
import http from "node:http";

const server = http.createServer((req, res) => {
  res.setHeader("Content-Type", "application/json");
  res.end(JSON.stringify({ hello: "world" }));
});

server.listen(3000, () => console.log("http://localhost:3000"));
```

Open it in Thunder Client and read every response header aloud. Then `curl -v http://localhost:3000`: the lines starting with `>` are the request the client sent, the lines starting with `<` are the response. It is the closest view of the wire you can give them.

**V2. Routes by hand (8 min).** Grow the same file. Start with a small helper and the store:

```js
import { createStore } from "./store.js";
import path from "node:path";

const store = createStore(path.join(import.meta.dirname, "..", "data", "books.json"));

function send(res, status, body) {
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(body));
}
```

and make the handler an `if`-chain on `req.method` and `req.url`: `GET /health` returns `{ status: "ok" }`, `GET /books` returns `await store.readAll()`, anything else on a known path returns 405, an unknown path returns 404. Let it get ugly and point at it: that is next session's problem. (The final shape of the file is at the end of this run sheet.) Check it with Thunder Client: `GET /health`, `GET /books`, `DELETE /books` (405), `GET /nope` (404).

**V3. A query string (4 min).** Replace `req.url` with a parsed URL at the top of the handler, then add the `limit` handling to `GET /books`:

```js
const url = new URL(req.url, "http://localhost");
// ...
const limit = url.searchParams.get("limit");
if (limit !== null) {
  const n = Number(limit);
  if (!Number.isInteger(n) || n < 0) return send(res, 400, { error: "limit must be a whole number" });
  books = books.slice(0, n);
}
```

`?limit=2` returns two books, no parameter returns all of them. Try `?limit=abc` and decide out loud what the server should do; here it answers 400.

**V4. Read a JSON body (5 min).** There is no `req.body`:

```js
async function readJson(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  return JSON.parse(Buffer.concat(chunks).toString());
}
```

Add `POST /books`: read the body inside a `try`/`catch` (malformed JSON answers 400), read the list, push `{ id: books.length + 1, title: body.title, author: body.author }`, write the list, answer 201. Say how much code that took for something so basic.

**V5. The scripted failure: a response sent twice (3 min).** In `GET /health`, write `send(...)` twice in a row. The first call answers the client normally, then the server process **dies** with `Error [ERR_HTTP_HEADERS_SENT]: Cannot write headers after they are sent to the client`. So the client sees success while the server is gone. Say that, and remove the second call.

**V6. Stream a file as the response (4 min).** Add `GET /export`:

```js
if (match.route === "GET /export") {
  try {
    await stat(dataFile);
  } catch {
    return send(res, 404, { error: "nothing to export yet" });
  }
  res.writeHead(200, { "Content-Type": "application/json" });
  return pipeline(createReadStream(dataFile), res);
}
```

with `stat` from `node:fs/promises`, `createReadStream` from `node:fs` and `pipeline` from `node:stream/promises`. Same stream as session 3, the other end.

**V7. Pull the routing out (4 min).** `src/routes.js`:

```js
const ROUTES = {
  "/health": ["GET"],
  "/books": ["GET", "POST"],
  "/export": ["GET"],
};

export function matchRoute(method, path) {
  const allowed = ROUTES[path];
  if (!allowed) return { status: 404 };
  if (!allowed.includes(method)) return { status: 405 };
  return { status: 200, route: `${method} ${path}` };
}
```

and `src/routes-table.js`, which prints what it returns for a dozen method and path pairs, an unknown path and a wrong method included:

```js
import { matchRoute } from "./routes.js";

const cases = [
  ["GET", "/health"],
  ["GET", "/books"],
  ["POST", "/books"],
  ["DELETE", "/books"],
  ["GET", "/export"],
  ["POST", "/export"],
  ["GET", "/nope"],
  ["PUT", "/health"],
];

console.table(cases.map(([method, path]) => ({ method, path, ...matchRoute(method, path) })));
```

Say that this is logic separated from the server, so you can check it without starting anything, and that in session 9 this table becomes a real test. The server then does `const match = matchRoute(req.method, url.pathname)` and branches on `match.status` and `match.route`.

**The finished `src/server.js`** (what V2 to V7 add up to; the file is in `docs/demo/s04/src/server.js`):

```js
import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import http from "node:http";
import path from "node:path";
import { pipeline } from "node:stream/promises";
import { matchRoute } from "./routes.js";
import { createStore } from "./store.js";

const dataFile = path.join(import.meta.dirname, "..", "data", "books.json");
const store = createStore(dataFile);

function send(res, status, body) {
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(body));
}

async function readJson(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  return JSON.parse(Buffer.concat(chunks).toString());
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");
  const match = matchRoute(req.method, url.pathname);

  if (match.status === 404) return send(res, 404, { error: "not found" });
  if (match.status === 405) return send(res, 405, { error: "method not allowed" });

  if (match.route === "GET /health") {
    return send(res, 200, { status: "ok" });
  }

  if (match.route === "GET /books") {
    let books = await store.readAll();
    const limit = url.searchParams.get("limit");
    if (limit !== null) {
      const n = Number(limit);
      if (!Number.isInteger(n) || n < 0) return send(res, 400, { error: "limit must be a whole number" });
      books = books.slice(0, n);
    }
    return send(res, 200, books);
  }

  if (match.route === "POST /books") {
    let body;
    try {
      body = await readJson(req);
    } catch {
      return send(res, 400, { error: "body must be valid JSON" });
    }
    const books = await store.readAll();
    const book = { id: books.length + 1, title: body.title, author: body.author };
    books.push(book);
    await store.writeAll(books);
    return send(res, 201, book);
  }

  if (match.route === "GET /export") {
    try {
      await stat(dataFile);
    } catch {
      return send(res, 404, { error: "nothing to export yet" });
    }
    res.writeHead(200, { "Content-Type": "application/json" });
    return pipeline(createReadStream(dataFile), res);
  }
});

server.listen(3000, () => console.log("http://localhost:3000"));
```

Checked against this exact file: `GET /health` 200, `GET /books?limit=2` two books, `?limit=abc` 400, `DELETE /books` 405, `GET /nope` 404, a good `POST` 201, a malformed body 400, `GET /export` the file.

### Classwork (20 min)

1. **A `DELETE` route** on the server built in the live build, returning 204 with no body. Test it yourself in Thunder Client (`curl -X DELETE` is the terminal variant). Acceptance: the response has no body and status 204, not 200.
2. **A `limit` query parameter** on your `GET /items`. Acceptance: `?limit=2` returns two items, no parameter returns all of them, and `?limit=abc` returns a 400 instead of a crash.

### Homework (~1 hr)

Add one more route to the server built in the session, returning JSON with a correct status code. Add your new route to the `matchRoute` table, and check that the printed table shows it.

Then, in the README, list the three most annoying things you had to write by hand. **That list is next session's syllabus** — say this when setting the homework.

Also tell students what is coming: next session the project switches to TypeScript, and the pre-flight message (Part II) asks them to install the tools today.

**Acceptance:** the route works, with the correct `Content-Type` and status code; the extended `matchRoute` table prints the new route correctly; README list present.

### Common mistakes, and what to say

- **Expecting `req.body`.** The defining Node beginner moment.
- **Forgetting `Content-Type: application/json`** — the client gets a string and blames the server.
- **Returning 200 with an error in the body.** The most common REST sin. Correct it firmly and every time.
- **`JSON.parse` on a chunk** instead of the assembled body.
- **`Number("abc")` turning into `NaN` and flowing on** into the code as if it were a number. The query-string version of an unchecked input, and a preview of session 6.
- **A route table that only tests the happy path.** Add the unknown path and the wrong method.

### Official reading

Optional, from the official Node.js Learn site. Post the links in the session's text channel; nobody is required to read them.

- [Anatomy of an HTTP Transaction](https://nodejs.org/learn/http/anatomy-of-an-http-transaction)
- [Fetching data with Node.js](https://nodejs.org/learn/getting-started/fetch)

---

## Session 5 (Tue 1 Dec) — Express, in TypeScript

**One sentence to pin in the text channel:** *Express is a thin layer over what you built last session. Nothing magic happened.*

> **TypeScript starts here, with Express.** This is the heaviest first half of the series, because two things arrive together. It works because of the order: the first ten minutes teach only five TypeScript ideas, the first live step converts `store.js`, which students wrote and understand, and everything after that is Express written in TypeScript from the first line. If the session runs long, cut Express's extras (the router split, `express.static`), never the TypeScript setup.

**Objective.** Students can build a structured Express application in TypeScript, run it with `tsx` and check it with `tsc`, explain what Express replaced, and organise the project so that it can be tested.

### Review (10 min)

Read out the collected "most annoying things" lists from the homework. They will have independently identified routing, body parsing, and error handling. Then say: **that is exactly what today is.** This is the most satisfying review block in the series — use it.

### Concept (25 min)

**TypeScript in ten minutes.** Say the shape first: *tsx runs it, tsc checks it.* Types are annotations on JavaScript; they are removed before the code runs, so they cost nothing at runtime and exist for you and the editor. `tsx` removes them and runs the file. `tsc --noEmit` checks them and runs nothing. Node does not check types when it runs TypeScript, and nodejs.org says so: type-check with `tsc` first. Five ideas are enough for the rest of the series.

- **Annotations and inference.** `const port: number = 3000`, a function's parameter and return types. Where the compiler can infer a type, leave it out.
- **`interface` and `type`.** A name for the shape of an object: `interface Item { id: number; title: string }`. An interface is also a contract: `Store` lists what a store must offer, and anything that does not offer it is rejected.
- **Unions and narrowing.** `string | undefined`, and a check (`typeof`, `=== undefined`) that tells the compiler which one it is now.
- **`unknown` against `any`.** `any` switches the checker off for that value. `unknown` says "I do not know yet" and forces a check before use. `JSON.parse` and `req.body` are the places this matters.
- **Generics, read only.** `Promise<Item[]>` means a promise that resolves to a list of items. Nobody writes generics today; everyone reads them.

Say why TypeScript earns its place on a back end: the interface between a route and a store is exactly the kind of boundary that breaks quietly, and the compiler checks it for free. It does not replace tests, and it cannot see what a client sends.

**Express is a thin layer over `http`.** `app.listen()` returns the same server object as last session. Say this early and repeat it.

**Which Express.** `npm install express` now installs Express 5. Many older tutorials show Express 4. Two differences matter in this series: in Express 5 a rejected promise or an error thrown inside an `async` handler reaches the error middleware on its own (session 6), and wildcard routes need a name (`/*splat`, not `*`). If a tutorial's code behaves differently from what is on screen, check which version it was written for.

**Routing**: `app.get`, `app.post`, `app.patch`, `app.delete`, route parameters (`/items/:id`), query strings, and `express.Router()` for splitting files.

**Middleware** — the central idea. `(req, res, next)`. A pipeline where each function can modify the request, respond, or pass along. **Order is everything.**

**`express.json()`** — the body parser that replaces the last session's manual stream reading. One line replaces twenty. It limits the body to 100 kilobytes by default, which is a security decision someone already made for you.

**Express's types.** `npm install -D @types/express` gives `Request`, `Response` and `NextFunction`. Three facts to say out loud, because each is a place where the compiler is telling the truth. `req.params.id` is a `string`, so a numeric id has to be converted and checked. `req.query.limit` is not a `string`: it is a string, a list, a nested object or `undefined`, because a client can send `?limit=1&limit=2`; last session's `?limit=abc` bug has a type now. And `req.body` is `any`, because no type system can know what a client sent. Session 6 closes that gap with a schema.

**Project structure, built for testing.** Three files from the start, all in `src/`:

- `app.ts` exports `createApp({ store })`, which builds and returns the Express app and **does not listen**
- `server.ts` creates the real store, calls `createApp`, and calls `listen`
- `store.ts` (from session 3) is the only thing that touches data, and the `Store` interface is the agreement between it and the routes

Passing the store in, instead of importing it inside the routes, is what makes the app testable in session 9 and swappable in session 7. It is the same idea in both places, and in TypeScript the interface is what makes the swap safe: the compiler refuses a store that is missing a method.

**Configuration.** The port comes from `process.env.PORT`, with a default for the laptop. This costs one line now and matters on any host (Part VIII).

### Live build (30 min)

1. **Set TypeScript up.** `npm install -D typescript tsx @types/node @types/express`. Add the `tsconfig.json` from the shared repository (it is in Part II) and read the five lines that matter: `strict`, `noEmit`, `moduleResolution: "bundler"` (imports need no extension), `erasableSyntaxOnly` and `verbatimModuleSyntax` (say only that they keep the code inside what Node itself can run by stripping types, which is how Jest will run the tests in session 9). Add the scripts: `dev` is `tsx watch src/server.ts`, `start` is `tsx src/server.ts` and `typecheck` is `tsc --noEmit`.
2. **Convert `store.js` to `store.ts`.** Rename it and `try-store.js` from session 3. Add `interface Item` and `interface Store` with `readAll(): Promise<Item[]>` and `writeAll(items: Item[]): Promise<void>`. Run `tsx src/try-store.ts` and `npm run typecheck`. **Scripted failure:** pass a number where an `Item` is expected. The editor underlines it and `typecheck` prints the error; read it out loud and fix it. Then point out that `tsx` would have run the broken line anyway: only `tsc` checks.
3. **Port session 4's raw server to Express**, in `src/app.ts`. `npm install express`. Delete the manual code out loud, line by line. Roughly eighty percent goes. Students feel the difference physically.
4. **Split it into `app.ts` and `server.ts`.** `createApp({ store }: { store: Store })` returns the app; `server.ts` listens. Say why in one sentence and move on; session 9 collects the payoff. **This becomes the project skeleton.** Announce it clearly: from now on, everyone builds their own version of this structure for their chosen subject.
5. **A logging middleware**, typed `(req: Request, _res: Response, next: NextFunction)`. Write it, register it, watch it work. Then move it below the routes and watch it stop working. Order.
6. **Scripted failure:** forget `next()`. Watch the request hang. Diagnose it live — this is the failure most likely to bite them in homework. `tsc` cannot see this one; say so.
7. **Wire the routes to the store.** `GET /items` calls `readAll()`; `POST /items` reads, pushes, and writes back, and answers 201. Restart the server and show that the data is still there. Point at the shape: route, then store. Session 7 replaces only the store.
8. **A route parameter, and a compiler failure.** `GET /items/:id` with a 404 for an unknown id: `req.params.id` is a `string`, so convert it and check for `NaN`. Then write `const limit: number = req.query.limit`, read the long union in the error out loud, and narrow it with `typeof` and a fallback. The compiler has just found the bug last session's `?limit=abc` exposed.

If time runs short, say the `express.Router()` split and `express.static` instead of showing them. Mention that a static folder makes a page and the API share an origin, which sidesteps the browser problem session 6 is about, and that it is not an option for everyone's frontend.

#### Run sheet: minute by minute

The deck for this session is still a stub, so the "Talk" column says what a slide or a drawing would cover. The finished code is in `docs/demo/s05`. Type everything; do not paste. This is the heaviest first half of the series, so keep to the clock: if you run long, cut the `express.Router()` split, never the TypeScript set-up.

**A design note, because it changes a line of the playbook.** The steps above say the `Store` interface is `readAll()` and `writeAll(items)`. A database cannot honestly implement `writeAll(items)`, and session 7 says "the routes do not change, only the store does". So the demo makes `Store` the domain-shaped interface below (`list`, `get`, `create`), and keeps `readAll` and `writeAll` as private helpers inside the file store. The routes then call `store.create(...)` instead of reading, pushing and writing back, and session 7's PostgreSQL store implements the same three methods. Students who keep `readAll`/`writeAll` in their own interface will have to change their routes in session 7; that is fine, and the compiler will list every place.

| Minutes | You do | Talk | VS Code |
|---|---|---|---|
| 0–10 | Review: read out the "most annoying things" lists; say *that is exactly today* | | none |
| 10–20 | TypeScript in ten minutes | tsx runs it, tsc checks it; annotations, `interface`, unions and narrowing, `unknown` against `any`, reading generics | none |
| 20–35 | Express | a thin layer over `http`, Express 5, routing, middleware and order, `express.json()`, Express's types, the three-file structure, `PORT` | none |
| 35–41 | Set TypeScript up | | V1 |
| 41–46 | Convert the store | `tsx` would have run the broken line anyway | V2 (**pause at 45**) |
| 46–51 | Port session 4 to Express, split the files | eighty percent of the code is gone | V3, V4 |
| 51–57 | Middleware, and the failure | order, and `next()` | V5, V6 |
| 57–65 | Routes wired to the store, a parameter, a compiler failure | | V7, V8 |
| 65–85 | **Classwork** | | none |
| 85–90 | Wrap-up: homework (two parts), acceptance, `git tag session-05` | | push |

**V1. Set TypeScript up (6 min).** In a new folder `session-05` (or your own project):

```
npm init -y
npm pkg set type=module
npm install express
npm install -D typescript tsx @types/node @types/express
```

Add the three scripts to `package.json` (`npm pkg set` does it, or type them): `"dev": "tsx watch --env-file=.env src/server.ts"`, `"start": "tsx src/server.ts"`, `"typecheck": "tsc --noEmit"`. Then `tsconfig.json`, which is also in the shared repository:

```json
{
  "compilerOptions": {
    "target": "es2022",
    "module": "esnext",
    "moduleResolution": "bundler",
    "strict": true,
    "noEmit": true,
    "skipLibCheck": true,
    "erasableSyntaxOnly": true,
    "verbatimModuleSyntax": true,
    "types": ["node"]
  },
  "include": ["src"]
}
```

Read the five lines that matter: `strict`, `noEmit`, `moduleResolution: "bundler"` (imports need no `.js` extension), and `erasableSyntaxOnly` with `verbatimModuleSyntax` (say only that they keep the code to what Node can run by simply deleting the types). npm 11 may print `install-scripts` warnings; nothing is broken, say so.

**V2. Convert `store.js` to `store.ts` (5 min).** Rename it, and `try-store.js` to `try-store.ts`, and move both into `src/`. The new `src/store.ts`:

```ts
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

export interface Book {
  id: number;
  title: string;
  author: string;
}

export interface NewBook {
  title: string;
  author: string;
}

// What the routes need from storage. A file today, PostgreSQL in session 7.
export interface Store {
  list(): Promise<Book[]>;
  get(id: number): Promise<Book | undefined>;
  create(input: NewBook): Promise<Book>;
}

export function createStore(filePath: string): Store {
  async function readAll(): Promise<Book[]> {
    try {
      return JSON.parse(await readFile(filePath, "utf-8"));
    } catch (err) {
      if (err instanceof Error && "code" in err && err.code === "ENOENT") return [];
      if (err instanceof SyntaxError) throw new Error(`${filePath} does not contain valid JSON`);
      throw err;
    }
  }

  async function writeAll(books: Book[]): Promise<void> {
    await mkdir(path.dirname(filePath), { recursive: true });
    await writeFile(filePath, JSON.stringify(books, null, 2));
  }

  return {
    list: readAll,
    async get(id) {
      return (await readAll()).find((book) => book.id === id);
    },
    async create(input) {
      const books = await readAll();
      const book: Book = { id: Math.max(0, ...books.map((b) => b.id)) + 1, ...input };
      books.push(book);
      await writeAll(books);
      return book;
    },
  };
}
```

and `src/try-store.ts` (the same three cases as before, through the new methods):

```ts
import { mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { createStore } from "./store";

const dir = await mkdtemp(path.join(tmpdir(), "try-store-"));

const store = createStore(path.join(dir, "books.json"));
const created = await store.create({ title: "Dune", author: "Frank Herbert" });
console.log("round trip:", created, await store.list());

console.log("missing file:", await createStore(path.join(dir, "nope.json")).list());

await writeFile(path.join(dir, "broken.json"), "{ not json");
try {
  await createStore(path.join(dir, "broken.json")).list();
} catch (err) {
  console.log("broken JSON:", err instanceof Error ? err.message : err);
}
```

Run `npx tsx src/try-store.ts` and `npm run typecheck` (no output means no errors). **Scripted failure:** add a file `src/oops.ts` with `await createStore("x.json").create(42);` and run `npm run typecheck`. It prints `Argument of type 'number' is not assignable to parameter of type 'NewBook'.` Read it aloud and fix it. Then run `npx tsx src/oops.ts`: `tsx` happily starts running the broken line (and writes an `x.json`). Only `tsc` checks. Delete both files.

**V3. Port session 4's server to Express (3 min).** `src/app.ts`, first version:

```ts
import express from "express";
import type { Store } from "./store";

export function createApp({ store }: { store: Store }) {
  const app = express();
  app.use(express.json());

  app.get("/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  return app;
}
```

Delete the manual code out loud, line by line; about eighty percent goes. Mention that `import type` is required for a type-only import (`verbatimModuleSyntax`), and show the error you get if you forget: `'Book' is a type and must be imported using a type-only import when 'verbatimModuleSyntax' is enabled.`

**V4. Split it: `app.ts` and `server.ts` (3 min).** `src/server.ts`:

```ts
import path from "node:path";
import { createApp } from "./app";
import { createStore } from "./store";

const store = createStore(path.join(import.meta.dirname, "..", "data", "books.json"));
const app = createApp({ store });

const port = Number(process.env.PORT ?? 3000);
app.listen(port, () => console.log(`http://localhost:${port}`));
```

Say why in one sentence (`app.ts` never calls `listen`, so session 9 can test it without a port) and announce that this is the project skeleton everyone builds their own version of. Run `npm run dev`, open `/health`.

**V5. A logging middleware (3 min).** In `app.ts`, above `createApp`:

```ts
import type { NextFunction, Request, Response } from "express";

function logger(req: Request, _res: Response, next: NextFunction) {
  console.log(`${req.method} ${req.url}`);
  next();
}
```

Register it with `app.use(logger);` as the first line inside `createApp`, and watch it log. Then move that line below the routes and watch it stop logging. Order.

**V6. The scripted failure: forget `next()` (3 min).** Delete `next();` from `logger`, save, and open `/health`. The request hangs until the client gives up (checked: no answer, no error anywhere). `tsc` cannot see this one; say so. Put `next()` back.

**V7. Wire the routes to the store (7 min).** Replace the body of `createApp` after `express.json()` with:

```ts
  app.get("/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  app.get("/books", async (req, res) => {
    const books = await store.list();
    const limit = typeof req.query.limit === "string" ? Number(req.query.limit) : books.length;
    res.json(books.slice(0, limit));
  });

  app.get("/books/:id", async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      res.status(400).json({ error: "id must be a whole number" });
      return;
    }
    const book = await store.get(id);
    if (!book) {
      res.status(404).json({ error: "book not found" });
      return;
    }
    res.json(book);
  });

  app.post("/books", async (req, res) => {
    const book = await store.create({ title: req.body.title, author: req.body.author });
    res.status(201).json(book);
  });
```

`req.params.id` is a `string`, which is why the `Number(...)` and the check. `req.body` is `any`, so nothing checks that `title` exists: say that session 6 closes this. Create a book in Thunder Client, restart the server (Ctrl+C, `npm run dev`), list again: the data survived. Point at the shape: route, then store. Session 7 replaces only the store.

**V8. A route parameter, and a compiler failure (2 min).** In the `GET /books` handler temporarily write `const limit: number = req.query.limit;`. The editor underlines it and `npm run typecheck` prints `Type 'string | (string | ParsedQs)[] | ParsedQs | undefined' is not assignable to type 'number'.` Read the long union aloud: a client can send `?limit=1&limit=2`, so it is not a string. Then restore the narrowing with `typeof` that is already there. The compiler has just found the bug that session 4's `?limit=abc` exposed.

If time runs short, say the `express.Router()` split and `express.static` instead of showing them.

**The finished `src/app.ts`** (session 5 state; `docs/demo/s05/src/app.ts`):

```ts
import express from "express";
import type { NextFunction, Request, Response } from "express";
import type { Store } from "./store";

function logger(req: Request, _res: Response, next: NextFunction) {
  console.log(`${req.method} ${req.url}`);
  next();
}

export function createApp({ store }: { store: Store }) {
  const app = express();

  app.use(logger);
  app.use(express.json());

  app.get("/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  app.get("/books", async (req, res) => {
    const books = await store.list();
    const limit = typeof req.query.limit === "string" ? Number(req.query.limit) : books.length;
    res.json(books.slice(0, limit));
  });

  app.get("/books/:id", async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      res.status(400).json({ error: "id must be a whole number" });
      return;
    }
    const book = await store.get(id);
    if (!book) {
      res.status(404).json({ error: "book not found" });
      return;
    }
    res.json(book);
  });

  app.post("/books", async (req, res) => {
    const book = await store.create({ title: req.body.title, author: req.body.author });
    res.status(201).json(book);
  });

  return app;
}
```

Checked: `typecheck` is clean; `/health` 200, `/books?limit=1` one book, `/books/2` the second, `/books/99` 404, `/books/abc` 400, a `POST` 201.

**Other errors you can show, all with the real messages.** A class with `constructor(public value: number)` or an `enum` gives `This syntax is not allowed when 'erasableSyntaxOnly' is enabled.` A store missing a method gives `Property 'create' is missing in type ... but required in type 'Store'.`: that one is the payoff of the `Store` interface, and you will use it again in session 7.

### Classwork (20 min)

1. **Start your own project skeleton** right now, before leaving the session, on top of the converted store (the one built live is in the shared repository if yours is not converted yet): create `src/app.ts` with `createApp({ store })` and `src/server.ts`, register `express.json()`, and add a single `GET /health` route that returns `{ status: "ok" }`. Acceptance: hitting `/health` with an API client returns that object with status 200, `express.json()` is registered above it in the file, and `npm run typecheck` reports no errors.
2. **Add `GET /items`** to your skeleton, reading from your store. Acceptance: it returns the stored array, and the server restarts without losing data.

Finishing this live means homework starts from a working file, not a blank one.

### Homework (~1 hr 15 min)

**Convert your own `store.js` and `try-store.js` to TypeScript (about 25 minutes).** `npm run typecheck` reports zero errors and `tsx src/try-store.ts` still prints the three cases. Typed honestly: an `Item` type and a `Store` interface for your subject, no `any`, no `as` cast to make an error go away. If a red line makes no sense, post it in the text channel.

**Then set up your own project skeleton (about 50 minutes):**

- Confirm your subject from your project brief (one main resource and one related resource — enforce this)
- `src/app.ts` with `createApp({ store })`, `src/server.ts`, the port from `process.env.PORT`
- Implement `GET` (list), `GET` (one, with a 404) and `POST` (create) for your main resource
- Persist data with your store from session 3: read the file, change the array, write it back

**Acceptance:** all three endpoints work via an API client, `express.json()` registered before the routes, `app.ts` does not call `listen`, data survives a server restart, `npm run typecheck` passes, subject is appropriately small.

### Common mistakes, and what to say

- **`express.json()` registered after the routes.** Then an hour of debugging "undefined body". Watch for this specifically.
- **Middleware that neither responds nor calls `next()`.**
- **Forgetting `await` on `writeAll`.** The response goes out before the file is written, and the next request reads stale data.
- **Calling `listen` inside `app.ts`.** It works today and blocks testing in session 9. Move it now.
- **Business logic inside route handlers.** Fine for now; name it as something to fix later.
- **Assuming Express does something clever.** It does something convenient. Different, and the difference is why session 4 existed.
- **Copying Express 4 code from an old tutorial.** If it behaves oddly, check the version first.
- **Believing `tsx` checks types.** It does not; it runs the code. `npm run typecheck` is the check, and it belongs in the habit; session 9 adds `npm test` beside it.
- **Silencing the compiler with `any` or `as`.** That removes the red line, not the bug. `const item = req.body as Item` is a promise the compiler believes and nothing verifies; session 6 replaces it with validation.
- **Typing a handler as `(req: any, res: any)`.** It compiles and protects nothing. Import `Request` and `Response`.
- **A half-converted project.** A `.ts` file importing a `.js` file with no type declarations produces an error about missing types. Convert the folder, not one file.
- **A plain `import` of a type** (`import { Item } from "./store"`). `tsc` flags it under `verbatimModuleSyntax`, and Jest, in session 9, fails at runtime with an error that no export has that name. The fix is `import type`.
- **Forgetting `@types/express`, or installing it without `-D`.** Without it, `tsc` reports a module with no type declarations. As a regular dependency, the types ship to the host for nothing.

### Official reading

Optional, from the official Node.js Learn site. Post the links in the session's text channel; nobody is required to read them.

- [Introduction to TypeScript](https://nodejs.org/learn/typescript/introduction)
- [Running TypeScript code with a runner](https://nodejs.org/learn/typescript/run)
- [Anatomy of an HTTP Transaction](https://nodejs.org/learn/http/anatomy-of-an-http-transaction) (a second reading, now that Express sits on top of it)
- [Node.js, the difference between development and production](https://nodejs.org/learn/getting-started/nodejs-the-difference-between-development-and-production)

---

## Session 6 (Thu 3 Dec) — REST Design, Validation, Errors, and API Safety

**One sentence to pin in the text channel:** *Every field from a client is hostile until you check it.*

> **The heaviest session of the series.** It carries six topics: REST design, validation with Zod, regular expressions, error handling, CORS, and rate limiting. Miranda asked for the extra depth, and ninety minutes allows it, but the order below matters: each topic is short, each ends in something running, and a small check at the end of each step keeps the work honest.

**Objective.** Students can design an API another developer could use without asking questions, validate input (including with a regular expression), handle errors consistently, let a browser frontend call the API, and slow down abuse.

### Review (10 min)

Expect subjects that are too large — negotiate them down individually, kindly but firmly. Expect `express.json()` ordering bugs and `listen` inside `app.ts`. Expect at least one person storing data in a global variable in a way that will hurt in session 7; mention it now.

### Concept (25 min)

**REST, honestly.** An architectural style, not a rulebook, and almost nothing calling itself REST is fully RESTful. What actually matters: resources are nouns, HTTP methods are the verbs, status codes carry meaning.

**URL design**: `/books/:id/reviews`, not `/getBookReviews`. Plural nouns. Nesting no deeper than two levels. Lists take `?limit=` and `?offset=` so a client never gets a million rows. `PUT` and `DELETE` are idempotent: doing them twice leaves the same result as doing them once.

**Validation is a perimeter, not a courtesy.** Introduce **Zod** — declarative schemas, ten minutes to learn the basics, standard in the industry. It also protects against a quieter problem: nodejs.org's security guidance recommends validating untrusted JSON with a schema. **In TypeScript the schema is also the type.** `type NewItem = z.infer<typeof NewItem>` gives one definition that checks at runtime and types at compile time, and `req.body`, which session 5 left as `any`, becomes a trusted `NewItem` only after `safeParse` succeeds. That closes the gap the `as` cast was papering over.

**Regular expressions, the working minimum.** A regex describes a shape of text. Five ideas cover most of what an API needs: literal characters, character classes (`[a-z0-9]`), quantifiers (`+`, `*`, `{2,5}`), groups (`(...)`), and anchors (`^` and `$`). **Always anchor.** Without anchors a pattern matches a piece of the input, and `abc123` passes a check for "letters only". A regex belongs on fields with a fixed shape (a slug, a postcode, a Georgian mobile number such as `+995 5XX XXX XXX`), not on things with real standards: use Zod's built-in `z.email()` for email, never your own pattern.

**Regexes can hang the server.** A pattern with nested repetition, such as `/^(a+)+$/`, can take exponential time on a nasty input. The regex engine runs on the one thread session 2 talked about, so a single request can freeze every user. This is called ReDoS. The rule: keep patterns simple, anchor them, and never feed a user-supplied pattern to `RegExp`.

**Centralized error handling**: one `AppError` class, one error middleware, one consistent response shape across every endpoint. Say that client developers remember you for consistency, in one direction or the other. In Express 5 an error thrown inside an `async` handler reaches that middleware by itself. Tutorials written for Express 4 teach a wrapper function for this; students will see it and should know it is no longer needed.

**Operational versus programmer errors** — bad input versus a genuine bug. Handle the first, log the second loudly, and never send a stack trace to the client. Where the trace goes is the server's log, always, in every environment.

**CORS is the browser's rule, not yours.** A page served from one origin (a CS534 frontend on `localhost:5500`) is not allowed to read responses from another (`localhost:3000`) unless the API says it may. The request reaches the server; the browser refuses to hand the answer to the page. Two requests are worth distinguishing. A *simple* request is sent straight away. Anything with a JSON `Content-Type` or an `Authorization` header is *preflighted*: the browser first sends an `OPTIONS` request asking whether the real one is allowed, and only then sends it. Session 8 puts an `Authorization` header on every request, so understanding the preflight now saves an afternoon later. The `cors` package answers the preflight for you; you give it the one allowed origin.

**Rate limiting.** A limit on how many requests one client may make in a window of time. It stops accidental loops, scrapers and password guessing from taking the service down. `express-rate-limit` does it with a window and a limit, answers `429 Too Many Requests`, and sends `RateLimit` and `Retry-After` headers so a client knows when to retry. Three limits to name: the counters live in the server's memory, so they reset when it restarts and are not shared between copies of it; the client is identified by IP address; and behind a proxy or a host's load balancer every request appears to come from the proxy until the app is told to trust it (Part VIII).

**Documentation**: a README with an endpoint table. Undocumented APIs are private APIs.

### Live build (30 min)

1. **Refactor scattered checks into one Zod schema.** Start with four separate `if (!title) return res.status(400)` lines, replace with a schema. The code visibly shrinks. Export the schema and its inferred type from their own file so the rest of the code, and later the tests, can use them. Install `zod`, `cors` and `express-rate-limit` now, and `@types/cors` with `-D`; Zod and the rate limiter ship their own types.
2. **Add a regex rule** to one field, for example a `slug` that must match `^[a-z0-9]+(?:-[a-z0-9]+)*$`, with a custom message ("use lowercase letters, digits and hyphens"). Then print a `console.table` of schema results for a handful of values: valid ones pass, `Bad Slug`, `trailing-` and an empty string fail. Show the missing-anchor bug by deleting `^` and `$` and watching a row that should fail pass. Say that session 9 turns this table into a real test.
3. **Scripted failure (ReDoS):** in a scratch file, run `/^(a+)+$/.test("a".repeat(28) + "!")` and time it. It takes well over a second on a laptop and doubles with every extra character. Say: *this is session 2's blocked loop, caused by a regex.* Then show the simple, anchored pattern answering instantly.
4. **Build the `AppError` class and the error middleware.** Four arguments — point out that the signature *is* the registration.
5. **Scripted failure:** write the error middleware with three arguments. Watch Express treat it as ordinary middleware and ignore the error. Then show an `async` handler that throws reaching the four-argument version without any wrapper, and say what older tutorials taught.
6. **Where the trace goes.** Show a stack trace leaking to a client, then fix it: the middleware always logs the full error on the server and returns a generic message for programmer errors. No environment check is needed, and nodejs.org advises against branching application behaviour on `NODE_ENV`. If time is short, say this step instead of showing it.
7. **Scripted failure, from the browser side.** A plain HTML page on a different port calls `fetch('http://localhost:3000/...')`. Read the CORS error in the browser console. Add the `cors` middleware with an explicit origin and watch it work. Open the Network tab and find the `OPTIONS` preflight that appears when the request carries a JSON body. Say what CORS does not do: it is not security for your API, it only tells browsers which pages may read the responses. Do not drop this step.
8. **Rate limiting.** Add `rateLimit` with a limit of 3 per minute, send the request four times from Thunder Client (or `curl`) and read the `429` and the headers. Then raise the limit to a realistic one (for instance 100 per minute for the whole API). Register it before the routes.

#### Run sheet: minute by minute

The deck for this session is still a stub, so the "Talk" column says what a slide or a drawing would cover. The finished code is in `docs/demo/s06`. Type everything; do not paste. Start from session 5's project. This is the heaviest session: each step is short and ends in something running.

| Minutes | You do | Talk | VS Code |
|---|---|---|---|
| 0–10 | Review: negotiate subjects that are too large, `express.json()` ordering, `listen` inside `app.ts`, data kept in a global variable | | the student's repo |
| 10–35 | Concept | REST honestly, URL design, validation as a perimeter and the schema as the type, the five regex ideas and ReDoS, one error class, operational against programmer errors, CORS and the preflight, rate limiting, the README table | none |
| 35–39 | Scattered checks become one Zod schema | | V1 |
| 39–44 | A regex rule, and the anchors | | V2 |
| 44–46 | **Pause** | | none |
| 46–48 | The scripted failure: ReDoS | session 2's blocked loop | V3 |
| 48–52 | `AppError` and the error middleware | the signature is the registration | V4 |
| 52–56 | Two scripted failures, and where the trace goes | | V5, V6 |
| 56–61 | CORS, from the browser side | | V7 |
| 61–65 | Rate limiting | | V8 |
| 65–85 | **Classwork** | | none |
| 85–90 | Wrap-up: homework, acceptance, `git tag session-06` | | push |

If you fall behind, say V6 instead of showing it. Do not drop V7.

**V1. Scattered checks become one schema (4 min).** First show the problem. Replace the body of `POST /books` with four separate checks and run it with an empty body:

```ts
app.post("/books", async (req, res) => {
  if (!req.body?.title) { res.status(400).json({ error: "title is required" }); return; }
  if (typeof req.body.title !== "string") { res.status(400).json({ error: "title must be text" }); return; }
  if (req.body.title.length > 100) { res.status(400).json({ error: "title is too long" }); return; }
  if (!req.body?.author) { res.status(400).json({ error: "author is required" }); return; }
  // ...
});
```

Then install the packages: `npm install zod cors express-rate-limit` and `npm install -D @types/cors` (Zod and the rate limiter ship their own types). `src/schema.ts`:

```ts
import { z } from "zod";

export const NewBook = z.object({
  title: z.string().min(1, "title is required").max(100, "title is too long"),
  author: z.string().min(1, "author is required"),
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "use lowercase letters, digits and hyphens"),
});

export type NewBook = z.infer<typeof NewBook>;
```

Say the line that matters: **one definition that checks at runtime and types at compile time.** `req.body` was `any`; it becomes a `NewBook` only after `safeParse` succeeds.

The `Book` type and `NewBook` in `src/store.ts` can now follow the schema: add `slug: string;` to `Book` and replace `NewBook` there with `export type NewBook = Omit<Book, "id">;` (the schema file keeps its own `NewBook`; routes use the schema's). Run `npm run typecheck`: it flags `try-store.ts`, because `create` now needs a `slug`. That is the compiler doing its job. Add `slug: "dune"` to the call in `try-store.ts`.

**V2. A regex rule, and the anchors (5 min).** The `slug` rule above is the regex. Print a table of what it accepts, `src/slug-table.ts`:

```ts
import { NewBook } from "./schema";

const values = ["dune", "dune-messiah", "dune2", "Bad Slug", "trailing-", "-leading", "double--dash", ""];

console.table(
  values.map((value) => ({
    value,
    valid: NewBook.shape.slug.safeParse(value).success,
  })),
);
```

`npx tsx src/slug-table.ts`: the first three are `true`, the rest `false`. Now delete the `^` and `$` from the pattern and run it again: `Bad Slug` passes, because a pattern without anchors matches a piece of the input. Put them back. Say: in session 9 this table becomes a real test.

**V3. The scripted failure: a regex that freezes the server (2 min).** In a scratch file `redos.js`:

```js
for (const n of [22, 24, 26, 28]) {
  const start = Date.now();
  /^(a+)+$/.test("a".repeat(n) + "!");
  console.log(n, `${Date.now() - start} ms`);
}

const start = Date.now();
/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test("a".repeat(28) + "!");
console.log("the anchored slug pattern:", `${Date.now() - start} ms`);
```

On the machine this was checked on, 28 characters took about 1.6 seconds, and the curve is jagged but climbing; the slug pattern took 0 ms. Say: this is session 2's blocked loop, caused by a regex. Delete the file.

**V4. `AppError` and the error middleware (4 min).** `src/errors.ts`:

```ts
import type { NextFunction, Request, Response } from "express";

export class AppError extends Error {
  status: number;
  details?: unknown;

  constructor(status: number, message: string, details?: unknown) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof AppError) {
    res.status(err.status).json({ error: err.message, details: err.details });
    return;
  }
  console.error(err); // the full error stays on the server
  res.status(500).json({ error: "Something went wrong" });
}
```

If anyone asks why the fields are written out instead of `constructor(public status: number, ...)`: `erasableSyntaxOnly` forbids parameter properties, and `tsc` says so. Point at the four parameters: the signature *is* the registration. Use it in `app.ts`: add `import { z } from "zod";`, `import { AppError, errorHandler } from "./errors";` and `import { NewBook } from "./schema";`, replace the body of `POST /books` with

```ts
    const parsed = NewBook.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(400, "invalid book", z.flattenError(parsed.error).fieldErrors);
    }
    const book = await store.create(parsed.data);
    res.status(201).json(book);
```

change the two early returns in `GET /books/:id` to `throw new AppError(400, "id must be a whole number")` and `throw new AppError(404, "book not found")`, and register `app.use(errorHandler);` as the **last** line before `return app;`. Post a bad book: `{ "error": "invalid book", "details": { "title": ["title is required"], ... } }`, one field message per field.

**V5. Two scripted failures with the error handler (4 min).** First, make the handler take **three** arguments (delete `_next: NextFunction`) and request a route that throws. Express treats it as ordinary middleware and ignores it: the client gets Express's own HTML error page (`500 Internal Server Error`, a page with `<title>Error</title>`). `tsc` does **not** flag it; say so. Put the fourth parameter back. Second, add a route that throws inside an `async` handler, with no wrapper:

```ts
  app.get("/boom", () => {
    throw new Error("a bug: this stack trace must stay on the server");
  });
```

and register it before `app.use(errorHandler)`. Request `/boom`: the client gets `{"error":"Something went wrong"}`, the terminal shows the full stack. In Express 5 an error thrown in an `async` handler reaches the error middleware by itself; say what Express 4 tutorials taught, and that it is no longer needed.

**V6. Where the trace goes (2 min).** Temporarily change the last line of `errorHandler` to `res.status(500).json({ error: String(err instanceof Error ? err.stack : err) });`, request `/boom`, and show the stack trace reaching the client, with file paths from your machine in it. Put the generic message back. No environment check is needed: the full error is always logged on the server and the client always gets the generic message.

**V7. CORS, from the browser side (5 min).** A plain page on a different port. `cors-demo.html`, in a folder outside the API:

```html
<!doctype html>
<meta charset="utf-8" />
<title>CORS demo</title>
<button id="get">GET /books</button>
<button id="post">POST /books</button>
<pre id="out">press a button</pre>
<script>
  const api = "http://localhost:3000";
  const out = document.getElementById("out");

  async function call(path, options) {
    try {
      const res = await fetch(api + path, options);
      out.textContent = res.status + " " + (await res.text());
    } catch (err) {
      out.textContent = "blocked by the browser: " + err.message + " (open the console)";
    }
  }

  document.getElementById("get").onclick = () => call("/books");
  document.getElementById("post").onclick = () =>
    call("/books", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: "From the browser", author: "Nino", slug: "from-the-browser" }),
    });
</script>
```

Open it with the VS Code Live Server extension (it serves on port 5500), with the API on 3000. Press GET: the console shows the CORS error, and the Network tab shows that the request **did reach the server**; the browser refused to hand the answer to the page. Now add CORS to `app.ts`: `import cors from "cors";` and, right after the logger, `app.use(cors({ origin: "http://localhost:5500" }));`. Press GET again: it works. Press POST: open the Network tab and find the `OPTIONS` request that appeared first, the preflight, because the request carries a JSON `Content-Type`. Say what CORS is not: security for your API. Thunder Client and `curl` ignore it, which is why only a browser can show you this error. (Checked with `curl`: the server answers the preflight with `204` and `Access-Control-Allow-Origin: http://localhost:5500`, and for any other `Origin` it still answers with that one allowed origin, so the browser does the comparing. The page itself was not run in a browser for this sheet.)

**V8. Rate limiting (3 min).** In `app.ts`: `import { rateLimit } from "express-rate-limit";` and, **before the routes**, after the CORS line:

```ts
  app.use(rateLimit({ windowMs: 60_000, limit: 3, standardHeaders: "draft-7", legacyHeaders: false }));
```

Send `GET /health` four times from Thunder Client or `curl -i`. The fourth answers `429 Too Many Requests` with `RateLimit-Policy: 3;w=60`, `RateLimit: limit=3, remaining=0, reset=60` and `Retry-After: 60`. Then change the limit to `100` and say it out loud: **a limit of 3 is for the demo; leaving it there in development is how you lock yourself out.** Register the limiter before the routes: ask what happens if it comes after.

**The finished `src/app.ts`** (session 6 state; the demo reads the origin and the limit from `createApp`'s options, which session 9's tests use):

```ts
import cors from "cors";
import express from "express";
import type { NextFunction, Request, Response } from "express";
import { rateLimit } from "express-rate-limit";
import { z } from "zod";
import { AppError, errorHandler } from "./errors";
import { NewBook } from "./schema";
import type { Store } from "./store";

function logger(req: Request, _res: Response, next: NextFunction) {
  console.log(`${req.method} ${req.url}`);
  next();
}

export function createApp({ store, corsOrigin = "http://localhost:5500", limit = 100 }: { store: Store; corsOrigin?: string; limit?: number }) {
  const app = express();

  app.use(logger);
  app.use(cors({ origin: corsOrigin }));
  app.use(rateLimit({ windowMs: 60_000, limit, standardHeaders: "draft-7", legacyHeaders: false }));
  app.use(express.json());

  app.get("/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  app.get("/books", async (req, res) => {
    const books = await store.list();
    const max = typeof req.query.limit === "string" ? Number(req.query.limit) : books.length;
    res.json(books.slice(0, max));
  });

  app.get("/books/:id", async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) throw new AppError(400, "id must be a whole number");
    const book = await store.get(id);
    if (!book) throw new AppError(404, "book not found");
    res.json(book);
  });

  app.post("/books", async (req, res) => {
    const parsed = NewBook.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(400, "invalid book", z.flattenError(parsed.error).fieldErrors);
    }
    const book = await store.create(parsed.data);
    res.status(201).json(book);
  });

  app.get("/boom", () => {
    throw new Error("a bug: this stack trace must stay on the server");
  });

  app.use(errorHandler);
  return app;
}
```

Remove the `/boom` route before the end of the session; it is a demo of a bug.

**Checked against this exact code:** a bad `POST` returns 400 with `title`, `author` and `slug` messages; `/books/99` returns 404; `/boom` returns 500 with the generic message and logs the stack; the fourth request at a limit of 3 returns 429 with `Retry-After`.

### Classwork (20 min)

1. **Validation with a regex.** Everyone picks one field in their own project and writes a Zod rule for it that includes a regex, with a custom message. Acceptance: the same bad input that used to pass now returns 400 through the schema, and a value in the right shape still passes.
2. **Rate limiting.** Add `express-rate-limit` to your own app, lower the limit to 3, confirm a `429`, then set it back to a sensible number. Acceptance: the fourth request in a minute answers 429 with a `Retry-After` header.

### Homework (~1 hr)

Add to your own project:

- Zod validation on `POST`, returning 400 with field-level messages, including at least one regex rule
- The central error handler, with no stack traces in responses
- 404 for missing records
- The rate limiter on the whole API
- CORS enabled for the origin your frontend runs from
- The endpoint table in your README

Stretch, optional: `?limit=` and `?offset=` on your list endpoint.

**Acceptance:** bad input returns 400 with useful messages; the regex rule rejects a malformed value and accepts a good one; a missing ID returns 404; no stack traces reach the client; the rate limiter answers 429 when exceeded; `npm run typecheck` passes; README table present; a page on another origin can read a response (with no frontend yet, the response carries an `Access-Control-Allow-Origin` header).

### Common mistakes, and what to say

- **Validating in three places.** Pick the boundary; validate there.
- **500 for user error, 200 for failures.** Correct firmly.
- **Error middleware with three parameters.** Express treats it as ordinary middleware and the student cannot see why nothing works.
- **Inconsistent error shapes between endpoints.**
- **Believing CORS protects the API.** It tells browsers which pages may read responses. Thunder Client and `curl` ignore it entirely, which is why only a browser can show a CORS error.
- **A regex with no anchors.** `abc123` passes a "letters only" check.
- **A clever email regex.** Use `z.email()`; do not write your own.
- **A rate limiter registered after the routes.** Order again.
- **Locking yourself out in development** by leaving the limit at 3. Say it before it happens.
- **Wrapping every handler in a catch-all function** because a tutorial said so. That is Express 4 advice.
- **`req.body as NewItem` once a schema exists.** The schema is the check and the inferred type is the result; a cast next to it undoes the point.

### Official reading

Optional, from the official Node.js Learn site. Post the links in the session's text channel; nobody is required to read them.

- [Security Best Practices](https://nodejs.org/learn/getting-started/security-best-practices) (the sections on denial of service, prototype pollution and malicious modules)
- [Don't Block the Event Loop](https://nodejs.org/learn/asynchronous-work/dont-block-the-event-loop) (a second reading; it includes a section on regular expressions)

---

## Session 7 (Tue 8 Dec) — PostgreSQL and Real Persistence

**One sentence to pin in the text channel:** *The ORM will faithfully execute your bad schema.*

> **Deliberate choice: raw SQL, no ORM.** With fifteen hours in total, teaching Prisma means teaching a *tool* instead of a *concept*, and students leave able to operate an abstraction they cannot see through. Parameterized SQL with `pg` is roughly the same amount of code at this project size and teaches what is actually happening. ORMs go in "where to go next" — where they belong, since they are far easier to evaluate once you know what they hide.

**Objective.** Students can model a small domain in tables with sensible constraints, write the SQL, and connect it safely from Node.

### Review (10 min)

Send the PostgreSQL setup instructions **before this session**, not during. Expect two or three people without a working database — pair them, fix it afterwards. Review the session 6 submissions: unanchored regexes and limiters registered late are the likely ones.

### Concept (20 min)

**Why a database.** Safe concurrent writes, querying without loading everything, integrity constraints, surviving a crash. The motivation is the JSON file from session 5, and you demonstrate its limits instead of describing them: every save rewrites the whole file; two overlapping requests both read the old contents and one write is lost (session 2's event loop, again); a crash mid-write leaves a broken file; and there is no way to ask a question without loading all of it. Let the lost writes land before explaining anything.

**Tables, rows, columns**, and the types worth knowing: `text`, `integer`, `timestamptz` (always with timezone), `uuid`.

**Keys**: primary keys, foreign keys, and what referential integrity actually prevents.

**Constraints**: `NOT NULL`, `UNIQUE`, `CHECK`, and defaults. The database refuses bad data even when the code forgets to. Session 8 relies on `UNIQUE` for email addresses.

**Relationships**: one-to-many — the foreign key lives on the "many" side, and this is the most common relationship in existence. Many-to-many — a junction table, and there is no other way.

**SQL essentials**: `SELECT`, `WHERE`, `ORDER BY`, `LIMIT`, `INSERT ... RETURNING`, `UPDATE`, `DELETE`, and one `JOIN`.

**Indexes, in one paragraph.** An index is a sorted shortcut to rows, used by columns you filter or join on. A primary key and a `UNIQUE` constraint create one for you. Do not index everything: each index slows writes.

**Transactions, in one paragraph.** Two writes that must succeed together go inside `BEGIN` and `COMMIT`; if anything fails, `ROLLBACK` leaves nothing behind. In `pg` that means taking one client from the pool, running the statements on it, and releasing it.

**Connecting from Node**: the `pg` package, a connection pool rather than a connection per request, and the connection string in `DATABASE_URL`, read from the environment.

**Parameterized queries.** Demonstrate SQL injection with string concatenation, then prevent it. This demo should be slightly alarming, because it is.

### Live build (35 min)

1. **Design the schema on a shared screen with everyone.** Open a blank file or a shared drawing tool, screen-share it, and sketch it live. Argue about it. The arguing is the lesson — let two students disagree and adjudicate openly. Include a `UNIQUE` or `CHECK` constraint.
2. **Create the tables. Insert data. Run a `JOIN`.**
3. **Scripted failure:** delete a parent row that has children. Watch the foreign key refuse. Explain why that refusal is a *feature*.
4. **Break the file.** With the JSON-file version of the project running, fire twenty `POST` requests at once from a short script (`Promise.all`) and count what was stored. It will be far fewer than twenty, and sometimes the file is corrupted and no longer parses. Connect it to session 2: several handlers read the same old file, each adds one item, and the last write wipes out the others.
5. **Replace the store with real queries.** The routes do not change; only the store passed to `createApp` does. That is what session 5's structure was for, and the `Store` interface is what makes it safe: leave a method out of the new store and `npm run typecheck` says so at once. Install `pg` and `@types/pg` (`-D`). `pool.query<Item>(...)` types the rows, but it is a statement about the database, not a check of it. Run the same twenty requests again. All twenty are stored. This moment is the point of the session. Read the connection string from `DATABASE_URL`.
6. **SQL injection**, then the parameterized fix.
7. **A transaction.** Insert two related rows in one transaction, make the second fail on purpose, and show that the first is gone too. Release the client in a `finally` block.

If time runs short, say step 7 instead of showing it.

#### Run sheet: minute by minute

The deck for this session is still a stub, so the "Talk" column says what a slide or a drawing would cover. The finished code is in `docs/demo/s07`; **the SQL and the `pg` store in it were run against a real PostgreSQL 18** (and the twenty-request test, the injection demo and the rollback demo gave the results quoted below). Type everything; do not paste. Before the session you need a database of your own and a `.env` that points at it:

```
DATABASE_URL=postgres://user:password@localhost:5432/books
```

Create an empty database called `books` first (`createdb books`, or the host's web page). Students with `psql` can run SQL there; everyone can run it through the small Node script in V2.

| Minutes | You do | Talk | VS Code |
|---|---|---|---|
| 0–10 | Review session 6: unanchored regexes, limiters registered late. Pair anyone without a working database | | the student's repo |
| 10–30 | Concept | why a database (the file's limits), tables and types, keys, constraints, one-to-many and many-to-many, the SQL essentials, indexes and transactions in a paragraph each, the pool, parameterized queries | none |
| 30–37 | Design the schema on a shared screen | let two students disagree; include a `UNIQUE` or a `CHECK` | V1 |
| 37–41 | Create the tables, insert, `JOIN` | | V2 |
| 41–43 | The scripted failure: a foreign key refuses | a refusal is a feature | V3 |
| 43–45 | **Pause** | | none |
| 45–50 | Break the file | session 2's event loop, again | V4 |
| 50–59 | Replace the store with real queries | the routes do not change | V5 |
| 59–63 | SQL injection, then the fix | slightly alarming, because it is | V6 |
| 63–65 | A transaction | | V7 |
| 65–85 | **Classwork** | | none |
| 85–90 | Wrap-up: homework, acceptance, `git tag session-07` | | push |

If you fall behind, say V7 instead of showing it.

**V1. Design the schema (7 min).** Screen-share a blank file and sketch it with the room. For the demo: a book has a title, a slug and one author; an author has a name and can have many books. When you are done, `schema.sql`:

```sql
DROP TABLE IF EXISTS books;
DROP TABLE IF EXISTS authors;

CREATE TABLE authors (
  id   integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL UNIQUE
);

CREATE TABLE books (
  id         integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title      text NOT NULL CHECK (length(title) > 0),
  slug       text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  author_id  integer NOT NULL REFERENCES authors (id),
  created_at timestamptz NOT NULL DEFAULT now()
);
```

Read it out: the foreign key lives on the "many" side, `timestamptz` and never text for a time, the database repeats the slug rule so it refuses bad data even when the code forgets. The `DROP TABLE` lines are there because in development the data is fake; real data would need a migration, say so.

**V2. Create the tables, insert, `JOIN` (4 min).** Install the driver: `npm install pg` and `npm install -D @types/pg`. `src/db.ts`:

```ts
import pg from "pg";

// One pool for the whole program, not one connection per request.
export const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
```

and `src/init-db.ts`, which applies the schema without needing `psql`:

```ts
import { readFile } from "node:fs/promises";
import path from "node:path";
import { pool } from "./db";

const sql = await readFile(path.join(import.meta.dirname, "..", "schema.sql"), "utf-8");
await pool.query(sql);
console.log("schema applied");
await pool.end();
```

Add the script `"db:init": "tsx --env-file=.env src/init-db.ts"` and run `npm run db:init`. Then, in `psql` (or any SQL client):

```sql
INSERT INTO authors (name) VALUES ('Frank Herbert'), ('Stanislaw Lem');
INSERT INTO books (title, slug, author_id) VALUES ('Dune', 'dune', 1), ('Dune Messiah', 'dune-messiah', 1), ('Solaris', 'solaris', 2);

SELECT b.title, a.name
FROM books b
JOIN authors a ON a.id = b.author_id
ORDER BY b.title;
```

Three rows, each book next to its author's name.

**V3. The scripted failure: the foreign key refuses (2 min).** `DELETE FROM authors WHERE id = 1;` answers `update or delete on table "authors" violates foreign key constraint "books_author_id_fkey" on table "books"`. Say why that refusal is a feature: no book is left pointing at an author who is gone.

**V4. Break the file (5 min).** With session 6's file-backed server still running (`npm run dev`), run `scripts/twenty.ts`, which sends twenty `POST` requests in the same moment:

```ts
// Sends twenty POST requests at the same moment and counts how many were stored.
const base = process.env.BASE ?? "http://localhost:3000";

const statuses = await Promise.all(
  Array.from({ length: 20 }, (_, i) =>
    fetch(`${base}/books`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: `Book ${i + 1}`, author: "Test Author", slug: `book-${i + 1}` }),
    }).then((res) => res.status),
  ),
);

const books = (await (await fetch(`${base}/books`)).json()) as { slug: string }[];
console.log("statuses:", [...new Set(statuses)].join(", "));
console.log(`stored: ${books.filter((b) => b.slug.startsWith("book-")).length} of 20`);
```

Run `npx tsx scripts/twenty.ts`. Every request answered `201`, and **one** book was stored (checked). The file holds one row, because all twenty handlers read the same old file, each added one book, and the last write wiped out the rest. Connect it to session 2: this is the event loop, interleaving real work. Stop the server.

**V5. Replace the store (9 min).** The routes do not change; only the store passed to `createApp` does. `src/pg-store.ts`:

```ts
import type { Pool } from "pg";
import type { Book, Store } from "./store";

const SELECT_BOOKS = `
  SELECT b.id, b.title, b.slug, a.name AS author
  FROM books b
  JOIN authors a ON a.id = b.author_id`;

export function createPgStore(pool: Pool): Store {
  return {
    async list() {
      const { rows } = await pool.query<Book>(`${SELECT_BOOKS} ORDER BY b.id`);
      return rows;
    },

    async get(id) {
      const { rows } = await pool.query<Book>(`${SELECT_BOOKS} WHERE b.id = $1`, [id]);
      return rows[0];
    },

    async create(input) {
      const client = await pool.connect();
      try {
        await client.query("BEGIN");
        const author = await client.query<{ id: number }>(
          `INSERT INTO authors (name) VALUES ($1)
           ON CONFLICT (name) DO UPDATE SET name = EXCLUDED.name
           RETURNING id`,
          [input.author],
        );
        const book = await client.query<{ id: number }>(
          `INSERT INTO books (title, slug, author_id) VALUES ($1, $2, $3) RETURNING id`,
          [input.title, input.slug, author.rows[0]!.id],
        );
        await client.query("COMMIT");
        return { id: book.rows[0]!.id, ...input };
      } catch (err) {
        await client.query("ROLLBACK");
        throw err;
      } finally {
        client.release();
      }
    },
  };
}
```

Say what is new: the API still takes and returns an `author` string, but underneath it is now a row in `authors`, found or created by name; `list` and `get` use the `JOIN` from V2; every value goes in through `$1`, `$2`, never into the string. `create` uses a transaction because it does two inserts (V7). Two TypeScript points: `pool.query<Book>(...)` tells the compiler what to expect but is **not a check** (the database knows nothing about `Book`: a column renamed in `schema.sql` would still compile), and if you leave one method out of `createPgStore` the compiler refuses at once, which is what the `Store` interface was for.

Swap it in, `src/server.ts`:

```ts
import { createApp } from "./app";
import { pool } from "./db";
import { createPgStore } from "./pg-store";

const app = createApp({
  store: createPgStore(pool),
  corsOrigin: process.env.CORS_ORIGIN ?? "http://localhost:5500",
  limit: Number(process.env.RATE_LIMIT ?? 100),
});

const port = Number(process.env.PORT ?? 3000);
app.listen(port, () => console.log(`http://localhost:${port}`));
```

Run `npm run db:init` once more (it drops the tables, so the twenty-request test starts clean), `npm run dev`, and run `scripts/twenty.ts` again: **twenty of twenty stored** (checked). That moment is the point of the session. Put `.env.example` in the repository with `DATABASE_URL=postgres://user:password@localhost:5432/books` and no real password.

**V6. SQL injection, then the fix (4 min).** `scripts/sql-demo.ts` has the whole sequence; the part to show is two lines:

```ts
const evil = "nope' OR '1'='1";
await run("injection: string concatenation", `SELECT title FROM books WHERE slug = '${evil}'`);
await run("injection: parameterized", "SELECT title FROM books WHERE slug = $1", [evil]);
```

with `run` as a small helper that calls `pool.query` and prints the rows. The concatenated version returns **every book**; the parameterized one returns none. The same demo script also shows the constraints refusing bad data, with the real messages: an empty title (`books_title_check`), a bad slug (`books_slug_check`), a duplicate slug (`books_slug_key`), a book for an author that does not exist (`books_author_id_fkey`).

**V7. A transaction (2 min).** `scripts/transaction-demo.ts` creates a book with a brand-new author but a slug that is already taken, so the second insert fails after the first:

```ts
console.log("authors before:", await authors());
try {
  // 'dune' is already taken, so the book insert fails AFTER the new author was inserted.
  await store.create({ title: "Another Dune", slug: "dune", author: "Brand New Author" });
} catch (err) {
  console.log("create failed:", err instanceof Error ? err.message : err);
}
console.log("authors after: ", await authors(), "(Brand New Author is gone: the transaction rolled back)");
```

The new author is gone. Point at the `finally` block that releases the client: if you forget it, the pool runs dry after a few requests and everything hangs.

**Things to say that you will be asked.** A duplicate slug through the API currently comes back as `500 Something went wrong`, because the error handler does not know about PostgreSQL's unique-violation code (`23505`). Session 8 handles it for email addresses; students may want it for slugs. A failed insert also uses up an identity number, so ids can have gaps: that is normal.

### Classwork (20 min)

1. **A `JOIN` by hand.** Working against the tables just created in the live build: everyone writes and runs a `JOIN` that answers a real question about the data on screen (for the demo subject, something like "every book by one author"). Acceptance: the query runs without error and returns rows that actually answer the question asked, not just a syntactically valid `SELECT *`.
2. **A constraint that bites.** Try to insert a row that breaks a `UNIQUE` or `CHECK` rule and read the error. Acceptance: you can say which constraint refused it, from the error message.

### Homework (~1 hr)

- Design your schema — two tables with proper keys and at least one constraint
- Create it with a `.sql` file committed to your repository
- Replace the JSON-file store with real queries, parameterized everywhere, with the connection string in `DATABASE_URL` and an entry for it in `.env.example`
- Retire the JSON store and its check script together

**Acceptance:** schema file present and runnable on an empty database; the twenty-request script stores all twenty; no string-concatenated SQL anywhere; `DATABASE_URL` read from the environment; `npm run typecheck` still passes.

### Common mistakes, and what to say

- **A new connection per request**, exhausting the pool.
- **String-concatenated queries.** Return to the injection demo every time you see one.
- **Timestamps as strings, or without a timezone.**
- **Skipping foreign keys "for flexibility."** This is how orphaned rows happen.
- **Many-to-many as a comma-separated column.** It always looks fine at first.
- **Forgetting to release the client** after a transaction. The pool runs dry after a few requests and everything hangs.
- **A password or connection string in the code.** It goes in `.env`, which `.gitignore` already covers.
- **Treating `query<Item>` as proof.** The generic tells the compiler what to expect; the database does not know about it. A column renamed in `schema.sql` and not in the type still compiles.

### Official reading

Optional. nodejs.org/learn has no database pages; the references are the project documentation.

- [The PostgreSQL tutorial](https://www.postgresql.org/docs/current/tutorial.html)
- [node-postgres documentation](https://node-postgres.com/)

---

## Session 8 (Thu 10 Dec) — Authentication and JWT

**One sentence to pin in the text channel:** *Authentication asks who you are. Authorization asks what you may do. Mixing them up is how data leaks.*

> **Why this session exists.** Miranda asked for it, and it is the right call: almost every real API needs login, and almost every beginner implementation is unsafe. The aim is not to make students security engineers. It is to make them do the four things that matter correctly (hash passwords, sign and verify tokens, check ownership, limit login attempts) and to know that the rest of the field exists.

**Objective.** Students can register and log in users with hashed passwords, issue and verify a JWT, protect routes, and make sure one user cannot touch another user's data.

### Review (10 min)

Check the session 7 homework: schema file present, parameterized queries, `DATABASE_URL` from the environment. Expect one or two string-concatenated queries; show the injection demo again in thirty seconds. Confirm everyone ran the `npm install argon2 jsonwebtoken` pre-flight. Anyone who could not install `argon2` switches to `bcryptjs` now; the lesson is identical and the function names are `hash` and `compare`.

### Concept (25 min)

**Two questions, two words.** *Authentication*: who is this? *Authorization*: may this person do this? Login answers the first. Every route that touches data must also answer the second. Say the pinned sentence now and again at the end.

**Never store passwords.** Store a hash: a one-way function of the password. When the user logs in, hash what they typed and compare. A database leak then reveals hashes, not passwords.

**Not any hash.** A fast hash such as SHA-256 is wrong for passwords, because a fast hash is also fast to guess against. Password hashing is deliberately slow and uses a random *salt*, so identical passwords produce different hashes. This series uses **argon2** (the `argon2id` variant, which OWASP recommends first); on a laptop one hash takes about a tenth of a second, and that cost is the feature. Node's built-in `crypto.scrypt`, which the official security guidance mentions, is a fine alternative with no install. Never write your own scheme.

**A login error says as little as possible.** "Wrong email or password", the same message and the same status for an unknown email and for a wrong password. Otherwise the login form tells an attacker which emails have accounts.

**What a JWT is.** Three parts separated by dots: a header, a payload (the claims, such as the user's id `sub` and an expiry `exp`), and a signature made with a secret only the server knows. The server signs a token at login; the client sends it back on every request; the server checks the signature. **Signed is not encrypted.** Anyone can read the payload, so nothing secret goes in it. The signature only proves nobody changed it.

**The rules for using one safely:**

- The secret comes from the environment (`JWT_SECRET`), is long and random, and is never in Git
- Pin the algorithm when verifying (`algorithms: ["HS256"]`), so a token cannot choose its own
- Give every token an expiry, short for access (about an hour for this project)
- Never put a password or a hash in a token

**What a JWT cannot do.** A server cannot cancel one before it expires, because nothing is stored. The usual answer in real systems is a short-lived access token plus a longer-lived refresh token. That is beyond this series; name it so students do not think the problem is solved.

**Where the client keeps it.** This course sends the token in an `Authorization: Bearer <token>` header. The browser's storage options each have a cost: a token in `localStorage` can be read by any script that runs on the page (an XSS bug), while an `httpOnly` cookie cannot, but then the server must deal with cross-site request forgery. Neither is free. State the trade-off and move on.

**Three status codes, used precisely.**

- **400**: the request itself is malformed (the Zod check from session 6)
- **401**: not authenticated (no token, a bad token, an expired one)
- **403**: authenticated, but not allowed
- **404**: for someone else's record, this is often better than 403, because it does not even confirm the record exists

**Ownership.** The table gets a `user_id`. Every query for a user's data includes it (`WHERE id = $1 AND user_id = $2`). Checking that someone is logged in is not enough; checking that *this* record is *theirs* is the part beginners forget, and the one that causes real breaches.

**Login attempts are rate-limited.** Session 6's limiter returns, stricter, on the login route only (for instance 10 attempts per 15 minutes). It slows password guessing. The `Authorization` header also means the browser now preflights every request, which session 6 already prepared for.

### Live build (30 min)

1. **A `users` table.** `id`, `email` with a `UNIQUE` constraint, `password_hash`, `created_at`. Add `user_id` to the main resource, referencing `users`. In development the data is fake, so drop and recreate the tables from `schema.sql` rather than writing a migration. Say that real data would need a migration.
2. **Register.** Zod checks the email (`z.email()`) and a password of at least 10 characters; `argon2.hash` produces the hash; the store inserts the user; the answer is 201 with the id and email, **never the hash**. A duplicate email trips the `UNIQUE` constraint (error code `23505` in `pg`), which the handler turns into a 409.
3. **Look at what was stored.** Open the row in `psql`. The hash starts with `$argon2id$`. Register two users with the same password and show that the hashes differ.
4. **Login.** Find the user by email; `argon2.verify`; on any failure the same 401 and the same message. On success `jwt.sign` with `sub`, an expiry, and `algorithm: "HS256"`, secret from `process.env.JWT_SECRET`. Generate a real secret live with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` and put it in `.env`, with a placeholder in `.env.example`. `process.env.JWT_SECRET` is `string | undefined`, so the compiler asks what happens when it is missing; the answer is to stop at startup with a clear message, not to sign tokens with `undefined`.
5. **Read the token.** Split it on the dots and decode the middle part with `Buffer.from(part, "base64url").toString()`. Everyone sees their own user id in plain text. This is the clearest way to fix "signed is not encrypted" in memory.
6. **`requireAuth` middleware.** Read the `Authorization` header, check it starts with `Bearer `, `jwt.verify` with `algorithms: ["HS256"]`, set `req.user`, call `next()`. Anything else is a 401. Register it on the item routes. Two TypeScript points, both worth saying aloud. `jwt.verify` returns `string | JwtPayload`, so narrow it (a string payload is a 401) before reading `sub`. And `req.user` needs a declaration: a `declare global { namespace Express { interface Request { user?: { id: number } } } }` block next to `requireAuth` adds it to Express's `Request`, and being only a type it is erased before the code runs.
7. **Scripted failure: a tampered token.** Take a valid token, change one character in the payload (for example edit the user id), keep the old signature, and call a protected route. Read the `JsonWebTokenError: invalid signature`, watch the 401. Then try a token whose header says `alg: none` and show that pinning the algorithm rejects it too.
8. **Ownership.** Add `user_id` to the insert and to every select, update and delete on the main resource. Log in as two users. User B asks for user A's item by id and gets a 404. Show what happens without the `user_id` check first, and let it land that user B can read user A's data.
9. **Login rate limit.** A second `rateLimit` on `/auth/login` only, with a low limit. Hit it with Thunder Client (or `curl`) until the 429.
If time runs short, say step 9 instead of showing it; the homework covers it. Everything in this session was checked by hand in Thunder Client. Say that session 9 turns these checks into tests that run in a second, including the hash and the expired token.

#### Run sheet: minute by minute

The deck for this session is still a stub, so the "Talk" column says what a slide or a drawing would cover. The finished code is in `docs/demo/s08`; **it was run against a real PostgreSQL 18**, and `scripts/auth-check.ts` there runs the whole story below (registration, login, tampering, ownership, the rate limit) and printed what is quoted here. Type everything; do not paste. Everything in this session is checked by hand in Thunder Client; session 9 turns it into tests.

Before the session: confirm everyone ran `npm install argon2 jsonwebtoken` (the pre-flight). npm 11 prints `install-scripts` warnings for some packages; checked: `argon2` loads and hashes anyway, so tell people the warning is not an error. Anyone whose `argon2` fails switches to `bcryptjs`.

| Minutes | You do | Talk | VS Code |
|---|---|---|---|
| 0–10 | Review session 7: schema file, parameterized queries, `DATABASE_URL`. Show the injection demo again in thirty seconds | | the student's repo |
| 10–35 | Concept | authentication against authorization, never store passwords, not a fast hash, the generic login error, what a JWT is and is not, the safe-use rules, what it cannot do, where the client keeps it, 400/401/403/404, ownership, the login rate limit | none |
| 35–40 | The `users` table, and registration | | V1, V2 |
| 40–44 | Look at what was stored | | V3 |
| 44–46 | **Pause** | | none |
| 46–51 | Login, and reading the token | | V4, V5 |
| 51–55 | `requireAuth` | | V6 |
| 55–58 | The scripted failure: a tampered token | | V7 |
| 58–63 | Ownership | the part beginners forget | V8 |
| 63–65 | A stricter limit on login | | V9 |
| 65–85 | **Classwork** | | none |
| 85–90 | Wrap-up: homework, acceptance, the hosting guide, `git tag session-08` | | push |

If you fall behind, say V9 instead of showing it. Do not cut V7 or V8.

**V1. The `users` table (3 min).** In `schema.sql` add the table and a `user_id` on `books`, and drop in the right order (children first):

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

-- authors is unchanged

CREATE TABLE books (
  id         integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id    integer NOT NULL REFERENCES users (id),
  title      text NOT NULL CHECK (length(title) > 0),
  slug       text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  author_id  integer NOT NULL REFERENCES authors (id),
  created_at timestamptz NOT NULL DEFAULT now()
);
```

Run `npm run db:init` (it drops and recreates; in development the data is fake, and real data would need a migration).

**The `Store` changes shape here.** Every method now takes the user, so a user can only ever see their own books, and the routes will pass `req.user.id`. `src/store.ts` becomes:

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

(The JSON file store and `try-store.ts` were retired in the session 7 homework.) In `src/pg-store.ts` the three queries gain the user: `list` is `... WHERE b.user_id = $1 ORDER BY b.id`, `get` is `... WHERE b.id = $1 AND b.user_id = $2` with `[id, userId]`, and `create` inserts `user_id` as the first column: `INSERT INTO books (user_id, title, slug, author_id) VALUES ($1, $2, $3, $4)`. Run `npm run typecheck`: it now lists every route that must change. That is the interface doing its job.

**V2. Registration (5 min).** Install `npm install argon2 jsonwebtoken` and `npm install -D @types/jsonwebtoken` if they have not. In `src/schema.ts` add:

```ts
export const Credentials = z.object({
  email: z.email("enter a valid email"),
  password: z.string().min(10, "use at least 10 characters"),
});
```

`src/users.ts`, the second store, for people:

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

The `UNIQUE` constraint from V1 does the work: a duplicate email raises PostgreSQL error `23505`, and the store turns it into `undefined`. In `app.ts`, `createApp` now takes `users` and `secret` as well as `store` (the finished file is at the end of this run sheet). The registration route:

```ts
  app.post("/auth/register", async (req, res) => {
    const parsed = Credentials.safeParse(req.body);
    if (!parsed.success) throw new AppError(400, "invalid input", z.flattenError(parsed.error).fieldErrors);

    const user = await users.create(parsed.data.email, await argon2.hash(parsed.data.password));
    if (!user) throw new AppError(409, "that email is already registered");
    res.status(201).json({ id: user.id, email: user.email }); // never the hash
  });
```

(`import argon2 from "argon2";` at the top.) Say what the response object is: built by hand, never the row. Register a user in Thunder Client: `201 {"id":1,"email":"nino@example.com"}`. Register it again: `409`. Send `{ "email": "nope", "password": "short" }`: `400`, one message per field.

**V3. Look at what was stored (4 min).** In `psql`: `SELECT email, password_hash FROM users;`. The hash starts `$argon2id$v=19$m=65536,t=3,p=4$`: the algorithm, its settings, the random salt, then the hash. Register a second user with the same password and show that the hashes are different. Say that one hash takes about a tenth of a second and that cost is the feature.

**V4. Login (5 min).** `src/auth.ts`, first the signing:

```ts
import jwt from "jsonwebtoken";

export function signToken(userId: number, secret: string): string {
  return jwt.sign({}, secret, { subject: String(userId), expiresIn: "1h", algorithm: "HS256" });
}
```

and the route, in `app.ts`:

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

Show that an unknown email and a wrong password get the same `401` and the same message (checked). Generate a real secret live and put it in `.env`, with a placeholder in `.env.example`:

```
node -e "console.log('JWT_SECRET=' + require('crypto').randomBytes(32).toString('hex'))"
```

`process.env.JWT_SECRET` is `string | undefined`, so the compiler asks what happens when it is missing. The answer is to stop at startup with a clear message, not to sign tokens with `undefined`. `src/server.ts`:

```ts
import { createApp } from "./app";
import { pool } from "./db";
import { createPgStore } from "./pg-store";
import { createPgUserStore } from "./users";

const secret = process.env.JWT_SECRET;
if (!secret) {
  console.error("JWT_SECRET is not set. Add it to .env (see .env.example).");
  process.exit(1);
}

const app = createApp({
  store: createPgStore(pool),
  users: createPgUserStore(pool),
  secret,
  corsOrigin: process.env.CORS_ORIGIN ?? "http://localhost:5500",
  limit: Number(process.env.RATE_LIMIT ?? 100),
});

const port = Number(process.env.PORT ?? 3000);
app.listen(port, () => console.log(`http://localhost:${port}`));
```

**V5. Read the token (1 min).** Log in, copy the token, and in a terminal:

```
node -e "console.log(Buffer.from(process.argv[1].split('.')[1], 'base64url').toString())" PASTE_THE_TOKEN_HERE
```

It prints `{"iat":...,"exp":...,"sub":"1"}`: the user's id in plain text, with no secret needed. This is the clearest way to fix "signed is not encrypted" in memory.

**V6. `requireAuth` (4 min).** Complete `src/auth.ts`:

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

Two TypeScript points to say aloud. `jwt.verify` returns `string | JwtPayload`, so the token is untrusted until it has been verified **and** its shape checked: a string payload is a 401. And `req.user` needs the `declare global` block (checked: it passes `tsc` with `erasableSyntaxOnly` on, because it is only a type). In `app.ts` write `const authenticated = requireAuth(secret);` and put it in front of the three book routes: `app.get("/books", authenticated, ...)`. With no token: `401 {"error":"login required"}`; with the token in an `Authorization: Bearer ...` header in Thunder Client: `200`.

**V7. The scripted failure: a tampered token (3 min).** Take a valid token, decode the middle part, change `"sub":"1"` to `"sub":"2"`, encode it back, and keep the old signature. Call a protected route: `401 {"error":"invalid or expired token"}`, from `JsonWebTokenError: invalid signature`. The script that does it is in `scripts/auth-check.ts` (it builds the forged token in six lines). Then show a token whose header says `alg: none` (header `{"alg":"none","typ":"JWT"}`, the real payload, an empty signature): rejected too, because `verify` pins `algorithms: ["HS256"]`.

**V8. Ownership (5 min).** First show the problem. Create a book as user A (`POST /books`, `201`). Log in as user B and ask for A's book by id: **with the `user_id` condition removed from the `get` query, B reads A's book.** Let that land. Put the condition back (it is in the store from V1): B now gets `404 {"error":"book not found"}`, which does not even confirm the book exists, and B's own list is empty. Say the pinned sentence again: *authentication asks who you are; authorization asks what you may do; mixing them up is how data leaks.*

**V9. A stricter limit on login (2 min).** A second limiter on the login route only:

```ts
  const loginLimiter = rateLimit({ windowMs: 15 * 60_000, limit: 10, standardHeaders: "draft-7", legacyHeaders: false });

  app.post("/auth/login", loginLimiter, async (req, res) => { /* as before */ });
```

Send wrong passwords until it answers `429` (checked: the twelfth attempt does). Say that the whole-API limiter and this one both apply, and that the browser now preflights every request because of the `Authorization` header, which is what session 6 prepared for.

**The finished `src/app.ts`** (session 8 state; `docs/demo/s08/src/app.ts`):

```ts
import argon2 from "argon2";
import cors from "cors";
import express from "express";
import type { NextFunction, Request, Response } from "express";
import { rateLimit } from "express-rate-limit";
import { z } from "zod";
import { requireAuth, signToken } from "./auth";
import { AppError, errorHandler } from "./errors";
import { Credentials, NewBook } from "./schema";
import type { Store } from "./store";
import type { UserStore } from "./users";

function logger(req: Request, _res: Response, next: NextFunction) {
  console.log(`${req.method} ${req.url}`);
  next();
}

interface AppOptions {
  store: Store;
  users: UserStore;
  secret: string;
  corsOrigin?: string;
  limit?: number;
  loginLimit?: number;
}

export function createApp({ store, users, secret, corsOrigin = "http://localhost:5500", limit = 100, loginLimit = 10 }: AppOptions) {
  const app = express();

  app.use(logger);
  app.use(cors({ origin: corsOrigin }));
  app.use(rateLimit({ windowMs: 60_000, limit, standardHeaders: "draft-7", legacyHeaders: false }));
  app.use(express.json());

  app.get("/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  const loginLimiter = rateLimit({ windowMs: 15 * 60_000, limit: loginLimit, standardHeaders: "draft-7", legacyHeaders: false });

  app.post("/auth/register", async (req, res) => {
    const parsed = Credentials.safeParse(req.body);
    if (!parsed.success) throw new AppError(400, "invalid input", z.flattenError(parsed.error).fieldErrors);

    const user = await users.create(parsed.data.email, await argon2.hash(parsed.data.password));
    if (!user) throw new AppError(409, "that email is already registered");
    res.status(201).json({ id: user.id, email: user.email }); // never the hash
  });

  app.post("/auth/login", loginLimiter, async (req, res) => {
    const parsed = Credentials.safeParse(req.body);
    if (!parsed.success) throw new AppError(400, "invalid input", z.flattenError(parsed.error).fieldErrors);

    const user = await users.findByEmail(parsed.data.email);
    const ok = user !== undefined && (await argon2.verify(user.passwordHash, parsed.data.password));
    if (!user || !ok) throw new AppError(401, "wrong email or password"); // the same answer for both
    res.json({ token: signToken(user.id, secret) });
  });

  const authenticated = requireAuth(secret);

  app.get("/books", authenticated, async (req, res) => {
    const books = await store.list(req.user!.id);
    const max = typeof req.query.limit === "string" ? Number(req.query.limit) : books.length;
    res.json(books.slice(0, max));
  });

  app.get("/books/:id", authenticated, async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) throw new AppError(400, "id must be a whole number");
    const book = await store.get(req.user!.id, id);
    if (!book) throw new AppError(404, "book not found"); // also what someone else's book looks like
    res.json(book);
  });

  app.post("/books", authenticated, async (req, res) => {
    const parsed = NewBook.safeParse(req.body);
    if (!parsed.success) throw new AppError(400, "invalid book", z.flattenError(parsed.error).fieldErrors);
    res.status(201).json(await store.create(req.user!.id, parsed.data));
  });

  app.use(errorHandler);
  return app;
}
```

The `/boom` route is gone; `createApp` now takes `users` and `secret` as arguments, so session 9's tests can pass fakes and a test secret.

**Checked end to end** (`scripts/auth-check.ts`, real PostgreSQL): register `201`, the same email again `409`, bad input `400`, hashes start `$argon2id`, the same password gives two different hashes, wrong password and unknown email both `401` with the same message, no token `401`, a tampered token `401`, an `alg: none` token `401`, user B reading user A's book `404`, B's own list empty, and the twelfth wrong login `429`.

### Classwork (20 min)

1. **Protect one route.** In your own project, add `requireAuth` to a single existing route and confirm that a request without a token returns 401 and one with a valid token returns 200. Acceptance: both responses, shown with an API client.
2. **Break ownership on purpose.** Remove the `user_id` condition from one query, log in as two users, and show user B reading user A's record; then restore it. Acceptance: the student can describe the leak and the one-line fix.

Students who do not yet have the user table can use the one built live; the point is the middleware and the ownership check.

### Homework (~1 hr)

Add authentication to your own project:

- A `users` table in `schema.sql` and `user_id` on your main resource
- `POST /auth/register` and `POST /auth/login`, with the Zod check, argon2 hashing, a generic login error, and a JWT with an expiry
- `requireAuth` on every route that changes or returns user data
- Ownership: a user sees and changes only their own records, enforced in the SQL
- A stricter rate limit on `/auth/login`
- `JWT_SECRET` in `.env` and `.env.example`, never committed

**Acceptance:** register and login work; the `password_hash` column holds a string starting with `$argon2id$` (or the bcrypt prefix if you used `bcryptjs`); no response ever contains a password or a hash; a protected route returns 401 without a token and with a tampered one; a second user cannot read or change the first user's record; `JWT_SECRET` is read from the environment; `npm run typecheck` passes.

### Common mistakes, and what to say

- **Returning the user row, hash included.** Check the registration response first. Build the response object by hand instead of returning the row.
- **Different messages for "no such user" and "wrong password".** Say why; show the one-line fix.
- **A short or guessable `JWT_SECRET`**, or one committed to Git. Rotating it invalidates every token, which is the fix after a leak.
- **`jwt.verify(...) as { id: number }`.** A cast instead of narrowing. The token is untrusted input until it has been verified *and* its shape checked.
- **`jwt.decode` where `jwt.verify` was meant.** `decode` reads a token without checking it. It looks identical on screen and protects nothing.
- **Checking login but not ownership.** The most serious mistake in the series. Test it live with two accounts every time.
- **A token with no expiry.** It is valid forever.
- **Putting private data in the token.** It is readable by anyone who holds it.
- **Hashing passwords with a fast hash** such as SHA-256, or encrypting them instead of hashing them.
- **A 401 for "not allowed".** 401 means "I do not know who you are". "I know who you are and no" is 403.
- **Forgetting that the browser now preflights** and getting a CORS error on `Authorization`. The fix is in the `cors` configuration from session 6.

### Official reading

Optional, from the official Node.js Learn site. Post the links in the session's text channel; nobody is required to read them.

- [Security Best Practices](https://nodejs.org/learn/getting-started/security-best-practices) (the sections on brute-force protection, timing attacks and dependencies)
- [How to read environment variables from Node.js](https://nodejs.org/learn/command-line/how-to-read-environment-variables-from-nodejs)

---

## Session 9 (Tue 15 Dec) — Testing with Jest

**One sentence to pin in the text channel:** *Tests are what let you change code without being afraid of it.*

> **Why testing comes here.** Testing is taught once, after authentication, because by now there is something worth protecting: a login that must keep working, rules about who may see what, and a database behind it. Until this session students checked their work by hand in Thunder Client and with `npm run typecheck`. Say so at the start: they have felt the cost of checking by hand eight times, which is exactly why the next ninety minutes will not feel like a chore. The code was written to be testable from the start (`createApp({ store })`, a store passed in, `listen` kept out of `app.ts`), so this session collects the payoff of decisions made in sessions 3 and 5.

**Format:** a short review, a twenty-minute concept block, a thirty-five-minute live build, a twenty-minute classwork block, five minutes of closing.

**Objective.** Students can write unit tests with Jest for their own pure logic, test an Express API through its HTTP interface without starting a server, and keep tests away from real data.

| Minutes | Block |
|---|---|
| 0–10 | Review of session 8 |
| 10–30 | Concept |
| 30–65 | Live build |
| 65–85 | Classwork |
| 85–90 | Closing, and the demonstration brief |

### Review (10 min)

One or two mistakes from the session 8 submissions, usually ownership or a missing expiry. Fix them on screen. Then announce that nothing in the room has ever been tested automatically, and that today fixes that.

### Concept (20 min)

**Why test at all.** A test is a small program that runs your code and checks the answer. It is the cheapest way to find out that a change broke something, and the only way to find out quickly. It also forces one useful design question: *how do I call this without side effects?*

**Jest in five lines of vocabulary.** `test("name", fn)` (or `it`), `describe` to group, `expect(value).toBe(...)` for primitives and `.toEqual(...)` for objects and arrays, `.toThrow(...)` for errors, `await expect(promise).rejects.toThrow(...)` for async errors. `beforeEach` and `afterEach` for setup and cleanup. `test.each` for a table of inputs and expected outputs, which is the shortest way to cover a validation schema.

**Two kinds of test.** *Unit* tests run one function with no server and no database: a Zod schema, a password hash, a token check. *Integration* tests run the whole app, called the way a client would call it, through HTTP. `supertest` does this without opening a port, which is why `createApp` never calls `listen`. Session 5's decision pays off here.

**Isolation is the rule.** A test that reads or writes your real data is a bug waiting to happen. Tests get their own state: a fake store backed by an array for the routes, a temporary folder for anything that touches files, and a separate test database (`DATABASE_URL_TEST`, never the development one, because tests wipe tables) for the one test that proves the SQL.

**The TypeScript side.** Jest runs `.ts` files by using Node's own type stripping, so it needs no `ts-jest` and no Babel; the two options in `tsconfig.json` that kept the code inside that subset since session 5 are why this works. Tests import their vocabulary explicitly: `import { describe, expect, test } from "@jest/globals"`, which also keeps `tsc` quiet without extra type packages. Jest and ES modules need `node --experimental-vm-modules node_modules/jest/bin/jest.js`, put in the `test` script so nobody types it. It prints an `ExperimentalWarning`. Tell them that is expected and not their fault.

**`devDependencies`.** Jest, `supertest` and their types are dev dependencies because the running server never needs them. This answers a question session 1 raised.

**Node has its own test runner** (`node:test`, covered on nodejs.org/learn). The series uses Jest because Miranda asked for it and because it is what most teams use; the ideas (`describe`, `test`, assertions, isolation) transfer one to one.

### Live build (35 min)

1. **Install and run.** `npm install -D jest @jest/globals supertest @types/supertest`. Add the `jest.config.js` from the shared repository and the `test` script. Create one trivial test, run `npm test`, and look at the output.
2. **A unit test with `test.each`.** The Zod schema from session 6: a table of valid and invalid inputs, including the regex field. Run it. Then change the schema so one row fails and read the diff.
3. **Scripted failure:** change an expected value so a test fails. Read Jest's diff out loud: expected, received, the line. Then fix the test, not the code, and say why you checked which one was wrong first.
4. **The hash test.** Hash a password, check that the right one verifies and the wrong one does not, in a test that takes about a second (hashing is slow by design).
5. **An expired token.** Sign a token, move the clock with `jest.useFakeTimers({ now })` past its expiry, and expect `verify` to throw. No waiting.
6. **The first integration test, in five lines.** `request(createApp({ store })).get("/health")`, expect 200 and the body. This is the smallest integration test there is.
7. **A fake store.** The routes never import the real store; they receive it. Pass an object with the same methods backed by a plain array, typed as `Store`, so the compiler checks the fake against the real contract and the two cannot drift apart. The tests run in milliseconds, need no database, and cannot damage anything. This is the only place in the series where data lives in memory, and only inside tests. Say so: it is a test double, not a storage design.
8. **The authentication flow, end to end.** Register, log in, take the token, call a protected route with it, expect 200. Then call it with no token (401), with a tampered token (401), and as a second user for the first user's record (404 or 403, whichever you chose).
9. **Validation.** Send a bad body to `POST`, expect 400 and the field message.
10. **One test against the real database.** The test database, the schema applied, one registration and one create/read round trip. A fake store proves the routes are right; only the real database proves the SQL is right.
11. **Coverage, honestly.** `jest --coverage` prints a table of which lines ran. It shows what is *not* tested; it does not show that what is tested is correct. Aim at the paths that matter, not at the number.

If time runs short, say steps 10 and 11 instead of showing them. Do not cut steps 6 to 8: they are the point of the session.

#### Run sheet: minute by minute

The deck for this session is still a stub, so the "Talk" column says what a slide or a drawing would cover. The finished code is in `docs/demo/s09`; **all 16 tests in it passed on Node 26.13 with Jest 30.5, including the one that talks to a real PostgreSQL 18**, and every failure shown below was run to get its real message. Type everything; do not paste. Start from session 8's project: `createApp({ store, users, secret })` is what makes the tests below possible, and you collect the payoff of decisions made in sessions 3 and 5.

| Minutes | You do | Talk | VS Code |
|---|---|---|---|
| 0–10 | Review session 8 (usually ownership or a missing expiry). Say that nothing in the room has ever been tested automatically | | the student's repo |
| 10–30 | Concept | why test, the Jest vocabulary, unit against integration, `supertest` without a port, isolation, the TypeScript side, `devDependencies`, Node's own runner | none |
| 30–34 | Install and run | | V1 |
| 34–39 | A unit test with `test.each` | | V2 |
| 39–42 | The scripted failure: a red test | fix the test or the code? check which is wrong first | V3 |
| 42–44 | The hash test | | V4 |
| 44–46 | **Pause** | | none |
| 46–50 | An expired token, with no waiting | | V5 |
| 50–52 | The first integration test, five lines | | V6 |
| 52–56 | A fake store | a test double, not a storage design | V7 |
| 56–61 | The authentication flow, end to end | | V8 |
| 61–62 | A bad body | | V9 |
| 62–65 | One test on the real database, and coverage | | V10, V11 |
| 65–85 | **Classwork** | | none |
| 85–90 | Wrap-up: homework, acceptance, **post the demonstration checklist**, `git tag session-09` | | push |

If you fall behind, say V10 and V11 instead of showing them. **Do not cut V6 to V8: they are the point of the session.**

**V1. Install and run (4 min).**

```
npm install -D jest @jest/globals supertest @types/supertest
```

`jest.config.js` (it is in the shared repository):

```js
export default {
  transform: {},
  extensionsToTreatAsEsm: [".ts"],
};
```

Add the script `"test": "node --experimental-vm-modules node_modules/jest/bin/jest.js"`. Write one trivial test, `src/hello.test.ts`:

```ts
import { expect, test } from "@jest/globals";

test("one plus one", () => {
  expect(1 + 1).toBe(2);
});
```

`npm test`. Look at the output, including the `ExperimentalWarning: VM Modules is an experimental feature`: tell them that is expected and not their fault (it prints once per test worker, so you may see it several times later). Delete the trivial test. Also add `coverage` to `.gitignore` now.

**V2. A unit test with `test.each` (5 min).** `src/schema.test.ts`:

```ts
import { describe, expect, test } from "@jest/globals";
import { NewBook } from "./schema";

describe("NewBook", () => {
  const good = { title: "Dune", author: "Frank Herbert", slug: "dune" };

  test.each([
    ["a plain slug", "dune", true],
    ["with a hyphen", "dune-messiah", true],
    ["with a digit", "dune2", true],
    ["capitals and a space", "Bad Slug", false],
    ["a trailing hyphen", "trailing-", false],
    ["empty", "", false],
  ])("slug: %s", (_label, slug, valid) => {
    expect(NewBook.safeParse({ ...good, slug }).success).toBe(valid);
  });

  test("a missing title is reported on the title field", () => {
    const result = NewBook.safeParse({ ...good, title: "" });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe("title is required");
    }
  });
});
```

Say: this is session 6's printed table, now a test. Run it: seven tests pass. Test files import `describe`, `expect` and `test` from `@jest/globals` explicitly, which also keeps `tsc` happy with no extra type package.

**V3. The scripted failure: a red test (3 min).** Change `"Bad Slug", false` to `"Bad Slug", true` and run it. Jest prints the test name, `Expected: true`, `Received: false`, and an arrow at the exact line. (For objects and arrays it prints a `- Expected / + Received` diff; `toEqual([{ id: 1, title: "Dune Messiah" }])` against `[{ id: 1, title: "Dune" }]` shows the one line that differs.) Read it aloud, then **fix the test, not the code**, and say why you checked which one was wrong first.

**V4. The hash test (2 min).** `src/auth.test.ts`, first part:

```ts
import { afterEach, describe, expect, jest, test } from "@jest/globals";
import argon2 from "argon2";
import jwt from "jsonwebtoken";
import { signToken } from "./auth";

describe("password hashing", () => {
  test("the right password verifies and the wrong one does not", async () => {
    const hash = await argon2.hash("correct horse battery");
    expect(hash.startsWith("$argon2id$")).toBe(true);
    expect(await argon2.verify(hash, "correct horse battery")).toBe(true);
    expect(await argon2.verify(hash, "wrong password")).toBe(false);
  });
});
```

It takes a fraction of a second, because hashing is slow by design.

**V5. An expired token, with no waiting (4 min).** Add to the same file:

```ts
describe("tokens", () => {
  afterEach(() => {
    jest.useRealTimers();
  });

  test("a token stops working after it expires", () => {
    jest.useFakeTimers({ now: new Date("2026-12-15T10:00:00Z") });
    const token = signToken(7, "test-secret");
    expect(jwt.verify(token, "test-secret", { algorithms: ["HS256"] })).toMatchObject({ sub: "7" });

    jest.setSystemTime(new Date("2026-12-15T11:00:01Z")); // one second past the hour
    expect(() => jwt.verify(token, "test-secret", { algorithms: ["HS256"] })).toThrow("jwt expired");
  });
});
```

The clock moves; nobody waits an hour. The `afterEach` puts the real clock back so one test cannot disturb another.

**V6. The first integration test, in five lines (2 min).** `src/app.test.ts`, to begin with:

```ts
import { expect, test } from "@jest/globals";
import request from "supertest";
import { createApp } from "./app";

test("GET /health answers ok", async () => {
  const res = await request(createApp({ store: {} as never, users: {} as never, secret: "test-secret" })).get("/health");
  expect(res.status).toBe(200);
  expect(res.body).toEqual({ status: "ok" });
});
```

This is the smallest integration test there is: the whole app, called the way a client would call it, with **no port opened**, which is why `createApp` never calls `listen`. Say: session 5's decision pays off here. (`{} as never` is a placeholder for a store that `/health` never touches; the next step builds real fakes.)

**V7. A fake store (4 min).** Replace that file's start with the fakes. They have the same interfaces as the real stores and are backed by arrays:

```ts
import type { Book, Store } from "./store";
import type { User, UserStore } from "./users";

function createFakeStore(): Store {
  const rows: { userId: number; book: Book }[] = [];
  return {
    async list(userId) {
      return rows.filter((r) => r.userId === userId).map((r) => r.book);
    },
    async get(userId, id) {
      return rows.find((r) => r.userId === userId && r.book.id === id)?.book;
    },
    async create(userId, input) {
      const book = { id: rows.length + 1, ...input };
      rows.push({ userId, book });
      return book;
    },
  };
}

function createFakeUsers(): UserStore {
  const users: User[] = [];
  return {
    async findByEmail(email) {
      return users.find((u) => u.email === email);
    },
    async create(email, passwordHash) {
      if (users.some((u) => u.email === email)) return undefined;
      const user = { id: users.length + 1, email, passwordHash };
      users.push(user);
      return { id: user.id, email };
    },
  };
}

function makeApp() {
  return createApp({ store: createFakeStore(), users: createFakeUsers(), secret: "test-secret" });
}
```

Say what they are: the routes never import the real store, they **receive** it. The fakes are typed as `Store` and `UserStore`, so `npm run typecheck` fails the moment a fake drifts from the real contract (leave out `get` and see). The tests run in milliseconds and need no database. This is the only place in the series where data lives in memory, and only inside tests: a test double, not a storage design.

**V8. The authentication flow, end to end (5 min).** Add a helper and the tests:

```ts
async function registerAndLogin(app: ReturnType<typeof makeApp>, email: string) {
  const credentials = { email, password: "a long enough password" };
  await request(app).post("/auth/register").send(credentials).expect(201);
  const login = await request(app).post("/auth/login").send(credentials).expect(200);
  return login.body.token as string;
}

const dune = { title: "Dune", author: "Frank Herbert", slug: "dune" };

describe("the API", () => {
  test("register, log in, and call a protected route", async () => {
    const app = makeApp();
    const token = await registerAndLogin(app, "nino@example.com");

    const created = await request(app).post("/books").set("Authorization", `Bearer ${token}`).send(dune);
    expect(created.status).toBe(201);

    const list = await request(app).get("/books").set("Authorization", `Bearer ${token}`);
    expect(list.status).toBe(200);
    expect(list.body).toEqual([{ id: 1, ...dune }]);
  });

  test("no token gives 401", async () => {
    const res = await request(makeApp()).get("/books");
    expect(res.status).toBe(401);
  });

  test("a tampered token gives 401", async () => {
    const app = makeApp();
    const token = await registerAndLogin(app, "nino@example.com");
    const [header, payload, signature] = token.split(".");
    const forged = Buffer.from(JSON.stringify({ ...JSON.parse(Buffer.from(payload!, "base64url").toString()), sub: "2" })).toString("base64url");

    const res = await request(app).get("/books").set("Authorization", `Bearer ${header}.${forged}.${signature}`);
    expect(res.status).toBe(401);
  });

  test("a second user cannot read the first user's book", async () => {
    const app = makeApp();
    const tokenA = await registerAndLogin(app, "nino@example.com");
    const tokenB = await registerAndLogin(app, "luka@example.com");
    const created = await request(app).post("/books").set("Authorization", `Bearer ${tokenA}`).send(dune);

    const res = await request(app).get(`/books/${created.body.id}`).set("Authorization", `Bearer ${tokenB}`);
    expect(res.status).toBe(404);
  });
});
```

(Put the `/health` test from V6 inside the same `describe`, and add `beforeEach`-style isolation by creating a fresh `makeApp()` in each test, as above: no test depends on another's order.) Run it: register, log in, create and list; no token; a tampered token; a second user. This turns session 8's by-hand checks into a second of automatic work.

**V9. A bad body (1 min).** One more test inside the same `describe`:

```ts
  test("a bad body gives 400 and the field message", async () => {
    const app = makeApp();
    const token = await registerAndLogin(app, "nino@example.com");

    const res = await request(app).post("/books").set("Authorization", `Bearer ${token}`).send({ ...dune, slug: "Bad Slug" });
    expect(res.status).toBe(400);
    expect(res.body.details.slug).toEqual(["use lowercase letters, digits and hyphens"]);
  });
```

**V10. One test on the real database (2 min).** The fake store proves the routes are right; only the real database proves the SQL is right. `src/pg-store.test.ts`:

```ts
import { afterAll, beforeAll, describe, expect, test } from "@jest/globals";
import { readFile } from "node:fs/promises";
import path from "node:path";
import pg from "pg";
import { createPgStore } from "./pg-store";
import { createPgUserStore } from "./users";

// Runs only when a separate TEST database is configured. Tests wipe tables: never point this at your real data.
const url = process.env.DATABASE_URL_TEST;
const maybe = url ? describe : describe.skip;

maybe("the PostgreSQL store (test database)", () => {
  const pool = new pg.Pool({ connectionString: url });

  beforeAll(async () => {
    await pool.query(await readFile(path.join(import.meta.dirname, "..", "schema.sql"), "utf-8"));
  });

  afterAll(async () => {
    await pool.end();
  });

  test("a created book comes back from list, with its author", async () => {
    const user = await createPgUserStore(pool).create("nino@example.com", "hash");
    const store = createPgStore(pool);

    await store.create(user!.id, { title: "Dune", author: "Frank Herbert", slug: "dune" });

    const books = await store.list(user!.id);
    expect(books).toHaveLength(1);
    expect(books[0]).toMatchObject({ title: "Dune", author: "Frank Herbert", slug: "dune" });
  });
});
```

Say loudly: **`DATABASE_URL_TEST`, a separate database, never the development one: the first thing the file does is drop and recreate every table.** Without the variable the whole block is skipped (checked: `1 skipped, 15 passed`); with it (`DATABASE_URL_TEST=postgres://... npm test`) all 16 pass. If a student has no database ready, this is the test they skip.

**V11. Coverage, honestly (1 min).** `npm test -- --coverage` prints a table of which lines ran (checked: it works with the default provider and with `--coverageProvider=v8`). In the demo `app.ts` is at about 98% of lines and `pg-store.ts` at about 20%, because the fakes never touch it. It shows what is **not** tested; it does not show that what is tested is correct. Aim at the paths that matter, not at the number.

**Failures you can show, with the real messages.**

- **A test with no `await`, which stays green.** `request(app).get("/health").expect(404)` inside a test that is not `async` and does not `await` or `return` it: Jest prints `Tests: 1 passed` while `/health` answers `200` (checked). A floating `expect(promise).resolves.toBe(2)` is worse: the summary says it passed, and a stack trace crashes the process a moment later. Show one, then fix it with `await`.
- **A plain `import` of a type.** `import { Book } from "./store"` in a test file: `tsc` flags it (`'Book' is a type and must be imported using a type-only import when 'verbatimModuleSyntax' is enabled`), and Jest fails at runtime with `SyntaxError: The requested module './store' does not provide an export named 'Book'`. The fix is `import type { Book } from "./store"`.
- **Forgetting `--experimental-vm-modules`.** `npx jest` instead of `npm test` fails with `Must use import to load ES Module` and a long explanation. Use the `test` script.

**Checked:** `npm run typecheck` is clean with the tests included; `npm test` ran 4 suites, 16 tests (15 without a test database).

### Classwork (20 min)

1. **A schema table in your own project.** Write a `test.each` for your own validation schema with at least two valid and three invalid inputs, including the regex field. Acceptance: `npm test` prints the table passing.
2. **One integration test in your own project.** A request that should return 401 (no token) or 400 (bad body), using a fake store typed as `Store`. Acceptance: it passes, and it does not touch your database.

If someone finishes early, they write the ownership test (the second user gets 404) and then help a neighbour in the collaboration room.

### Homework (~1 hr)

Add tests to your own project:

- A `test.each` table for your schema (valid and invalid inputs, including the regex field)
- A hash test (right password verifies, wrong one does not) and an expired-token test using fake timers
- Integration tests with a fake store: register, log in and call a protected route (200); no token (401); tampered token (401); a second user asking for the first user's record (404 or 403)
- One bad-body test returning 400
- Optional, if your database is set up: one round trip against `DATABASE_URL_TEST`

Also, **make the project demonstration-ready** (the checklist is posted in the text channel, see "Before the demonstration" below), because the demonstration is on Thursday.

**Acceptance:** `npm test` passes with a schema table, one auth unit test (hash or expiry), and integration tests covering at least one 401 and one ownership check; no test touches your development database; `npm run typecheck` passes.

### Common mistakes, and what to say

- **An async test with no `await`.** It finishes before the assertion runs and passes without checking anything. Show it once: break the code on purpose and watch the test stay green. The same applies to a `supertest` call that is not awaited.
- **A test that touches the real data or the development database.** Run it twice; the second run fails or, worse, passes for the wrong reason. Tests wipe tables.
- **Tests that depend on each other's order.** Each test builds its own state, for example in `beforeEach`.
- **A fake store that drifts from the real one.** Typing it as `Store` is the defence: leave out a method and `npm run typecheck` says so.
- **Testing what the library does** rather than what your code promises. Do not test that Zod rejects a string; test that *your schema* rejects a bad slug.
- **A plain `import` of a type** (`import { Item } from "./store"`). `tsc` flags it under `verbatimModuleSyntax`, and Jest fails at runtime with an error that no export has that name. The fix is `import type`.
- **Forgetting `--experimental-vm-modules`.** Jest then refuses the test file with `Must use import to load ES Module` and a long explanation (checked on Node 26.13 with Jest 30.5). Use the `test` script, not `npx jest`.
- **Chasing the coverage number.** One hundred percent means every line ran, not that anything was checked.

### Official reading

Optional. Post the links in the session's text channel; nobody is required to read them.

- [Discovering Node.js's test runner (the built-in alternative to Jest)](https://nodejs.org/learn/test-runner/introduction)
- [Jest documentation](https://jestjs.io/docs/getting-started)
- [supertest on GitHub](https://github.com/forwardemail/supertest)

### Before the demonstration

After the session, post this checklist in the text channel. It doubles as the submission checklist for CS534:

- Run it from a fresh clone in a clean folder: install, copy `.env.example`, set `JWT_SECRET`, create the database from `schema.sql`, `npm run typecheck`, start. If it does not start there, it will not start anywhere else.
- The README says how to run it and has the endpoint table. `.env.example` contains no real secrets.
- There is seed data or a seed script, so the demo is not an empty list.
- The frontend calls the API with `fetch`, sends the `Authorization` header, and handles error responses (400, 401, 404), not only success. `CORS_ORIGIN` names the address the frontend runs on.
- `npm run typecheck` and `npm test` pass.
- Be ready to explain one design decision, the same question as in the demonstration.
- Optional: put it online (Part VIII). Do not start this on the 16th.

---

## Session 10 (Thu 17 Dec) — Demonstrations

**One sentence to pin in the text channel:** *Explaining your own work out loud is where you find out what you understood.*

**Format:** this session teaches nothing new. It is a demonstration session and a short close, and nothing else.

**Objective.** Each student shows their own API working and explains one decision in it.

| Minutes | Block |
|---|---|
| 0–5 | How it works |
| 5–80 | Demonstrations |
| 80–90 | Closing |

### How it works (5 min)

Say the rules once: about five minutes each (four, if more than twelve stay), show the API working, then explain **one** design decision. Volunteers go first; order the rest by who asks. Put a timer on the screen. No homework, no preparation beyond what is already in the repository.

### Demonstrations (75 min)

Each student shows the API working, then explains **one** design decision — why that schema, why that status code, why that structure.

**This is not a defense and there is no grade.** It exists because explaining your own work out loud is where you discover what you actually understood.

**How to ask questions.** Gently, and genuinely curious. Good questions: "why did you split those into two tables?", "what happens if someone posts an empty title?", "how does the second user get blocked from the first user's data?", "what would you change if you rebuilt it?" Bad questions: anything that sounds like an exam.

**If someone did not finish**, let them show what they have. Attendance and effort in an optional workshop is already the win. Never make an unfinished project a public failure. A student who has the first six sessions' work and no login still demonstrates a real API.

**Award the Shipped badge to everyone who demos**, finished or not. It marks that they stood up and showed working-or-not-quite-working code to the room, which is the actual milestone. See Part III for how the badge system works and why it is not a grade.

**Acceptance for the badge:** the student demonstrated, finished or not.

### Closing (10 min)

You did not learn backend development in fifteen hours. You learned what a runtime is, where asynchronous code actually runs, how HTTP works underneath the framework, how data is modeled, how a login is built without fooling yourself, and how to tell that it still works. Those models transfer to Go, to Python, to whatever comes next, and they are what makes the next framework take a weekend instead of a semester.

Tell them the repository stays up, the chat stays open, and they can ask questions after the series ends. Thank them for staying through ten sessions of an optional course in the middle of a busy term. Say that the CS534 submission is on Saturday and that connecting their frontend is theirs to do.

Then post the next-steps list in the text channel instead of talking through it, so that nobody is taught anything new on the last day:

- **TypeScript, further.** You have used the part that pays most: interfaces, `unknown`, narrowing, and a schema that gives a type. Next are generics, discriminated unions, `satisfies`, and building to plain JavaScript with `tsc` instead of running through `tsx`, which is what larger teams do.
- **Authentication, further.** What you built is the correct foundation, not a complete system: refresh tokens, logout and revocation, password reset by email, OAuth and "sign in with Google", rate limits per account, and `helmet` for security headers. Read carefully before shipping anything real, and consider a maintained service before writing your own for a product.
- **Testing, further.** Mocking, test databases in CI, and measuring what matters.
- **ORMs.** Prisma and Drizzle. Much easier to evaluate now that you know what they hide.
- **Deployment.** Docker, continuous integration, environment configuration, logging and monitoring. Part VIII has the short version, and it is take-home material.
- **Streams, further.** Object mode, `Readable.from`, web streams, and streaming API responses and uploads. You met the idea in sessions 3 and 4; production code uses it for exports, uploads and proxies.
- **NestJS and Fastify.** Structure and speed, when Express stops being enough.

### The two days after (18–19 December)

The series ends on the 17th and the CS534 submission is on the 19th. Be honest that this is short: the checklist posted after session 9 is the work, and most of it should be done before the demonstration.

#### Run sheet: minute by minute

This session has no code to type. The work is running the room, so this sheet is a checklist and a script. A reference API you can start if nobody volunteers first is `docs/demo/s08` (it needs a database and a `JWT_SECRET`; see `docs/demo/README.md`).

| Minutes | You do |
|---|---|
| 0–5 | Say the rules once (below), put the timer on the screen, ask for volunteers |
| 5–80 | Demonstrations, volunteers first, then in the order people ask |
| 80–90 | Closing, then post the next-steps list in the text channel |

**Before the session.** Have these open and ready:

- a visible timer (a browser tab with a countdown is enough) that you can start and stop with one click;
- Discord's voice channel with screen sharing allowed for students, and a test that a student's share works;
- the list of who is in the room, to tick off as they demonstrate;
- the `/badge` command (below), and the text channel for the closing list.

**The rules, said once (5 min).** About five minutes each (four, if more than twelve people stay). Show the API working, then explain **one** design decision: why that schema, why that status code, why that structure. Volunteers go first. It is not a defense and nothing is graded. An unfinished project may be shown as it is. No homework.

**What a demonstration can look like.** Nobody needs a frontend. A student can run this in Thunder Client against their own API in about two minutes (the examples use the demo's `/books`; their routes will differ):

| # | Request | What it shows |
|---|---|---|
| 1 | `GET /health` | it is running |
| 2 | `POST /auth/register` with `{ "email": "demo@example.com", "password": "a long enough password" }` | registration, and that no response contains a hash |
| 3 | `POST /auth/login` with the same body | a token comes back |
| 4 | `GET /books` with **no** token | `401` |
| 5 | `POST /books` with the header `Authorization: Bearer <token>` and a valid body | `201` |
| 6 | `GET /books` with the token | the book is there |
| 7 | `POST /books` with a bad body | `400` and a useful message |
| 8 | `GET /books/999` with the token | `404` |

A student with a frontend shows the page doing the same things, and the Network tab for the one request they want to talk about. A student without a login yet still shows the first-six-sessions API: that is a real API and a real demonstration.

**How to ask.** Gently, and curious. Good questions: "why did you split those into two tables?", "what happens if someone posts an empty title?", "how does the second user get blocked from the first user's data?", "what would you change if you rebuilt it?" Never anything that sounds like an exam, and never anything that compares one student with another. If someone did not finish, let them show what they have.

**The badge.** **S10 · Shipped** goes to everyone who demonstrates, finished or not. Keep the list as you go. Afterwards, for each person on it, use Jessie's `/badge` command (pick the student and session 10), or tell them to post `S10 ...` in their `#homework` thread and react with ✅ yourself. Jessie never awards it by herself.

**The closing (10 min).** Say the closing from the playbook above: you did not learn backend development in fifteen hours; you learned what a runtime is, where asynchronous code runs, how HTTP works under the framework, how data is modelled, how a login is built without fooling yourself, and how to tell that it still works. Say that the repository stays up and the chat stays open. Thank them. Say that the CS534 submission is on Saturday and that connecting the frontend is theirs to do. Then post the next-steps list in the text channel instead of reading it out, so nobody is taught anything new on the last day.

**After the session.** `git tag session-10` and push; post the recording; remind people the checklist from session 9 is the work for 18 and 19 December.

---

# Part V — Practical arrangements

**Recording.** Record every session and share it. Students will miss sessions — CS534 labs, exams, life. Recordings turn a missed session into a delay instead of an exit.

**Shared repository.** Push your live-built code after every session, tagged by session. A student who falls behind clones the current state and continues.

**Discord text channels.** Answer questions publicly where possible, so the answer reaches everyone.

**The collaboration room.** `Collab Room` is a separate voice channel for students who want to work together between sessions. It exists because Miranda suggested it, and because explaining code to a neighbour is one of the best ways to understand it. Four rules, posted in the channel:

- Pair on *understanding*, not on copying. Explain a problem to each other, debug together, compare approaches. Every student submits their own code.
- The instructor is not in the room. It is unsupervised; students run it themselves.
- Be kind. Nobody has to share their screen, and nobody should be made to feel slow.
- If something goes wrong in the room, message the instructor privately.

It carries no badge, no record, and no recording. If it turns out empty, that is fine.

**CS534 has priority, always.** State it in session 1 and mean it. Around the CS534 final exam, pause. A student who skips your homework for a CS534 colloquium is making the correct decision and should be told so.

**Where the line is.** The API is the student's own work. You do not grade it, rank it, or tell anyone what CS534 will reward, and you do not give feedback on the CS534 presentation. Your job is to make the API work and to help students understand it.

**Expect the numbers to fall.** Twenty at session 1, around twelve by session 5, six to eight at the end is a normal and successful shape for an optional course, and ten sessions with homework will thin it a little more than eight did. The few who stay are the reason you are doing this.

---

# Part VI — Agreement with Miranda Makharashvili

On 14 November Miranda validated the plan and proposed five changes. All five are in. This part says where each one lives, and lists what is still open, so the next message to her is short.

| # | What she proposed | Where it lives |
|---|---|---|
| 1 | Add authentication and JWT, and unit testing with Jest | Session 8 (authentication and JWT); Jest and integration tests together in session 9 |
| 2 | Session length of at most 90 minutes | Every session, with the fixed shape in Part I |
| 3 | Extend established sessions, for example regex, CORS and rate limiting in session 6 | Session 6 now carries Zod, regex, error handling, CORS and rate limiting; session 1 adds environment variables; session 3 adds streams; session 4 adds query strings; session 9 adds Jest |
| 4 | Nine sessions in total | **Now ten**, 17 November to 17 December, Tuesdays and Thursdays: nine teaching sessions and a tenth that is demonstrations only (see below) |
| 5 | A separate voice channel for collaborative work | `Collab Room`, Part V and Part VII |

**Still open, and worth her judgment:**

1. **Time of day.** Which slot creates the least friction with CS534 labs. No room is needed; sessions run over Discord with screen share.
2. **The link to the CS534 project.** Students build their API as the back-end of their own CS534 project. The CS534 syllabus gives the project's software part 10 of its 30 project points, so this touches graded work, and whether and how that is acceptable is her call: whether a back-end may be used at all, whether it should be mentioned in the presentation, and whether students who did not attend would be at a disadvantage she is comfortable with. Her agreement to the five changes above is not taken as agreement on this point. If the answer is no, the fallback is simple: the same API, built for a separate subject, and nothing else changes.
3. **The last session is two days before the submission.** Teaching ends on 15 December, but the demonstration is on 17 December and the submission on the 19th, so the days between are tight. The demonstration session teaches nothing, so a student who misses it loses nothing but the chance to show their work, and if Miranda finds it too close to the deadline it can be dropped or moved without touching any other session. The practical remedy either way is to tell students to start connecting their frontend from session 5, which the plan already allows, instead of waiting for the end.
4. **Workload.** About 15 hours in the room plus about 9 hours of homework over a little more than four weeks, roughly five and a half hours a week. This is heavy for an optional course next to CS534 deadlines, and the announcement says so plainly.
5. **The unsupervised room.** `Collab Room` has no instructor in it. If she prefers a moderated arrangement, the rules in Part V are the place to change.

**Four changes made after her validation,** which she has not seen: **streams** in session 3; **TypeScript** from session 5, running through `tsx` and checked with `tsc`; **testing moved** from session 3 to its own session 9 after authentication (she asked for Jest and unit testing, which are all still there); and a **tenth session**, demonstrations only, on 17 December, which departs from her proposal of nine. The first two add no session or minute, and both replace material (the directory-scanner homework, the `fetch` script, the static-folder demonstration); session 5 is now the heaviest first half in the series, and the extras of Express are what gives way, but they do change what students submit, since their CS534 back-end is now TypeScript. Tell her in the same message as the open items above, and ask whether she is comfortable with it. If she is not, the fallback is to keep JavaScript and move `tsx` and the types to the "where to go next" list; the other sessions are written so that the change is small.

**Two overlaps with CS534**, unchanged. Session 1 covers modules, which CS534 reaches in lectures 14–15. Session 2 recaps `async`/`await` around the same time as lectures 12–13. Both are forced by Node, since a multi-file asynchronous program cannot be built without them. Neither is taught as new material and both can be trimmed to a recap.

**Announcement.** One brief mention in a CS534 session that this exists, framed clearly as optional and unrelated to grades.

**Scope.** Fifteen hours produces one working, tested API with login and a set of accurate mental models. It does not produce backend engineers, and this document says so plainly. If any part of it oversells, that should be corrected before students see it.

**The badge system.** Students collect a per-session Discord role for meeting that session's homework acceptance line, plus a closing **Shipped** role for demonstrating in session 10. This is not a grade and does not touch CS534; it runs entirely inside the Discord server.

---

# Part VII — The Discord server and the setup bot

The sessions, the project, and the badge system above all assume a specific Discord server exists. This part specifies that server precisely enough to build it once and mostly leave it alone, and describes the script and bot (Jessie) that build and run it, so the design does not live only in this document.

**What changed in this revision:** a ninth and a tenth session (`#session-9`, `#session-10`, two new dates), two new badges (**S8 · Gatekeeper**, **S9 · Safety Net**), two renamed badges (**S3 · File Handler**, **S10 · Shipped**), the `Collab Room` voice channel, and the `/faq` and `/badge` commands accepting 1 to 10. The prompt `claude-code-prompt-discord-and-jessie.md` makes all of these in the existing project.

## Design goals

- **Private, invite-only guild.** Only enrolled students and the instructor join. "Public channels" inside it means open to every member once they are in, not open to the internet.
- **One place for everything the workshop needs.** Announcements, the live-session voice channel, the collaboration room, per-session Q&A, homework submission, and project showcase. No separate group chat, no separate form.
- **The server is also the bot's database.** Session badges are roles; homework submissions are forum threads; progress is just "which roles does this member have." No external database for a project this size.
- **Idempotent setup.** Running the setup script twice must not duplicate channels or roles. It should be safe to re-run after editing the config to add something later.

## Roles

| Role | Who | Purpose |
|---|---|---|
| **Instructor** | George | Full permissions everywhere, including Staff |
| **Verified** | Every student, after completing verification | Unlocks the member-facing categories; `@everyone` without it sees only Welcome |
| **S1 · Runtime Explorer** through **S9 · Safety Net** | Awarded per session | The badge roles described in Part III, one per session 1–9, named after that session's theme |
| **S10 · Shipped** | Awarded at the closing session | The closing badge, given to everyone who demos |
| **Bot** | The assistant bot's own account | Enough permission to manage roles and channels; deliberately below Instructor |

Exact badge names (edit freely in `config/server-config.json`; the script reads them from there, this table is just the default):

1. S1 · Runtime Explorer
2. S2 · Loop Reader
3. S3 · File Handler (was Module Builder)
4. S4 · Wire Protocol
5. S5 · Middleware Hand
6. S6 · Contract Keeper
7. S7 · Query Writer
8. S8 · Gatekeeper (new)
9. S9 · Safety Net (new)
10. S10 · Shipped (was S8 · Shipped)

Because setup matches roles by name, a rename on its own would create a second role next to the old one. The prompt includes a migration that renames the existing roles in place, so members who already hold them keep them.

## Categories and channels

Names below are shown without the decorative emoji prefix the live server uses (for example `📌｜start-here`). The bot matches channels by name with that prefix ignored.

| Category | Channel | Type | Who can post |
|---|---|---|---|
| **Welcome** | `#start-here` | Text | Instructor only; everyone reads |
| | `#verify` | Text | Instructor only; members click to get **Verified** |
| **General** | `#announcements` | Text | Instructor only; Verified reads |
| | `#general-chat` | Text | Verified |
| | `#faq` | Text | Instructor only; bot posts answers here too |
| **Sessions** | `Workshop Voice` | Voice | Verified (speak), used for all 10 sessions |
| | `#session-1` ... `#session-10` | Text | Verified, one per session, for that session's questions and the pinned sentence |
| **Homework** | `#homework` | Forum | Verified, one thread per student, created on first submission, reused every session |
| | `Collab Room` | Voice | Verified: connect, speak, video, stream. The instructor is not present |
| **Project Showcase** | `#showcase` | Forum | Verified, one thread per student's final project, posted after session 10 |
| **Staff** | `#instructor-notes` | Text | Instructor and Bot only; invisible to everyone else |

**Why a forum channel for homework rather than one shared text channel.** A forum thread per student keeps ten sessions of one person's submissions and your feedback in one place, instead of every student's homework interleaved in a single channel where nobody can find an earlier comment. The bot can open the thread automatically on first use.

**Why the collaboration room sits in the Homework category.** It is where students work on homework together, so it belongs next to where they submit it.

## Permissions, in plain terms

- `@everyone` (unverified): read `#start-here` and `#verify` only. Nothing else is visible.
- **Verified**: read and write General, Sessions, Homework, Showcase; join `Collab Room` with voice, video and screen share. Cannot post in `#announcements` or `#faq` (read-only there).
- Badge roles (**S1**–**S10**): cosmetic only. They grant no extra channel access. The whole point is that they are a visible marker, not a privilege tier. Keep it that way; a badge that unlocks something starts to feel like a grade.
- **Instructor**: full access everywhere, including Staff.
- **Bot**: manage roles, manage channels, read/send in every channel it needs to act in, plus Staff. Explicitly denied "Administrator": a setup script with full admin is a bigger blast radius than this project needs.

## What the setup script does

In outline: it reads `config/server-config.json`, then for the target guild —

1. Creates any role in the config that does not already exist by name (never duplicates; safe to re-run).
2. Creates any category and channel in the config that does not already exist by name, in the right category, with the right type (text, voice, forum).
3. Applies the permission overwrites in the table above to each channel.
4. Posts (or updates, if already posted) the `#start-here` and `#verify` content, including the button that grants **Verified**.
5. Leaves everything else untouched. It never deletes a channel or role it does not recognize, so manual additions survive a re-run.

## What the assistant bot does, day to day

- **Verification.** A button in `#verify`; clicking it grants **Verified** and removes nothing.
- **`/faq`** answers from `config/faq.json`, which is the "Common mistakes, and what to say" section of each session, keyed by session number 1–10. New entries cover streams, TypeScript, Jest, regex, rate limiting, CORS, JWT and hosting.
- **Submission and badge approval.** A student posts in their `#homework` forum thread and starts the message with the session number (`S4 ...`, a number from 1 to 10). The instructor reacts with ✅ on the message that meets that session's acceptance line, and the bot assigns the matching badge role. If a message carries no session number, the bot uses the session whose homework window it was posted in, meaning from that session's start until the next one begins. The reaction is the only grading action that exists. `/badge` stays available for corrections.
- **`/progress`.** A student can check their own badge list privately. Nobody else's.
- **Session reminders.** A scheduled message in `#announcements` a day before each session, pulled from the config so dates only need to be entered once at the start of the series. The dates are now 17, 19, 24, 26 November, 1, 3, 8, 10, 15 and 17 December.

The implementation lives in the `discord-workshop-bot` project, with `claude-code-prompt-discord-and-jessie.md` as the instructions for bringing it up to this revision.

---

# Part VIII — Hosting the backend

> **This part is take-home material.** It is not taught in a session, it earns no badge, and nothing in the series depends on it. Post the student guide after session 8, once the API has a login, and let people try it if they have the energy. Free plans and limits change often. The facts below were checked against the providers' own pages on 14 November 2026; confirm them again on the provider's page before relying on them.

## What changes between a laptop and a host

On a laptop, the program runs where you start it, the database runs next to it, and the only visitor is you. On a host, three things change.

- **The host starts your program, not you.** It runs `npm ci` to install, then `npm start`. Your `package.json` needs a `start` script that runs `tsx src/server.ts`, and `tsx` must be in `dependencies`, not `devDependencies`, so that it is installed even when the host skips dev dependencies. The program must read its port from `process.env.PORT`, because the host decides the port.
- **Secrets live on the host, not in Git.** `DATABASE_URL`, `JWT_SECRET` and `CORS_ORIGIN` are set in the host's environment settings. Set `NODE_ENV=production` there too; nodejs.org advises running production with it, and recommends not changing your own application logic based on it.
- **The disk is not yours to keep.** A free web service's local filesystem is wiped on each deploy and restart. That is one more reason the data lives in PostgreSQL and not in the JSON file from session 5.

**About `tsx` on a host.** It is the simplest choice for a student project and the one the course used throughout. nodejs.org's page on runners tells you to type-check with `tsc` before shipping and does not recommend a runner for production as such; teams that care about start-up time build to JavaScript with `tsc` and run `node`. That is beyond this series.

## The checklist

1. `PORT` comes from the environment, with a default for the laptop
2. `npm start` runs `tsx src/server.ts`; `tsx` is in `dependencies`; `npm run typecheck` passes; `npm ci` works from a clean clone
3. `package.json` says which Node version to use, in the way the host's documentation describes
4. A hosted PostgreSQL database exists, and you have its connection string (use it as given; it normally includes the SSL setting)
5. `schema.sql` has been run against the hosted database (`psql "<connection string>" -f schema.sql`)
6. The host's environment has `DATABASE_URL`, `JWT_SECRET` (a new random one, made with `crypto.randomBytes(32)`, never the development value), `CORS_ORIGIN` (the address of the deployed frontend, exactly), and `NODE_ENV=production`
7. `app.set("trust proxy", 1)` is in `app.ts`. Behind the host's proxy, without it every visitor looks like the same client, so one person using up the rate limit locks everybody out, and `express-rate-limit` logs a warning. The right number of hops depends on the host; check its documentation
8. The data in the hosted database is fake. This is a student project, not a place for real people's details
9. Smoke test after every deploy: `GET /health`, register, log in, call a protected route with the token, and one request from the real frontend to check CORS. Then read the host's logs

## Which host

| Option | What the provider's own pages say (checked 14 Nov 2026) | Fit for this project |
|---|---|---|
| **Render** (web service) | A free web service spins down after 15 minutes without traffic and takes about a minute to wake. 750 free instance hours a month. The local filesystem is ephemeral | Runs a Node app straight from a GitHub repository. Good for a demo; warm it up before showing it |
| **Render** (PostgreSQL) | The free database expires 30 days after creation, with a 14-day grace period before deletion. 1 GB. One per workspace. No backups | Fine for a December demo. **Create it as late as possible**, and do not rely on it afterwards |
| **Neon** (PostgreSQL) | Free plan: 1 GB per project, 100 compute-unit-hours per project per month, and compute scales to zero after 5 minutes idle (this cannot be turned off on the free plan) | A good place for the database; works with any host. The first query after idle is slower |
| **Fly.io, Railway** | Not confirmed from their own pages for this guide. Third-party comparisons say Fly.io has no free tier for new accounts and that Railway gives a short trial and then a small monthly charge | Check the provider's pricing page before choosing |
| **Vercel, Netlify** | Built around frontends and serverless functions | Right for the *frontend*; a long-running Express server is a different fit |

A sensible default for this series: the API on a Render web service, the database on Neon, the frontend wherever its author prefers.

## What the instructor does

After session 8, record one short screencast (about ten minutes) of deploying the session 8 project from a clean repository: create the database, run the schema, create the service, set the environment, smoke-test it. Post it with this guide. It is not a live session, and it does not need to be perfect; it needs to show that nothing in it is mysterious.

## For the student: if it breaks

- The page loads very slowly the first time: the free service was asleep. Wait a minute.
- Login works on your laptop and fails online: read the host's logs. Nine times out of ten it is an environment variable that was never set.
- The frontend is blocked: the browser console names the CORS error. `CORS_ORIGIN` must match the frontend's address exactly, including `https` and with no trailing slash.
- Everything worked and then the database vanished: you used a free plan that expires. Recreate it, run `schema.sql`, and put the new connection string in the environment.
