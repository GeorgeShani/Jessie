import { afterAll, beforeAll, describe, expect, test } from "@jest/globals";
import { readFile } from "node:fs/promises";
import path from "node:path";
import pg from "pg";
import { createPgStore } from "./pg-store";
import { createPgUserStore } from "./users";

// Runs only when a separate TEST database is configured. Tests wipe tables: never point this at your real data.
const url = process.env.DATABASE_URL_TEST;
const maybe = url ? describe : describe.skip;

maybe("the PostgreSQL store (test database)", () => {
  const pool = new pg.Pool({ connectionString: url });

  beforeAll(async () => {
    await pool.query(await readFile(path.join(import.meta.dirname, "..", "schema.sql"), "utf-8"));
  });

  afterAll(async () => {
    await pool.end();
  });

  test("a created book comes back from list, with its author", async () => {
    const user = await createPgUserStore(pool).create("nino@example.com", "hash");
    const store = createPgStore(pool);

    await store.create(user!.id, { title: "Dune", author: "Frank Herbert", slug: "dune" });

    const books = await store.list(user!.id);
    expect(books).toHaveLength(1);
    expect(books[0]).toMatchObject({ title: "Dune", author: "Frank Herbert", slug: "dune" });
  });
});
