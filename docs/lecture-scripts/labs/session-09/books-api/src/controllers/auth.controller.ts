import type { Request, Response } from "express";
import { z } from "zod";
import { AppError } from "../errors.js";
import { Credentials } from "../schemas/auth.schema.js";
import type { AuthService } from "../services/auth.service.js";

export function createAuthController(service: AuthService) {
  return {
    // POST /api/auth/register
    async register(req: Request, res: Response) {
      const parsed = Credentials.safeParse(req.body);
      if (!parsed.success) {
        throw new AppError(
          400,
          "invalid input",
          z.flattenError(parsed.error).fieldErrors,
        );
      }
      res.status(201).json(await service.register(parsed.data));
    },

    // POST /api/auth/login
    async login(req: Request, res: Response) {
      const parsed = Credentials.safeParse(req.body);
      if (!parsed.success) throw new AppError(400, "invalid input");
      res.json({ token: await service.login(parsed.data) });
    },
  };
}

export type AuthController = ReturnType<typeof createAuthController>;
