import express from "express";

export type Book = { id: number; title: string };
export interface Store {
  list(): Promise<Book[]>;
  create(title: string): Promise<Book>;
}

export function makeApp(store: Store) {
  const app = express();
  app.use(express.json());
  app.get("/books", async (_req, res) => res.json(await store.list()));
  app.post("/books", async (req, res) => {
    if (typeof req.body?.title !== "string" || !req.body.title.trim()) {
      return void res.status(400).json({ error: "title is required" });
    }
    res.status(201).json(await store.create(req.body.title.trim()));
  });
  return app;
}

export function memoryStore(): Store {
  const books: Book[] = [];
  return {
    async list() { return [...books]; },
    async create(title) { const b = { id: books.length + 1, title }; books.push(b); return b; },
  };
}
