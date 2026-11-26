import express from "express";
import { createBookController } from "./controllers/book.controller.js";
import { logger } from "./middleware/logger.js";
import type { BookRepository } from "./repositories/book.repository.js";
import { bookRoutes } from "./routes/book.routes.js";
import { createBookService } from "./services/book.service.js";

// Wires the layers: repository -> service -> controller -> routes.
// It never calls listen, so tests can use it without opening a port.
export function createApp({ books }: { books: BookRepository }) {
  const app = express();

  app.use(logger);
  app.use(express.json());

  app.get("/api/health", (_req, res) => {
    res.status(200).json({ status: "ok", message: "API is running" });
  });

  const bookController = createBookController(createBookService(books));
  app.use("/api/books", bookRoutes(bookController));

  // Nothing above answered: unknown route
  app.use((_req, res) => {
    res.status(404).json({ error: "Route not found" });
  });

  return app;
}
