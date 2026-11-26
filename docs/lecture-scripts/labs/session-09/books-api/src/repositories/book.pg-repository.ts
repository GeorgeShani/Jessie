import type pg from "pg";
import { isUniqueViolation } from "../db/pool.js";
import { AppError } from "../errors.js";
import type { Book, BookRepository } from "./book.repository.js";

// Every read returns the same four columns, with the author's name joined in
const SELECT_BOOKS = `
  SELECT b.id, b.title, a.name AS author, b.slug
  FROM books b
  JOIN authors a ON a.id = b.author_id`;

// Keeps the books in PostgreSQL. Ownership is part of every query.
export function createPgBookRepository(pool: pg.Pool): BookRepository {
  return {
    async list(userId, { limit, offset }) {
      const { rows } = await pool.query<Book>(
        `${SELECT_BOOKS} WHERE b.user_id = $1 ORDER BY b.id LIMIT $2 OFFSET $3`,
        [userId, limit, offset],
      );
      return rows;
    },

    async get(userId, id) {
      const { rows } = await pool.query<Book>(
        `${SELECT_BOOKS} WHERE b.id = $1 AND b.user_id = $2`,
        [id, userId],
      );
      return rows[0];
    },

    async create(userId, input) {
      const client = await pool.connect(); // one connection for the whole transaction
      try {
        await client.query("BEGIN");
        const author = await client.query<{ id: number }>(
          `INSERT INTO authors (name) VALUES ($1)
           ON CONFLICT (name) DO UPDATE SET name = EXCLUDED.name
           RETURNING id`,
          [input.author],
        );
        const book = await client.query<{ id: number }>(
          `INSERT INTO books (title, slug, author_id, user_id)
           VALUES ($1, $2, $3, $4)
           RETURNING id`,
          [input.title, input.slug, author.rows[0]!.id, userId], // RETURNING gives exactly one row
        );
        await client.query("COMMIT");
        return { id: book.rows[0]!.id, ...input };
      } catch (err) {
        await client.query("ROLLBACK");
        // Translate the database's language (23505) into the application's
        if (isUniqueViolation(err)) {
          throw new AppError(409, "you already have a book with that slug");
        }
        throw err;
      } finally {
        client.release(); // always give the connection back
      }
    },
  };
}
