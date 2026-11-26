import request from "supertest";
import { describe, expect, test } from "vitest";
import { makeApp } from "./fakes.js";

type App = ReturnType<typeof makeApp>;

const dune = { title: "Dune", author: "Frank Herbert", slug: "dune" };

// Registers a user, logs in, and returns the token
async function registerAndLogin(app: App, email: string): Promise<string> {
  const credentials = { email, password: "a long enough password" };
  await request(app).post("/api/auth/register").send(credentials).expect(201);
  const login = await request(app)
    .post("/api/auth/login")
    .send(credentials)
    .expect(200);
  return login.body.token;
}

describe("the basics", () => {
  test("GET /api/health answers ok", async () => {
    const res = await request(makeApp()).get("/api/health");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: "ok", message: "API is running" });
  });

  test("an unknown route gives 404 in the usual error shape", async () => {
    const res = await request(makeApp()).get("/does-not-exist");
    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: "Route not found" });
  });

  test("a broken JSON body gives 400, not 500", async () => {
    const res = await request(makeApp())
      .post("/api/auth/register")
      .set("Content-Type", "application/json")
      .send('{"email": ');
    expect(res.status).toBe(400);
    expect(res.body).toEqual({ error: "body is not valid JSON" });
  });
});

describe("authentication", () => {
  test("register, log in, and call a protected route", async () => {
    const app = makeApp();
    const token = await registerAndLogin(app, "nino@example.com");
    const auth = `Bearer ${token}`;

    const created = await request(app)
      .post("/api/books")
      .set("Authorization", auth)
      .send(dune);
    expect(created.status).toBe(201);

    const list = await request(app)
      .get("/api/books")
      .set("Authorization", auth);
    expect(list.status).toBe(200);
    expect(list.body).toEqual([{ id: 1, ...dune }]);
  });

  test("registering never returns the password or the hash", async () => {
    const res = await request(makeApp())
      .post("/api/auth/register")
      .send({ email: "nino@example.com", password: "a long enough password" });
    expect(res.body).toEqual({ id: 1, email: "nino@example.com" });
  });

  test("a wrong password and an unknown email get the same answer", async () => {
    const app = makeApp();
    await registerAndLogin(app, "nino@example.com");
    const wrong = await request(app)
      .post("/api/auth/login")
      .send({ email: "nino@example.com", password: "not the password" });
    const unknown = await request(app)
      .post("/api/auth/login")
      .send({ email: "nobody@example.com", password: "not the password" });
    expect(wrong.status).toBe(401);
    expect(unknown.status).toBe(401);
    expect(wrong.body).toEqual(unknown.body);
  });

  test("no token gives 401", async () => {
    const res = await request(makeApp()).get("/api/books");
    expect(res.status).toBe(401);
  });

  test("a tampered token gives 401", async () => {
    const app = makeApp();
    const token = await registerAndLogin(app, "nino@example.com");
    const [header, payload, signature] = token.split(".");
    const claims = JSON.parse(Buffer.from(payload!, "base64url").toString());
    const forged = Buffer.from(
      JSON.stringify({ ...claims, sub: "2" }),
    ).toString("base64url");

    const res = await request(app)
      .get("/api/books")
      .set("Authorization", `Bearer ${header}.${forged}.${signature}`);
    expect(res.status).toBe(401);
  });
});

describe("ownership and validation", () => {
  test("a second user cannot read the first user's book", async () => {
    const app = makeApp();
    const nino = await registerAndLogin(app, "nino@example.com");
    const luka = await registerAndLogin(app, "luka@example.com");

    const created = await request(app)
      .post("/api/books")
      .set("Authorization", `Bearer ${nino}`)
      .send(dune);

    const res = await request(app)
      .get(`/api/books/${created.body.id}`)
      .set("Authorization", `Bearer ${luka}`);
    expect(res.status).toBe(404);

    const list = await request(app)
      .get("/api/books")
      .set("Authorization", `Bearer ${luka}`);
    expect(list.body).toEqual([]);
  });

  test("a bad body gives 400 and the field message", async () => {
    const app = makeApp();
    const token = await registerAndLogin(app, "nino@example.com");

    const res = await request(app)
      .post("/api/books")
      .set("Authorization", `Bearer ${token}`)
      .send({ ...dune, slug: "Bad Slug" });
    expect(res.status).toBe(400);
    expect(res.body.details.slug).toEqual([
      "use lowercase letters, digits and hyphens",
    ]);
  });
});
