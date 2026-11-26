-- 001: the first two tables of the Books API.
-- Never edit this file once it has run anywhere: add a new migration instead.

CREATE TABLE authors (
  id   integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL UNIQUE
);

CREATE TABLE books (
  id         integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title      text NOT NULL CHECK (length(title) BETWEEN 1 AND 100),
  slug       text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  author_id  integer NOT NULL REFERENCES authors (id),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- "all books by this author" should not read the whole table
CREATE INDEX books_author_id_idx ON books (author_id);
