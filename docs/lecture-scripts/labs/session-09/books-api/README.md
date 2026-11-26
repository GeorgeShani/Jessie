# Books API

A small REST API for books, built in the TSU Node.js workshop (sessions 5 to 9).

## Run it

```bash
npm install
cp .env.example .env   # then paste your Neon DATABASE_URL and a JWT_SECRET
npm run db:migrate     # creates or updates the tables
npm run dev
```

## How the code is organised

Layer by layer. A request goes down through the layers and the answer comes back up.

| Folder | Layer | Its one job |
|---|---|---|
| `src/routes` | routes | which method and URL go to which controller function |
| `src/controllers` | controllers | check what came over HTTP, call the service, choose the status code |
| `src/services` | services | the rules of the application, with no HTTP in them |
| `src/repositories` | repositories | read and write the data; the only layer that knows where it lives |
| `src/middleware` | middleware | things requests pass through: logging, login checks, errors |
| `src/schemas` | schemas | Zod schemas: what valid input looks like |
| `src/db` | database | the connection pool and the migration runner |

## Endpoints

Routes under `/api/books` need the header `Authorization: Bearer <token>` (401 without it).
A user only ever sees their own books: someone else's book answers 404.

| Method | Path | Body | Success | Errors |
|---|---|---|---|---|
| GET | `/api/health` | | 200 `{ status, message }` | |
| POST | `/api/auth/register` | `{ email, password }` | 201 `{ id, email }` | 400 invalid input, 409 email taken |
| POST | `/api/auth/login` | `{ email, password }` | 200 `{ token }` | 400, 401 wrong email or password, 429 |
| GET | `/api/books?limit=20&offset=0` | | 200 your books | 400 bad query, 401 |
| GET | `/api/books/:id` | | 200 one book | 400 bad id, 401, 404 not found |
| POST | `/api/books` | `{ title, author, slug }` | 201 the new book | 400 invalid book, 401, 409 slug taken |

Every error has the same shape: `{ "error": "message", "details": { "field": ["message"] } }`.
`details` is only present for validation errors.

## Database

The tables are built by the numbered files in `migrations/`. `npm run db:migrate` runs the
ones that have not run yet and records each in the `schema_migrations` table.
Never edit a migration that has already run: add a new file.

## Tests

```bash
npm test               # all tests; the database test is skipped without DATABASE_URL_TEST
npm run test:coverage  # which lines the tests ran
npm run check          # typecheck, tests and build: run this before you push
```

The layers make the tests small. `tests/book.service.test.ts` tests the service alone, with a
fake repository under it. `tests/api.test.ts` tests the whole app through HTTP, with fake
repositories (`tests/fakes.ts`), so it needs no database. `tests/pg-repository.test.ts` runs only
when `DATABASE_URL_TEST` is set. Point it at a separate Neon branch: the test wipes that database.
