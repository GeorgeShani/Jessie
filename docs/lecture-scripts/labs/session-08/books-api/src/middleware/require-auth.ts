import type { NextFunction, Request, Response } from "express";
import { AppError } from "../errors.js";
import { verifyToken } from "../services/auth.service.js";

// Teach TypeScript that a request can carry the logged-in user
declare global {
  namespace Express {
    interface Request {
      user?: { id: number };
    }
  }
}

// Middleware: no valid token, no entry
export function requireAuth(secret: string) {
  return (req: Request, _res: Response, next: NextFunction) => {
    const header = req.headers.authorization;
    if (!header?.startsWith("Bearer ")) {
      throw new AppError(401, "login required");
    }
    try {
      req.user = { id: verifyToken(header.slice("Bearer ".length), secret) };
    } catch {
      throw new AppError(401, "invalid or expired token");
    }
    next();
  };
}

// For controllers behind requireAuth: the id of the logged-in user
export function currentUserId(req: Request): number {
  if (!req.user) throw new AppError(401, "login required");
  return req.user.id;
}
