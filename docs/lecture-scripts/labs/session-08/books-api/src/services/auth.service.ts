import argon2 from "argon2";
import jwt from "jsonwebtoken";
import { AppError } from "../errors.js";
import type { UserRepository } from "../repositories/user.repository.js";
import type { Credentials } from "../schemas/auth.schema.js";

// A signed token that says "this is user 7", valid for one hour
export function signToken(userId: number, secret: string): string {
  return jwt.sign({}, secret, {
    subject: String(userId),
    expiresIn: "1h",
    algorithm: "HS256",
  });
}

// The user id inside a valid token. Throws for a bad or expired token.
export function verifyToken(token: string, secret: string): number {
  const payload = jwt.verify(token, secret, { algorithms: ["HS256"] });
  if (typeof payload === "string" || typeof payload.sub !== "string") {
    throw new Error("unexpected payload");
  }
  return Number(payload.sub);
}

// The rules of accounts: hash on the way in, one vague error on a bad login
export function createAuthService(users: UserRepository, secret: string) {
  return {
    async register({ email, password }: Credentials) {
      const hash = await argon2.hash(password);
      const user = await users.create(email, hash);
      if (!user) throw new AppError(409, "that email is already registered");
      return user; // id and email, never the hash
    },

    async login({ email, password }: Credentials) {
      const user = await users.findByEmail(email);
      const ok =
        user !== undefined &&
        (await argon2.verify(user.passwordHash, password));
      if (!user || !ok) throw new AppError(401, "wrong email or password");
      return signToken(user.id, secret);
    },
  };
}

export type AuthService = ReturnType<typeof createAuthService>;
