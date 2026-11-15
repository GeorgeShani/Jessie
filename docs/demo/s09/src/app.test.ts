import { describe, expect, test } from "@jest/globals";
import request from "supertest";
import { createApp } from "./app";
import type { Book, Store } from "./store";
import type { User, UserStore } from "./users";

// Fakes: the same interfaces as the real stores, backed by arrays. No database, no files.
function createFakeStore(): Store {
  const rows: { userId: number; book: Book }[] = [];
  return {
    async list(userId) {
      return rows.filter((r) => r.userId === userId).map((r) => r.book);
    },
    async get(userId, id) {
      return rows.find((r) => r.userId === userId && r.book.id === id)?.book;
    },
    async create(userId, input) {
      const book = { id: rows.length + 1, ...input };
      rows.push({ userId, book });
      return book;
    },
  };
}

function createFakeUsers(): UserStore {
  const users: User[] = [];
  return {
    async findByEmail(email) {
      return users.find((u) => u.email === email);
    },
    async create(email, passwordHash) {
      if (users.some((u) => u.email === email)) return undefined;
      const user = { id: users.length + 1, email, passwordHash };
      users.push(user);
      return { id: user.id, email };
    },
  };
}

function makeApp() {
  return createApp({ store: createFakeStore(), users: createFakeUsers(), secret: "test-secret" });
}

async function registerAndLogin(app: ReturnType<typeof makeApp>, email: string) {
  const credentials = { email, password: "a long enough password" };
  await request(app).post("/auth/register").send(credentials).expect(201);
  const login = await request(app).post("/auth/login").send(credentials).expect(200);
  return login.body.token as string;
}

const dune = { title: "Dune", author: "Frank Herbert", slug: "dune" };

describe("the API", () => {
  test("GET /health answers ok", async () => {
    const res = await request(makeApp()).get("/health");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: "ok" });
  });

  test("register, log in, and call a protected route", async () => {
    const app = makeApp();
    const token = await registerAndLogin(app, "nino@example.com");

    const created = await request(app).post("/books").set("Authorization", `Bearer ${token}`).send(dune);
    expect(created.status).toBe(201);

    const list = await request(app).get("/books").set("Authorization", `Bearer ${token}`);
    expect(list.status).toBe(200);
    expect(list.body).toEqual([{ id: 1, ...dune }]);
  });

  test("no token gives 401", async () => {
    const res = await request(makeApp()).get("/books");
    expect(res.status).toBe(401);
  });

  test("a tampered token gives 401", async () => {
    const app = makeApp();
    const token = await registerAndLogin(app, "nino@example.com");
    const [header, payload, signature] = token.split(".");
    const forged = Buffer.from(JSON.stringify({ ...JSON.parse(Buffer.from(payload!, "base64url").toString()), sub: "2" })).toString("base64url");

    const res = await request(app).get("/books").set("Authorization", `Bearer ${header}.${forged}.${signature}`);
    expect(res.status).toBe(401);
  });

  test("a second user cannot read the first user's book", async () => {
    const app = makeApp();
    const tokenA = await registerAndLogin(app, "nino@example.com");
    const tokenB = await registerAndLogin(app, "luka@example.com");
    const created = await request(app).post("/books").set("Authorization", `Bearer ${tokenA}`).send(dune);

    const res = await request(app).get(`/books/${created.body.id}`).set("Authorization", `Bearer ${tokenB}`);
    expect(res.status).toBe(404);
  });

  test("a bad body gives 400 and the field message", async () => {
    const app = makeApp();
    const token = await registerAndLogin(app, "nino@example.com");

    const res = await request(app).post("/books").set("Authorization", `Bearer ${token}`).send({ ...dune, slug: "Bad Slug" });
    expect(res.status).toBe(400);
    expect(res.body.details.slug).toEqual(["use lowercase letters, digits and hyphens"]);
  });
});
