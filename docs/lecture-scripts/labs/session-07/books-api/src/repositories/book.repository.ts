import type { NewBook, Page } from "../schemas/book.schema.js";

// The shape of one book, as the API returns it.
export interface Book {
  id: number;
  title: string;
  author: string;
  slug: string;
}

// The repository layer: the only part of the program that knows where books
// are kept. Services talk to this interface, never to a file or a database.
export interface BookRepository {
  list(page: Page): Promise<Book[]>;
  get(id: number): Promise<Book | undefined>;
  create(input: NewBook): Promise<Book>;
}
