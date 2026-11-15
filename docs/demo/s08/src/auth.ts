import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { AppError } from "./errors";

// Adds req.user to Express's Request type. It is only a type: it disappears before the code runs.
declare global {
  namespace Express {
    interface Request {
      user?: { id: number };
    }
  }
}

export function signToken(userId: number, secret: string): string {
  return jwt.sign({}, secret, { subject: String(userId), expiresIn: "1h", algorithm: "HS256" });
}

export function requireAuth(secret: string) {
  return (req: Request, _res: Response, next: NextFunction) => {
    const header = req.headers.authorization;
    if (!header?.startsWith("Bearer ")) throw new AppError(401, "login required");

    try {
      const payload = jwt.verify(header.slice("Bearer ".length), secret, { algorithms: ["HS256"] });
      if (typeof payload === "string" || typeof payload.sub !== "string") throw new Error("unexpected payload");
      req.user = { id: Number(payload.sub) };
      next();
    } catch {
      throw new AppError(401, "invalid or expired token");
    }
  };
}
