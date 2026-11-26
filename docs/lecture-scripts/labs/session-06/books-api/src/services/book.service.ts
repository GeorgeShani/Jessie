import { AppError } from "../errors.js";
import type { BookRepository } from "../repositories/book.repository.js";
import type { NewBook, Page } from "../schemas/book.schema.js";

// The service layer: what the application does with books, with no HTTP in it.
export function createBookService(books: BookRepository) {
  return {
    list(page: Page) {
      return books.list(page);
    },

    // A rule of the application: asking for a missing book is an error
    async get(id: number) {
      const book = await books.get(id);
      if (!book) throw new AppError(404, "book not found");
      return book;
    },

    create(input: NewBook) {
      return books.create(input);
    },
  };
}

export type BookService = ReturnType<typeof createBookService>;
