import path from "node:path";
import { createApp } from "./app";
import { createStore } from "./store";

const store = createStore(path.join(import.meta.dirname, "..", "data", "books.json"));
const app = createApp({
  store,
  corsOrigin: process.env.CORS_ORIGIN ?? "http://localhost:5500",
  limit: Number(process.env.RATE_LIMIT ?? 100),
});

const port = Number(process.env.PORT ?? 3000);
app.listen(port, () => console.log(`http://localhost:${port}`));
