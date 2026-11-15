import { afterEach, describe, expect, jest, test } from "@jest/globals";
import argon2 from "argon2";
import jwt from "jsonwebtoken";
import { signToken } from "./auth";

describe("password hashing", () => {
  test("the right password verifies and the wrong one does not", async () => {
    const hash = await argon2.hash("correct horse battery");
    expect(hash.startsWith("$argon2id$")).toBe(true);
    expect(await argon2.verify(hash, "correct horse battery")).toBe(true);
    expect(await argon2.verify(hash, "wrong password")).toBe(false);
  });
});

describe("tokens", () => {
  afterEach(() => {
    jest.useRealTimers();
  });

  test("a token stops working after it expires", () => {
    jest.useFakeTimers({ now: new Date("2026-12-15T10:00:00Z") });
    const token = signToken(7, "test-secret");
    expect(jwt.verify(token, "test-secret", { algorithms: ["HS256"] })).toMatchObject({ sub: "7" });

    jest.setSystemTime(new Date("2026-12-15T11:00:01Z")); // one second past the hour
    expect(() => jwt.verify(token, "test-secret", { algorithms: ["HS256"] })).toThrow("jwt expired");
  });
});
