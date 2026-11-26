import path from "node:path";
import { createApp } from "./app.js";
import { createFileBookRepository } from "./repositories/book.file-repository.js";

// The only file that decides where the data really lives.
const file = path.join(import.meta.dirname, "..", "data", "books.json");
const app = createApp({
  books: createFileBookRepository(file),
  corsOrigin: process.env.CORS_ORIGIN,
});

const PORT = Number(process.env.PORT) || 3000;

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
