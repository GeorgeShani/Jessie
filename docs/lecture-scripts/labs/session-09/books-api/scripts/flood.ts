// Sends twenty POST /api/books at the same moment, then counts what was stored.
// Run it while the server is running: npx tsx scripts/flood.ts
const url = "http://localhost:3000/api/books";
const run = Date.now();

const statuses = await Promise.all(
  Array.from({ length: 20 }, async (_, i) => {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: `Book ${i + 1}`,
        author: "Flood Tester",
        slug: `flood-${run}-${i + 1}`,
      }),
    });
    return res.status;
  }),
);
console.log("statuses:", statuses.join(" "));

const books: { slug: string }[] = await (
  await fetch(`${url}?limit=100`)
).json();
const stored = books.filter((book) => book.slug.startsWith(`flood-${run}-`));
console.log(`sent 20, stored ${stored.length}`);
