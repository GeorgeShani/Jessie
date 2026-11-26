import cors from "cors";
import express from "express";
import { rateLimit } from "express-rate-limit";
import { createAuthController } from "./controllers/auth.controller.js";
import { createBookController } from "./controllers/book.controller.js";
import { errorHandler, notFound } from "./middleware/error-handler.js";
import { logger } from "./middleware/logger.js";
import { requireAuth } from "./middleware/require-auth.js";
import type { BookRepository } from "./repositories/book.repository.js";
import type { UserRepository } from "./repositories/user.repository.js";
import { authRoutes } from "./routes/auth.routes.js";
import { bookRoutes } from "./routes/book.routes.js";
import { createAuthService } from "./services/auth.service.js";
import { createBookService } from "./services/book.service.js";

interface AppOptions {
  books: BookRepository;
  users: UserRepository;
  secret: string; // signs and verifies tokens
  corsOrigin?: string; // the one page allowed to call us from a browser
}

// Wires the layers: repository -> service -> controller -> routes.
// It never calls listen, so tests can use it without opening a port.
export function createApp({ books, users, secret, corsOrigin }: AppOptions) {
  const app = express();

  app.use(logger);
  app.use(cors({ origin: corsOrigin ?? false }));
  app.use(
    rateLimit({
      windowMs: 60_000,
      limit: 100,
      standardHeaders: "draft-8",
      legacyHeaders: false,
      message: { error: "Too many requests, try again in a minute" },
    }),
  );
  app.use(express.json({ limit: "10kb" }));

  app.get("/api/health", (_req, res) => {
    res.status(200).json({ status: "ok", message: "API is running" });
  });

  const authController = createAuthController(createAuthService(users, secret));
  const bookController = createBookController(createBookService(books));

  app.use("/api/auth", authRoutes(authController));
  app.use("/api/books", requireAuth(secret), bookRoutes(bookController));

  app.use(notFound);
  app.use(errorHandler); // always last

  return app;
}
