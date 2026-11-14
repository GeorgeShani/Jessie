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
7. **Scripted failure:** remove `"type": "module"` and run again. Read `Cannot use import statement outside a module` out loud. Put it back. This is the error every student meets in their first week.
8. **Install one small package** and look at what appears: `node_modules`, the lock file, the new line in `package.json`. Then write `.gitignore` with `node_modules` and `.env`, explain each line, and commit a `.env.example` that lists `GREETING` with no value.
9. **Scripted failure:** `console.log(document)`. Let the `ReferenceError` appear. Read it out loud. Say: *this error is the whole lesson.* If time is short, do this one earlier, right after step 1.

If time runs out, say step 8's package install instead of showing it, and write `.gitignore` only.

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
- **`import` without `"type": "module"`.** The error from the scripted failure, in the wild.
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
- **Forgetting `--experimental-vm-modules`.** Jest then fails on `import` with a syntax error. Use the `test` script, not `npx jest`.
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
| | `#session-1` … `#session-10` | Text | Verified, one per session, for that session's questions and the pinned sentence |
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
