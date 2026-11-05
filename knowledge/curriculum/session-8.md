# Session 8 (week 15) — Demonstrations and Where to Go Next

**Format:** about 40 minutes of demonstrations, then about 20 minutes of closing. No separate classwork — the demonstration is the hands-on work.

**Demonstrations:** each student shows their API working for about five minutes, then explains **one** design decision — why that schema, why that status code, why that structure. It is not a defense and there is no grade; explaining your own work out loud is where you find out what you actually understood. If a project isn't finished, show what you have. Everyone who demonstrates gets the closing **S8 · Shipped** badge, finished or not.

**Where to go next (honest accounting of what was skipped)**
- **TypeScript** — the highest-value next step for backend work; types are the cheapest tests you will ever write.
- **Authentication** — deliberately excluded: doing it badly is worse than not doing it. Start with password hashing (`bcrypt` or `argon2`), then sessions versus JWT; read carefully before shipping anything real.
- **Testing** — Vitest, unit and integration; what makes changing code safe rather than frightening.
- **ORMs** — Prisma and Drizzle; much easier to evaluate now that you know what they hide.
- **Deployment** — Docker basics, Railway or Render, environment configuration.
- **Streams** — how Node handles files larger than memory.
- **NestJS, Fastify** — structure and speed, for when Express stops being enough.

**Closing idea:** eight hours didn't teach backend development. They taught what a runtime is, where asynchronous code actually runs, how HTTP works under the framework, and how data is modeled. Those models transfer to Go, Python and whatever comes next, and make the next framework take a weekend instead of a semester. The repository stays up, the chat stays open, and questions after the series ends are welcome.
