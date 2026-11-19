type Book = { id: number; title: string; pages?: number };

function describe(book: Book): string {
  return `${book.title} (${book.pages.toFixed(0)} pages)`;
}

const a: Book = { id: "1", title: "Dune" };
console.log(describe(a), a.titel);
