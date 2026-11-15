import type { Pool } from "pg";

export interface User {
  id: number;
  email: string;
  passwordHash: string;
}

export interface UserStore {
  findByEmail(email: string): Promise<User | undefined>;
  // Returns undefined when the email is already taken.
  create(email: string, passwordHash: string): Promise<{ id: number; email: string } | undefined>;
}

export function createPgUserStore(pool: Pool): UserStore {
  return {
    async findByEmail(email) {
      const { rows } = await pool.query<{ id: number; email: string; password_hash: string }>(
        "SELECT id, email, password_hash FROM users WHERE email = $1",
        [email],
      );
      const row = rows[0];
      return row && { id: row.id, email: row.email, passwordHash: row.password_hash };
    },

    async create(email, passwordHash) {
      try {
        const { rows } = await pool.query<{ id: number; email: string }>(
          "INSERT INTO users (email, password_hash) VALUES ($1, $2) RETURNING id, email",
          [email, passwordHash],
        );
        return rows[0];
      } catch (err) {
        if (err instanceof Error && "code" in err && err.code === "23505") return undefined; // unique_violation
        throw err;
      }
    },
  };
}
