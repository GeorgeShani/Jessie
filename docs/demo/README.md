# Demo project: a book tracker, session by session

Reference copies of what the playbook's "Run sheet" sections build live, tested on Node 26.13 (and a real PostgreSQL 18 for sessions 7 to 9). **Do not paste these in class: type them.** They are here so you can check your own typing, and so a student who gets lost can start from a known-good folder.

| Folder | State after the session |
|---|---|
| `s02` | the async scripts, the two-handler server and the homework starter |
| `s03` | the stream scripts, `store.js`, `try-store.js`, `linecount.js` |
| `s04` | the raw `http` server, `matchRoute` and its table |
| `s05` | the Express app in TypeScript, the file store |
| `s06` | validation, errors, CORS, rate limiting |
| `s07` | PostgreSQL schema, the `pg` store, the SQL and transaction demos |
| `s08` | users, login, JWT, ownership |
| `s09` | the Jest tests |

To run one: `cd docs/demo/s05`, `npm install`, then the scripts in its `package.json`. From `s07` on you also need a database: copy `.env.example` to `.env`, fill in `DATABASE_URL` (and `JWT_SECRET` in `s08`), and run `npm run db:init`.
