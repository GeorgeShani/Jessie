import { describe, expect, it, vi } from "vitest";
import { add, isExpired } from "./math";

describe("add", () => {
  it("adds two numbers", () => {
    expect(add(2, 3)).toBe(5);
  });

  it("compares objects by content with toEqual, not toBe", () => {
    expect({ a: 1 }).toEqual({ a: 1 });
    expect({ a: 1 }).not.toBe({ a: 1 });
  });
});

describe("isExpired with a fake clock", () => {
  it("flips exactly at the deadline, without waiting", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-01T10:00:00Z"));
    const deadline = Date.now() + 15 * 60 * 1000;

    expect(isExpired(deadline)).toBe(false);
    vi.advanceTimersByTime(15 * 60 * 1000);
    expect(isExpired(deadline)).toBe(true);

    vi.useRealTimers();
  });
});
