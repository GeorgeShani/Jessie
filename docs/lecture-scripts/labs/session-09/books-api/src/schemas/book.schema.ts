import { z } from "zod";

// What a client must send to create a book
export const NewBook = z.object({
  title: z.string().min(1, "title is required").max(100, "title is too long"),
  author: z.string().min(1, "author is required"),
  slug: z
    .string()
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "use lowercase letters, digits and hyphens",
    ),
});

export type NewBook = z.infer<typeof NewBook>;

// ?limit=20&offset=40 arrive as text: coerce turns them into numbers
export const Page = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(20),
  offset: z.coerce.number().int().min(0).default(0),
});

export type Page = z.infer<typeof Page>;

// The :id in /api/books/:id
export const BookId = z.coerce.number().int().positive();
