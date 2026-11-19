import express from "express";

const app = express();

app.get("/books/:id", (req, res) => res.json({ matched: "/books/:id", id: req.params.id }));
app.get("/books/latest", (_req, res) => res.json({ matched: "/books/latest" }));

const server = app.listen(0, async () => {
  const { port } = server.address() as { port: number };
  const res = await fetch(`http://localhost:${port}/books/latest`);
  console.log("GET /books/latest ->", await res.json());
  server.close();
});
