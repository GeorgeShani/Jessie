import express, { type NextFunction, type Request, type Response } from "express";
import jwt from "jsonwebtoken";

const secret = "demo-secret-demo-secret-demo-secret";
const app = express();

function requireAuth(req: Request, res: Response, next: NextFunction) {
  const header = req.get("authorization") ?? "";
  const [scheme, token] = header.split(" ");
  if (scheme !== "Bearer" || !token) return void res.status(401).json({ error: "missing token" });
  try {
    const claims = jwt.verify(token, secret, { algorithms: ["HS256"] }) as jwt.JwtPayload;
    (req as Request & { userId?: string }).userId = claims.sub;
    next();
  } catch {
    res.status(401).json({ error: "invalid or expired token" });
  }
}

app.get("/public", (_req, res) => res.json({ hello: "anyone" }));
app.get("/me", requireAuth, (req, res) => res.json({ userId: (req as Request & { userId?: string }).userId }));

const server = app.listen(0, async () => {
  const { port } = server.address() as { port: number };
  const call = async (label: string, headers: Record<string, string> = {}, path = "/me") => {
    const res = await fetch(`http://localhost:${port}${path}`, { headers });
    console.log(`${label.padEnd(18)} -> ${res.status} ${await res.text()}`);
  };
  const good = jwt.sign({ sub: "42" }, secret, { expiresIn: "15m" });
  const expired = jwt.sign({ sub: "42" }, secret, { expiresIn: -5 });
  await call("public route", {}, "/public");
  await call("no header");
  await call("good token", { Authorization: `Bearer ${good}` });
  await call("expired token", { Authorization: `Bearer ${expired}` });
  await call("garbage token", { Authorization: "Bearer abc.def.ghi" });
  await call("wrong scheme", { Authorization: `Token ${good}` });
  server.close();
});
