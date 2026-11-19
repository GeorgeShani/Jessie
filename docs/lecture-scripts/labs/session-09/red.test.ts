import { expect, it } from "vitest";
import { add } from "./math";

it("a deliberately wrong expectation", () => {
  expect(add(2, 2)).toBe(5);
});
