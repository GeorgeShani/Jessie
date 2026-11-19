CREATE TABLE authors (
  id   SERIAL PRIMARY KEY,
  name TEXT NOT NULL UNIQUE
);

CREATE TABLE books (
  id        SERIAL PRIMARY KEY,
  title     TEXT NOT NULL,
  pages     INTEGER CHECK (pages > 0),
  author_id INTEGER NOT NULL REFERENCES authors(id)
);
