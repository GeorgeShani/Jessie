import express from "express";

const app = express();
app.use(express.json());

app.post("/books/:id", (req, res) => {
  res.json({
    "req.method": req.method,
    "req.path": req.path,
    "req.params": req.params,
    "req.query": req.query,
    "req.body": req.body,
    "typeof req.body.pages": typeof req.body.pages,
    "req.get('content-type')": req.get("content-type"),
  });
});

const server = app.listen(0, async () => {
  const { port } = server.address() as { port: number };
  const res = await fetch(`http://localhost:${port}/books/42?limit=5&tag=a&tag=b`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title: "Dune", pages: 412 }),
  });
  console.log(JSON.stringify(await res.json(), null, 2));
  server.close();
});
