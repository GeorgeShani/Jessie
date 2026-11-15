import express from "express";
import type { NextFunction, Request, Response } from "express";
import type { Store } from "./store";

function logger(req: Request, _res: Response, next: NextFunction) {
  console.log(`${req.method} ${req.url}`);
  next();
}

export function createApp({ store }: { store: Store }) {
  const app = express();

  app.use(logger);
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
    if (!Number.isInteger(id)) {
      res.status(400).json({ error: "id must be a whole number" });
      return;
    }
    const book = await store.get(id);
    if (!book) {
      res.status(404).json({ error: "book not found" });
      return;
    }
    res.json(book);
  });

  app.post("/books", async (req, res) => {
    const book = await store.create({ title: req.body.title, author: req.body.author });
    res.status(201).json(book);
  });

  return app;
}
