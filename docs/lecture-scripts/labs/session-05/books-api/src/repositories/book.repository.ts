// The shape of one book, as the API returns it.
export interface Book {
  id: number;
  title: string;
  author: string;
}

// What a client sends to create a book: everything except the id.
export interface NewBook {
  title: string;
  author: string;
}

// The repository layer: the only part of the program that knows where books
// are kept. Services talk to this interface, never to a file or a database.
export interface BookRepository {
  list(): Promise<Book[]>;
  get(id: number): Promise<Book | undefined>;
  create(input: NewBook): Promise<Book>;
}
