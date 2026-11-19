import express, { type NextFunction, type Request, type Response } from "express";

const app = express();

function step(name: string) {
  return (req: Request, _res: Response, next: NextFunction) => {
    console.log(`  -> ${name} (${req.method} ${req.path})`);
    next();
  };
}

app.use(step("A: logger"));
app.use(step("B: pretend auth"));

app.get("/blocked", (_req, res) => {
  console.log("  -> handler for /blocked");
  res.status(403).json({ error: "stopped here" });
});

app.use((req, res, next) => {
  if (req.query.stop === "yes") {
    console.log("  -> C: I will NOT call next()");
    res.status(401).json({ error: "C stopped the chain" });
    return;
  }
  next();
});

app.get("/hello", (_req, res) => {
  console.log("  -> handler for /hello");
  res.json({ message: "hello" });
});

app.use((_req, res) => {
  console.log("  -> the 404 at the end");
  res.status(404).json({ error: "no such route" });
});

const server = app.listen(0, async () => {
  const { port } = server.address() as { port: number };
  const get = async (path: string) => {
    console.log(`GET ${path}`);
    const res = await fetch(`http://localhost:${port}${path}`);
    console.log(`  <- ${res.status} ${JSON.stringify(await res.json())}\n`);
  };
  await get("/hello");
  await get("/hello?stop=yes");
  await get("/blocked");
  await get("/nowhere");
  server.close();
});
