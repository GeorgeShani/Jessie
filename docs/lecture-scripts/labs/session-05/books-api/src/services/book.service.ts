import type {
  BookRepository,
  NewBook,
} from "../repositories/book.repository.js";

// The service layer: what the application does with books, with no HTTP in it.
// Today it only passes calls through. The rules arrive in the next sessions.
export function createBookService(books: BookRepository) {
  return {
    list() {
      return books.list();
    },

    get(id: number) {
      return books.get(id);
    },

    create(input: NewBook) {
      return books.create(input);
    },
  };
}

export type BookService = ReturnType<typeof createBookService>;
