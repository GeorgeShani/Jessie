import { NewBook } from "./schema";

const values = ["dune", "dune-messiah", "dune2", "Bad Slug", "trailing-", "-leading", "double--dash", ""];

console.table(
  values.map((value) => ({
    value,
    valid: NewBook.shape.slug.safeParse(value).success,
  })),
);
