import type pg from "pg";
import { isUniqueViolation } from "../db/pool.js";
import type { User, UserRepository } from "./user.repository.js";

export function createPgUserRepository(pool: pg.Pool): UserRepository {
  return {
    async findByEmail(email) {
      const { rows } = await pool.query<User>(
        `SELECT id, email, password_hash AS "passwordHash"
         FROM users
         WHERE email = $1`,
        [email],
      );
      return rows[0];
    },

    async create(email, passwordHash) {
      try {
        const { rows } = await pool.query<{ id: number; email: string }>(
          `INSERT INTO users (email, password_hash)
           VALUES ($1, $2)
           RETURNING id, email`,
          [email, passwordHash],
        );
        return rows[0];
      } catch (err) {
        if (isUniqueViolation(err)) return undefined; // email taken
        throw err;
      }
    },
  };
}
