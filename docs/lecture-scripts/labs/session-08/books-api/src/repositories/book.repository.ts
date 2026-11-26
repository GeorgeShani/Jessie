import type { NewBook, Page } from "../schemas/book.schema.js";

// The shape of one book, as the API returns it.
export interface Book {
  id: number;
  title: string;
  author: string;
  slug: string;
}

// The repository layer: the only part of the program that knows where books
// are kept. Every method takes the user: a query cannot forget whose books it reads.
export interface BookRepository {
  list(userId: number, page: Page): Promise<Book[]>;
  get(userId: number, id: number): Promise<Book | undefined>;
  create(userId: number, input: NewBook): Promise<Book>;
}
