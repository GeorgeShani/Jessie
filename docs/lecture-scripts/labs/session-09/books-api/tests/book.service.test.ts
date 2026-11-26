import { describe, expect, test } from "vitest";
import { AppError } from "../src/errors.js";
import { createBookService } from "../src/services/book.service.js";
import { createFakeBookRepository } from "./fakes.js";

// A unit test of one layer: the service, with a fake repository under it.
// No HTTP, no database, no Express.
describe("book service", () => {
  const dune = { title: "Dune", author: "Frank Herbert", slug: "dune" };

  test("get returns the owner's book", async () => {
    const service = createBookService(createFakeBookRepository());
    const created = await service.create(1, dune);
    expect(await service.get(1, created.id)).toEqual(created);
  });

  test("get throws a 404 AppError for someone else's book", async () => {
    const service = createBookService(createFakeBookRepository());
    const created = await service.create(1, dune);

    const attempt = service.get(2, created.id);
    await expect(attempt).rejects.toThrow("book not found");
    await expect(attempt).rejects.toBeInstanceOf(AppError);
    await expect(attempt).rejects.toMatchObject({ status: 404 });
  });

  test("list pages through the user's books", async () => {
    const service = createBookService(createFakeBookRepository());
    for (const n of [1, 2, 3]) {
      await service.create(1, { ...dune, slug: `dune-${n}` });
    }
    const page = await service.list(1, { limit: 2, offset: 1 });
    expect(page.map((book) => book.slug)).toEqual(["dune-2", "dune-3"]);
  });
});
