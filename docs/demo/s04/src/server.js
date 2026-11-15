import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import http from "node:http";
import path from "node:path";
import { pipeline } from "node:stream/promises";
import { matchRoute } from "./routes.js";
import { createStore } from "./store.js";

const dataFile = path.join(import.meta.dirname, "..", "data", "books.json");
const store = createStore(dataFile);

function send(res, status, body) {
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(body));
}

async function readJson(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  return JSON.parse(Buffer.concat(chunks).toString());
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");
  const match = matchRoute(req.method, url.pathname);

  if (match.status === 404) return send(res, 404, { error: "not found" });
  if (match.status === 405) return send(res, 405, { error: "method not allowed" });

  if (match.route === "GET /health") {
    return send(res, 200, { status: "ok" });
  }

  if (match.route === "GET /books") {
    let books = await store.readAll();
    const limit = url.searchParams.get("limit");
    if (limit !== null) {
      const n = Number(limit);
      if (!Number.isInteger(n) || n < 0) return send(res, 400, { error: "limit must be a whole number" });
      books = books.slice(0, n);
    }
    return send(res, 200, books);
  }

  if (match.route === "POST /books") {
    let body;
    try {
      body = await readJson(req);
    } catch {
      return send(res, 400, { error: "body must be valid JSON" });
    }
    const books = await store.readAll();
    const book = { id: books.length + 1, title: body.title, author: body.author };
    books.push(book);
    await store.writeAll(books);
    return send(res, 201, book);
  }

  if (match.route === "GET /export") {
    try {
      await stat(dataFile);
    } catch {
      return send(res, 404, { error: "nothing to export yet" });
    }
    res.writeHead(200, { "Content-Type": "application/json" });
    return pipeline(createReadStream(dataFile), res);
  }
});

server.listen(3000, () => console.log("http://localhost:3000"));
