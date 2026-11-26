import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type { Book, BookRepository } from "./book.repository.js";

// Keeps the books in one JSON file (session 3).
export function createFileBookRepository(file: string): BookRepository {
  async function readAll(): Promise<Book[]> {
    try {
      return JSON.parse(await readFile(file, "utf8"));
    } catch (err) {
      if (err instanceof Error && "code" in err && err.code === "ENOENT") {
        return []; // no file yet: no books yet
      }
      throw err;
    }
  }

  async function writeAll(books: Book[]): Promise<void> {
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, JSON.stringify(books, null, 2));
  }

  return {
    async list({ limit, offset }) {
      const books = await readAll();
      return books.slice(offset, offset + limit);
    },

    async get(id) {
      const books = await readAll();
      return books.find((book) => book.id === id);
    },

    async create(input) {
      const books = await readAll();
      const id = Math.max(0, ...books.map((book) => book.id)) + 1;
      const book = { id, ...input };
      books.push(book);
      await writeAll(books);
      return book;
    },
  };
}
