import { AppError } from "../errors.js";
import type { BookRepository } from "../repositories/book.repository.js";
import type { NewBook, Page } from "../schemas/book.schema.js";

// The service layer: what the application does with books, with no HTTP in it.
// Every call says which user is asking.
export function createBookService(books: BookRepository) {
  return {
    list(userId: number, page: Page) {
      return books.list(userId, page);
    },

    // Someone else's book and a missing book look the same: 404
    async get(userId: number, id: number) {
      const book = await books.get(userId, id);
      if (!book) throw new AppError(404, "book not found");
      return book;
    },

    create(userId: number, input: NewBook) {
      return books.create(userId, input);
    },
  };
}

export type BookService = ReturnType<typeof createBookService>;
