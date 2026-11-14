# Session 10 — Demonstrations

**Pinned idea:** Explaining your own work out loud is where you find out what you understood.

**Objective:** show your own API working and explain one decision in it.

**Format:** a short introduction (5 min), demonstrations (about 75 min, roughly five minutes each, four if more than twelve people stay) and a short closing (10 min). This session teaches nothing new: there is no new material and no classwork block. It is not a defense and nothing is graded; an unfinished project may be shown as it is.

**Demonstrations:** show your API working with a few requests, then explain **one** design decision: why that schema, that status code, that structure. Volunteers go first. Useful questions people ask: "why did you split those into two tables?", "what happens if someone posts an empty title?", "how does the second user get blocked from the first user's data?", "what would you change if you rebuilt it?"

**Closing and where to go next:** TypeScript further (generics, discriminated unions, `satisfies`, building to plain JavaScript with `tsc`); authentication further (refresh tokens, logout and revocation, password reset by email, OAuth, per-account rate limits, `helmet`); testing further (mocking, test databases in continuous integration); ORMs (Prisma, Drizzle); deployment (Docker, continuous integration, logging and monitoring); streams further (object mode, web streams, streaming responses and uploads); NestJS and Fastify. The repository stays up and the chat stays open after the series ends.

**The two days after (18–19 December)** are your own, and the CS534 submission is on the 19th. The checklist posted after session 9 is the work: run the project from a fresh clone, README and `.env.example` in order, seed data present, `npm run typecheck` and `npm test` passing, the frontend handling error responses as well as success, and optionally putting it online.

There is no homework this session.
**Acceptance:** the badge **S10 · Shipped** goes to everyone who demonstrates their API, finished or not.

**Common mistakes**
- Trying to show everything: pick a few requests and one decision.
- Starting the hosting on the 18th: do it earlier, or skip it.
- Treating an unfinished project as a failure: show what you have.

**Optional reading:** the hosting guide posted after session 8 (optional, take-home; free plans change, so check the provider's own page).
