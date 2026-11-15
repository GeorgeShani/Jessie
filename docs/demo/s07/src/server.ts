import { createApp } from "./app";
import { pool } from "./db";
import { createPgStore } from "./pg-store";

const app = createApp({
  store: createPgStore(pool),
  corsOrigin: process.env.CORS_ORIGIN ?? "http://localhost:5500",
  limit: Number(process.env.RATE_LIMIT ?? 100),
});

const port = Number(process.env.PORT ?? 3000);
app.listen(port, () => console.log(`http://localhost:${port}`));
