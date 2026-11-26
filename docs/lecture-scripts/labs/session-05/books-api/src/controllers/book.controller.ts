import type { Request, Response } from "express";
import type { BookService } from "../services/book.service.js";

// The controller layer: turns HTTP into function calls and back.
// It reads req, calls the service, and chooses the status code.
export function createBookController(service: BookService) {
  return {
    // GET /api/books and GET /api/books?limit=2
    async list(req: Request, res: Response) {
      const books = await service.list();
      if (typeof req.query.limit !== "string") {
        res.json(books);
        return;
      }
      const limit = Number(req.query.limit);
      if (!Number.isInteger(limit) || limit < 1) {
        res
          .status(400)
          .json({ error: "limit must be a positive whole number" });
        return;
      }
      res.json(books.slice(0, limit));
    },

    // GET /api/books/7
    async get(req: Request, res: Response) {
      const id = Number(req.params.id);
      if (!Number.isInteger(id)) {
        res.status(400).json({ error: "id must be a whole number" });
        return;
      }
      const book = await service.get(id);
      if (!book) {
        res.status(404).json({ error: "book not found" });
        return;
      }
      res.json(book);
    },

    // POST /api/books with a JSON body
    async create(req: Request, res: Response) {
      const { title, author } = req.body ?? {};
      if (typeof title !== "string" || typeof author !== "string") {
        res.status(400).json({ error: "title and author are required" });
        return;
      }
      const book = await service.create({ title, author });
      res.status(201).location(`/api/books/${book.id}`).json(book);
    },
  };
}

export type BookController = ReturnType<typeof createBookController>;
