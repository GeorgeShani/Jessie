# Session 7 labs

`schema.sql`, `injection.ts`, `transaction.ts`, `connect.ts` are the files typed in the coding session. They talk to **your own PostgreSQL server** through `DATABASE_URL`.

They were **not run against a server** while writing the script. The same SQL and the same behaviours were run and checked with PGlite (real Postgres, running inside Node): see `checked-with-pglite/`. Run them once on your own machine before the session.
