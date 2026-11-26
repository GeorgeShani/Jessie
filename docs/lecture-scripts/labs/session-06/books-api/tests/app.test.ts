import { tmpdir } from "node:os";
import path from "node:path";
import { describe, it, expect } from "vitest";
import request from "supertest";
import { createApp } from "../src/app.js";
import { createFileBookRepository } from "../src/repositories/book.file-repository.js";

// A throwaway file, so the tests never touch data/books.json
const file = path.join(tmpdir(), `books-test-${Date.now()}.json`);
const app = createApp({ books: createFileBookRepository(file) });

describe("Express Application", () => {
  it("GET /api/health returns 200", async () => {
    const response = await request(app).get("/api/health");

    expect(response.status).toBe(200);
  });

  it("GET /api/health returns API status", async () => {
    const response = await request(app).get("/api/health");

    expect(response.body).toEqual({
      status: "ok",
      message: "API is running",
    });
  });

  it("returns 404 for unknown routes", async () => {
    const response = await request(app).get("/does-not-exist");

    expect(response.status).toBe(404);
    expect(response.body).toEqual({
      error: "Route not found",
    });
  });
});
