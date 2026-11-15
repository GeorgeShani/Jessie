import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

export interface Book {
  id: number;
  title: string;
  author: string;
}

export interface NewBook {
  title: string;
  author: string;
}

// What the routes need from storage. A file today, PostgreSQL in session 7.
export interface Store {
  list(): Promise<Book[]>;
  get(id: number): Promise<Book | undefined>;
  create(input: NewBook): Promise<Book>;
}

export function createStore(filePath: string): Store {
  async function readAll(): Promise<Book[]> {
    try {
      return JSON.parse(await readFile(filePath, "utf-8"));
    } catch (err) {
      if (err instanceof Error && "code" in err && err.code === "ENOENT") return [];
      if (err instanceof SyntaxError) throw new Error(`${filePath} does not contain valid JSON`);
      throw err;
    }
  }

  async function writeAll(books: Book[]): Promise<void> {
    await mkdir(path.dirname(filePath), { recursive: true });
    await writeFile(filePath, JSON.stringify(books, null, 2));
  }

  return {
    list: readAll,
    async get(id) {
      return (await readAll()).find((book) => book.id === id);
    },
    async create(input) {
      const books = await readAll();
      const book: Book = { id: Math.max(0, ...books.map((b) => b.id)) + 1, ...input };
      books.push(book);
      await writeAll(books);
      return book;
    },
  };
}
