import express, { type ErrorRequestHandler } from "express";
import { z } from "zod";

class AppError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
  ) {
    super(message);
  }
}

const app = express();
app.use(express.json());

const Body = z.object({ title: z.string().min(1) });

app.post("/books", (req, res) => {
  const parsed = Body.safeParse(req.body);
  if (!parsed.success) throw new AppError(400, "validation_failed", parsed.error.issues[0].message);
  res.status(201).json(parsed.data);
});

app.get("/missing", () => {
  throw new AppError(404, "not_found", "no such book");
});

app.get("/async-boom", async () => {
  await new Promise((r) => setTimeout(r, 10));
  throw new Error("database exploded: password=hunter2");
});

const onError: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof AppError) {
    res.status(err.status).json({ error: { code: err.code, message: err.message } });
    return;
  }
  if (err.type === "entity.parse.failed") {
    res.status(400).json({ error: { code: "bad_json", message: "request body is not valid JSON" } });
    return;
  }
  console.error("  [server log only]", err.message);
  res.status(500).json({ error: { code: "internal", message: "something went wrong" } });
};
app.use(onError);

const server = app.listen(0, async () => {
  const { port } = server.address() as { port: number };
  const call = async (path: string, init?: RequestInit) => {
    const res = await fetch(`http://localhost:${port}${path}`, init);
    console.log(`${init?.method ?? "GET"} ${path} -> ${res.status} ${await res.text()}`);
  };
  const json = { method: "POST", headers: { "Content-Type": "application/json" } };
  await call("/books", { ...json, body: JSON.stringify({ title: "Dune" }) });
  await call("/books", { ...json, body: JSON.stringify({ title: "" }) });
  await call("/books", { ...json, body: "{ this is not json" });
  await call("/missing");
  await call("/async-boom");
  server.close();
});
