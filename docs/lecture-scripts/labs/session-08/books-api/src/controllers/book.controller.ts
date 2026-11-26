import type { Request, Response } from "express";
import { z } from "zod";
import { AppError } from "../errors.js";
import { currentUserId } from "../middleware/require-auth.js";
import { BookId, NewBook, Page } from "../schemas/book.schema.js";
import type { BookService } from "../services/book.service.js";

// The controller layer: checks what came over HTTP, calls the service,
// and chooses the status code. Nothing unchecked gets past this layer.
export function createBookController(service: BookService) {
  return {
    // GET /api/books?limit=20&offset=0
    async list(req: Request, res: Response) {
      const page = Page.safeParse(req.query);
      if (!page.success) {
        throw new AppError(
          400,
          "invalid query",
          z.flattenError(page.error).fieldErrors,
        );
      }
      res.json(await service.list(currentUserId(req), page.data));
    },

    // GET /api/books/7
    async get(req: Request, res: Response) {
      const id = BookId.safeParse(req.params.id);
      if (!id.success) {
        throw new AppError(400, "id must be a positive whole number");
      }
      res.json(await service.get(currentUserId(req), id.data));
    },

    // POST /api/books with a JSON body
    async create(req: Request, res: Response) {
      const parsed = NewBook.safeParse(req.body);
      if (!parsed.success) {
        throw new AppError(
          400,
          "invalid book",
          z.flattenError(parsed.error).fieldErrors,
        );
      }
      const book = await service.create(currentUserId(req), parsed.data);
      res.status(201).location(`/api/books/${book.id}`).json(book);
    },
  };
}

export type BookController = ReturnType<typeof createBookController>;
