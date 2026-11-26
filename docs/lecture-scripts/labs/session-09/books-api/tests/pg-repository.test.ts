import pg from "pg";
import { afterAll, beforeAll, describe, expect, test } from "vitest";
import { migrate } from "../src/db/migrate.js";
import { createPgBookRepository } from "../src/repositories/book.pg-repository.js";
import { createPgUserRepository } from "../src/repositories/user.pg-repository.js";

// Runs only when a separate TEST database is configured (a Neon branch).
// It wipes that database, so it must never be your development one.
const url = process.env.DATABASE_URL_TEST;
const maybe = url ? describe : describe.skip;

maybe("the PostgreSQL repositories (test database)", () => {
  const pool = new pg.Pool({ connectionString: url });

  beforeAll(async () => {
    await pool.query("DROP SCHEMA public CASCADE; CREATE SCHEMA public;");
    await migrate(pool); // the same migrations as production, from zero
  });

  afterAll(async () => {
    await pool.end();
  });

  test("a created book comes back from list, with its author", async () => {
    const user = await createPgUserRepository(pool).create(
      "nino@example.com",
      "hash",
    );
    const books = createPgBookRepository(pool);
    await books.create(user!.id, {
      title: "Dune",
      author: "Frank Herbert",
      slug: "dune",
    });

    const found = await books.list(user!.id, { limit: 20, offset: 0 });
    expect(found).toHaveLength(1);
    expect(found[0]).toMatchObject({
      title: "Dune",
      author: "Frank Herbert",
      slug: "dune",
    });
  });

  test("another user's book is invisible", async () => {
    const other = await createPgUserRepository(pool).create(
      "luka@example.com",
      "hash",
    );
    const books = createPgBookRepository(pool);
    expect(await books.list(other!.id, { limit: 20, offset: 0 })).toEqual([]);
  });
});
