import { createApp } from "./app.js";
import { createPool } from "./db/pool.js";
import { createPgBookRepository } from "./repositories/book.pg-repository.js";
import { createPgUserRepository } from "./repositories/user.pg-repository.js";

const secret = process.env.JWT_SECRET; // string | undefined
if (!secret || secret.length < 32) {
  console.error(
    "JWT_SECRET is missing or too short. Add it to .env (see .env.example).",
  );
  process.exit(1);
}

// The only file that decides where the data really lives.
const pool = createPool();
const app = createApp({
  books: createPgBookRepository(pool),
  users: createPgUserRepository(pool),
  secret,
  corsOrigin: process.env.CORS_ORIGIN,
});

const PORT = Number(process.env.PORT) || 3000;

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
