import argon2 from "argon2";
import cors from "cors";
import express from "express";
import type { NextFunction, Request, Response } from "express";
import { rateLimit } from "express-rate-limit";
import { z } from "zod";
import { requireAuth, signToken } from "./auth";
import { AppError, errorHandler } from "./errors";
import { Credentials, NewBook } from "./schema";
import type { Store } from "./store";
import type { UserStore } from "./users";

function logger(req: Request, _res: Response, next: NextFunction) {
  console.log(`${req.method} ${req.url}`);
  next();
}

interface AppOptions {
  store: Store;
  users: UserStore;
  secret: string;
  corsOrigin?: string;
  limit?: number;
  loginLimit?: number;
}

export function createApp({ store, users, secret, corsOrigin = "http://localhost:5500", limit = 100, loginLimit = 10 }: AppOptions) {
  const app = express();

  app.use(logger);
  app.use(cors({ origin: corsOrigin }));
  app.use(rateLimit({ windowMs: 60_000, limit, standardHeaders: "draft-7", legacyHeaders: false }));
  app.use(express.json());

  app.get("/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  const loginLimiter = rateLimit({ windowMs: 15 * 60_000, limit: loginLimit, standardHeaders: "draft-7", legacyHeaders: false });

  app.post("/auth/register", async (req, res) => {
    const parsed = Credentials.safeParse(req.body);
    if (!parsed.success) throw new AppError(400, "invalid input", z.flattenError(parsed.error).fieldErrors);

    const user = await users.create(parsed.data.email, await argon2.hash(parsed.data.password));
    if (!user) throw new AppError(409, "that email is already registered");
    res.status(201).json({ id: user.id, email: user.email }); // never the hash
  });

  app.post("/auth/login", loginLimiter, async (req, res) => {
    const parsed = Credentials.safeParse(req.body);
    if (!parsed.success) throw new AppError(400, "invalid input", z.flattenError(parsed.error).fieldErrors);

    const user = await users.findByEmail(parsed.data.email);
    const ok = user !== undefined && (await argon2.verify(user.passwordHash, parsed.data.password));
    if (!user || !ok) throw new AppError(401, "wrong email or password"); // the same answer for both
    res.json({ token: signToken(user.id, secret) });
  });

  const authenticated = requireAuth(secret);

  app.get("/books", authenticated, async (req, res) => {
    const books = await store.list(req.user!.id);
    const max = typeof req.query.limit === "string" ? Number(req.query.limit) : books.length;
    res.json(books.slice(0, max));
  });

  app.get("/books/:id", authenticated, async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) throw new AppError(400, "id must be a whole number");
    const book = await store.get(req.user!.id, id);
    if (!book) throw new AppError(404, "book not found"); // also what someone else's book looks like
    res.json(book);
  });

  app.post("/books", authenticated, async (req, res) => {
    const parsed = NewBook.safeParse(req.body);
    if (!parsed.success) throw new AppError(400, "invalid book", z.flattenError(parsed.error).fieldErrors);
    res.status(201).json(await store.create(req.user!.id, parsed.data));
  });

  app.use(errorHandler);
  return app;
}
