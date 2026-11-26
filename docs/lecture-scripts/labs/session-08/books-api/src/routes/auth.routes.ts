import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import type { AuthController } from "../controllers/auth.controller.js";

// Mounted at /api/auth
export function authRoutes(controller: AuthController): Router {
  const router = Router();

  // Ten login attempts per fifteen minutes, per client
  const loginLimiter = rateLimit({
    windowMs: 15 * 60_000,
    limit: 10,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: { error: "Too many login attempts, try again later" },
  });

  router.post("/register", controller.register);
  router.post("/login", loginLimiter, controller.login);
  return router;
}
