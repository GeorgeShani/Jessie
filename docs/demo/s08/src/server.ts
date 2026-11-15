import { createApp } from "./app";
import { pool } from "./db";
import { createPgStore } from "./pg-store";
import { createPgUserStore } from "./users";

const secret = process.env.JWT_SECRET;
if (!secret) {
  console.error("JWT_SECRET is not set. Add it to .env (see .env.example).");
  process.exit(1);
}

const app = createApp({
  store: createPgStore(pool),
  users: createPgUserStore(pool),
  secret,
  corsOrigin: process.env.CORS_ORIGIN ?? "http://localhost:5500",
  limit: Number(process.env.RATE_LIMIT ?? 100),
});

const port = Number(process.env.PORT ?? 3000);
app.listen(port, () => console.log(`http://localhost:${port}`));
