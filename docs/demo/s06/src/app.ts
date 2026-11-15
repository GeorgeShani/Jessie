import cors from "cors";
import express from "express";
import type { NextFunction, Request, Response } from "express";
import { rateLimit } from "express-rate-limit";
import { z } from "zod";
import { AppError, errorHandler } from "./errors";
import { NewBook } from "./schema";
import type { Store } from "./store";

function logger(req: Request, _res: Response, next: NextFunction) {
  console.log(`${req.method} ${req.url}`);
  next();
}

export function createApp({ store, corsOrigin = "http://localhost:5500", limit = 100 }: { store: Store; corsOrigin?: string; limit?: number }) {
  const app = express();

  app.use(logger);
  app.use(cors({ origin: corsOrigin }));
  app.use(rateLimit({ windowMs: 60_000, limit, standardHeaders: "draft-7", legacyHeaders: false }));
  app.use(express.json());

  app.get("/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  app.get("/books", async (req, res) => {
    const books = await store.list();
    const limit = typeof req.query.limit === "string" ? Number(req.query.limit) : books.length;
    res.json(books.slice(0, limit));
  });

  app.get("/books/:id", async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) throw new AppError(400, "id must be a whole number");
    const book = await store.get(id);
    if (!book) throw new AppError(404, "book not found");
    res.json(book);
  });

  app.post("/books", async (req, res) => {
    const parsed = NewBook.safeParse(req.body);
    if (!parsed.success) {
      throw new AppError(400, "invalid book", z.flattenError(parsed.error).fieldErrors);
    }
    const book = await store.create(parsed.data);
    res.status(201).json(book);
  });

  app.get("/boom", () => {
    throw new Error("a bug: this stack trace must stay on the server");
  });

  app.use(errorHandler);
  return app;
}
