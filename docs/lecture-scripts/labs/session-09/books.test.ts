import type { AddressInfo } from "node:net";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { makeApp, memoryStore } from "./books";

let server: ReturnType<ReturnType<typeof makeApp>["listen"]>;
let base = "";

beforeEach(async () => {
  server = makeApp(memoryStore()).listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  base = `http://localhost:${(server.address() as AddressInfo).port}`;
});

afterEach(() => new Promise((resolve) => server.close(resolve)));

const post = (body: unknown) =>
  fetch(`${base}/books`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });

describe("books API, with a fake store", () => {
  it("starts empty", async () => {
    const res = await fetch(`${base}/books`);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual([]);
  });

  it("creates a book and lists it", async () => {
    const created = await post({ title: "  Dune  " });
    expect(created.status).toBe(201);
    expect(await created.json()).toEqual({ id: 1, title: "Dune" });

    const list = await (await fetch(`${base}/books`)).json();
    expect(list).toHaveLength(1);
  });

  it("answers 400 for a bad body", async () => {
    const res = await post({ title: "   " });
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "title is required" });
  });

  it("each test starts with a fresh store", async () => {
    expect(await (await fetch(`${base}/books`)).json()).toEqual([]);
  });
});
