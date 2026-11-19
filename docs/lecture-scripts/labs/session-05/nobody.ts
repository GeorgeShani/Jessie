import express from "express";

const app = express();
app.use(express.json());   // <- try it with this line on, then off

app.post("/books", (req, res) => {
  console.log("req.body is:", req.body);
  res.json({ receivedBody: req.body ?? null });
});

const server = app.listen(0, async () => {
  const { port } = server.address() as { port: number };
  const res = await fetch(`http://localhost:${port}/books`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title: "Dune" }),
  });
  console.log("answer:", await res.json());
  server.close();
});
