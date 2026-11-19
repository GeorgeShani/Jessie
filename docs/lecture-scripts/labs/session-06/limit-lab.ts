import express from "express";
import { rateLimit } from "express-rate-limit";

const app = express();
app.use(rateLimit({ windowMs: 60_000, limit: 3, standardHeaders: "draft-7", legacyHeaders: false }));
app.get("/ping", (_req, res) => res.json({ pong: true }));

const server = app.listen(0, async () => {
  const { port } = server.address() as { port: number };
  for (let i = 1; i <= 5; i++) {
    const res = await fetch(`http://localhost:${port}/ping`);
    console.log(`request ${i} -> ${res.status}   ratelimit: ${res.headers.get("ratelimit")}`);
  }
  server.close();
});
