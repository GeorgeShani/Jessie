import { createApp } from "../src/app.js";
import type {
  Book,
  BookRepository,
} from "../src/repositories/book.repository.js";
import type {
  User,
  UserRepository,
} from "../src/repositories/user.repository.js";

// Test doubles: they keep data in arrays, so the tests need no database.
// They are typed as BookRepository and UserRepository, so `npm run typecheck` fails the
// day they stop matching the real ones.

export function createFakeBookRepository(): BookRepository {
  const rows: { userId: number; book: Book }[] = [];
  return {
    async list(userId, { limit, offset }) {
      return rows
        .filter((row) => row.userId === userId)
        .map((row) => row.book)
        .slice(offset, offset + limit);
    },
    async get(userId, id) {
      return rows.find((row) => row.userId === userId && row.book.id === id)
        ?.book;
    },
    async create(userId, input) {
      const book = { id: rows.length + 1, ...input };
      rows.push({ userId, book });
      return book;
    },
  };
}

export function createFakeUserRepository(): UserRepository {
  const users: User[] = [];
  return {
    async findByEmail(email) {
      return users.find((user) => user.email === email);
    },
    async create(email, passwordHash) {
      if (users.some((user) => user.email === email)) return undefined;
      const user = { id: users.length + 1, email, passwordHash };
      users.push(user);
      return { id: user.id, email };
    },
  };
}

// A fresh app with empty fakes: every test starts from nothing
export function makeApp() {
  return createApp({
    books: createFakeBookRepository(),
    users: createFakeUserRepository(),
    secret: "test-secret",
  });
}
