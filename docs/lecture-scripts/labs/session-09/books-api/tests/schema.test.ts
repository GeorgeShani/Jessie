import { describe, expect, test } from "vitest";
import { NewBook, Page } from "../src/schemas/book.schema.js";

describe("NewBook", () => {
  const good = { title: "Dune", author: "Frank Herbert", slug: "dune" };

  test("a complete book passes", () => {
    expect(NewBook.safeParse(good).success).toBe(true);
  });

  test.each([
    ["a plain slug", "dune", true],
    ["with a hyphen", "dune-messiah", true],
    ["with digits", "book-2", true],
    ["capitals and a space", "Bad Slug", false],
    ["a trailing hyphen", "trailing-", false],
    ["two hyphens in a row", "dune--messiah", false],
    ["empty", "", false],
  ])("slug: %s", (_label, slug, valid) => {
    expect(NewBook.safeParse({ ...good, slug }).success).toBe(valid);
  });

  test("a missing title is reported on the title field", () => {
    const result = NewBook.safeParse({ ...good, title: "" });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.path).toEqual(["title"]);
      expect(result.error.issues[0]?.message).toBe("title is required");
    }
  });
});

describe("Page", () => {
  test("no query gives the defaults", () => {
    expect(Page.parse({})).toEqual({ limit: 20, offset: 0 });
  });

  test("text from the query string becomes numbers", () => {
    expect(Page.parse({ limit: "5", offset: "10" })).toEqual({
      limit: 5,
      offset: 10,
    });
  });

  test.each([["0"], ["101"], ["abc"], ["2.5"]])(
    "limit=%s is refused",
    (limit) => {
      expect(Page.safeParse({ limit }).success).toBe(false);
    },
  );
});
