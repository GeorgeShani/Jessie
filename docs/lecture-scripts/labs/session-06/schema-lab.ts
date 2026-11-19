import { z } from "zod";

const BookInput = z.object({
  title: z.string().trim().min(1).max(200),
  author: z.string().trim().min(1),
  pages: z.number().int().positive().optional(),
  tags: z.array(z.string()).max(5).default([]),
});

type BookInput = z.infer<typeof BookInput>;

const inputs: unknown[] = [
  { title: "Dune", author: "Frank Herbert", pages: 412 },
  { title: "  Dune  ", author: "Frank Herbert" },
  { title: "", author: 42, pages: -3, color: "red" },
  "not even an object",
];

for (const input of inputs) {
  const result = BookInput.safeParse(input);
  console.log("input :", JSON.stringify(input));
  if (result.success) {
    const book: BookInput = result.data;
    console.log("  OK  ->", JSON.stringify(book));
  } else {
    for (const issue of result.error.issues) {
      console.log(`  BAD -> ${issue.path.join(".") || "(root)"}: ${issue.message}`);
    }
  }
  console.log();
}
