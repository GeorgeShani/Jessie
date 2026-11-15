export interface Book {
  id: number;
  title: string;
  author: string;
  slug: string;
}

export type NewBook = Omit<Book, "id">;

// What the routes need from storage. Every method takes the user: a user only ever sees their own books.
export interface Store {
  list(userId: number): Promise<Book[]>;
  get(userId: number, id: number): Promise<Book | undefined>;
  create(userId: number, input: NewBook): Promise<Book>;
}
