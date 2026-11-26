# Books API

A small REST API for books, built in the TSU Node.js workshop (sessions 5 to 9).

## Run it

```bash
npm install
cp .env.example .env   # then paste your Neon DATABASE_URL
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
| `src/middleware` | middleware | things every request passes through: logging, errors |
| `src/schemas` | schemas | Zod schemas: what valid input looks like |
| `src/db` | database | the connection pool and the migration runner |

## Endpoints

| Method | Path | Body | Success | Errors |
|---|---|---|---|---|
| GET | `/api/health` | | 200 `{ status, message }` | |
| GET | `/api/books?limit=20&offset=0` | | 200 list of books | 400 bad query |
| GET | `/api/books/:id` | | 200 one book | 400 bad id, 404 not found |
| POST | `/api/books` | `{ title, author, slug }` | 201 the new book | 400 invalid book, 409 slug taken |

Every error has the same shape: `{ "error": "message", "details": { "field": ["message"] } }`.
`details` is only present for validation errors.

## Database

The tables are built by the numbered files in `migrations/`. `npm run db:migrate` runs the
ones that have not run yet and records each in the `schema_migrations` table.
Never edit a migration that has already run: add a new file.
