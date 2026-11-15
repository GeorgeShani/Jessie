import type { Pool } from "pg";
import type { Book, Store } from "./store";

const SELECT_BOOKS = `
  SELECT b.id, b.title, b.slug, a.name AS author
  FROM books b
  JOIN authors a ON a.id = b.author_id`;

export function createPgStore(pool: Pool): Store {
  return {
    async list(userId) {
      const { rows } = await pool.query<Book>(`${SELECT_BOOKS} WHERE b.user_id = $1 ORDER BY b.id`, [userId]);
      return rows;
    },

    async get(userId, id) {
      const { rows } = await pool.query<Book>(`${SELECT_BOOKS} WHERE b.id = $1 AND b.user_id = $2`, [id, userId]);
      return rows[0];
    },

    async create(userId, input) {
      const client = await pool.connect();
      try {
        await client.query("BEGIN");
        const author = await client.query<{ id: number }>(
          `INSERT INTO authors (name) VALUES ($1)
           ON CONFLICT (name) DO UPDATE SET name = EXCLUDED.name
           RETURNING id`,
          [input.author],
        );
        const book = await client.query<{ id: number }>(
          `INSERT INTO books (user_id, title, slug, author_id) VALUES ($1, $2, $3, $4) RETURNING id`,
          [userId, input.title, input.slug, author.rows[0]!.id],
        );
        await client.query("COMMIT");
        return { id: book.rows[0]!.id, ...input };
      } catch (err) {
        await client.query("ROLLBACK");
        throw err;
      } finally {
        client.release();
      }
    },
  };
}
