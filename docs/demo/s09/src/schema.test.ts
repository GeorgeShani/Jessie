import { describe, expect, test } from "@jest/globals";
import { NewBook } from "./schema";

describe("NewBook", () => {
  const good = { title: "Dune", author: "Frank Herbert", slug: "dune" };

  test.each([
    ["a plain slug", "dune", true],
    ["with a hyphen", "dune-messiah", true],
    ["with a digit", "dune2", true],
    ["capitals and a space", "Bad Slug", false],
    ["a trailing hyphen", "trailing-", false],
    ["empty", "", false],
  ])("slug: %s", (_label, slug, valid) => {
    expect(NewBook.safeParse({ ...good, slug }).success).toBe(valid);
  });

  test("a missing title is reported on the title field", () => {
    const result = NewBook.safeParse({ ...good, title: "" });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe("title is required");
    }
  });
});
