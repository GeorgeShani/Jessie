import { Router } from "express";
import type { BookController } from "../controllers/book.controller.js";

// The routes layer: which method and URL go to which controller function.
// Mounted at /api/books, so "/" here means /api/books.
export function bookRoutes(controller: BookController): Router {
  const router = Router();
  router.get("/", controller.list);
  router.get("/:id", controller.get);
  router.post("/", controller.create);
  return router;
}
