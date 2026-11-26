import { createApp } from "./app.js";
import { createPool } from "./db/pool.js";
import { createPgBookRepository } from "./repositories/book.pg-repository.js";

// The only file that decides where the data really lives.
const pool = createPool();
const app = createApp({
  books: createPgBookRepository(pool),
  corsOrigin: process.env.CORS_ORIGIN,
});

const PORT = Number(process.env.PORT) || 3000;

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
