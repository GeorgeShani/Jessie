import argon2 from "argon2";
import { afterEach, describe, expect, test, vi } from "vitest";
import { signToken, verifyToken } from "../src/services/auth.service.js";

describe("password hashing", () => {
  test("the right password verifies, the wrong one does not", async () => {
    const hash = await argon2.hash("correct horse battery");
    expect(hash.startsWith("$argon2id$")).toBe(true);
    expect(await argon2.verify(hash, "correct horse battery")).toBe(true);
    expect(await argon2.verify(hash, "wrong password")).toBe(false);
  });

  test("the same password hashes differently each time (salt)", async () => {
    const a = await argon2.hash("correct horse battery");
    const b = await argon2.hash("correct horse battery");
    expect(a).not.toBe(b);
  });
});

describe("tokens", () => {
  afterEach(() => {
    vi.useRealTimers(); // never leave the clock frozen for the next test
  });

  test("a token carries the user id", () => {
    const token = signToken(7, "test-secret");
    expect(verifyToken(token, "test-secret")).toBe(7);
  });

  test("a token stops working after one hour", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-15T10:00:00Z"));
    const token = signToken(7, "test-secret");
    expect(verifyToken(token, "test-secret")).toBe(7);

    vi.setSystemTime(new Date("2026-12-15T11:00:01Z")); // one second past
    expect(() => verifyToken(token, "test-secret")).toThrow("jwt expired");
  });

  test("a token signed with another secret is refused", () => {
    const token = signToken(7, "someone-elses-secret");
    expect(() => verifyToken(token, "test-secret")).toThrow(
      "invalid signature",
    );
  });
});
