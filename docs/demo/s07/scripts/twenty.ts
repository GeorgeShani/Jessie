// Sends twenty POST requests at the same moment and counts how many were stored.
const base = process.env.BASE ?? "http://localhost:3000";

const statuses = await Promise.all(
  Array.from({ length: 20 }, (_, i) =>
    fetch(`${base}/books`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: `Book ${i + 1}`, author: "Test Author", slug: `book-${i + 1}` }),
    }).then((res) => res.status),
  ),
);

const books = (await (await fetch(`${base}/books`)).json()) as { slug: string }[];
console.log("statuses:", [...new Set(statuses)].join(", "));
console.log(`stored: ${books.filter((b) => b.slug.startsWith("book-")).length} of 20`);
