import cors from "cors";
import express from "express";

const app = express();
app.use(cors({ origin: "https://app.example.com" }));
app.get("/books", (_req, res) => res.json([]));

const server = app.listen(0, async () => {
  const { port } = server.address() as { port: number };
  const show = async (label: string, init: RequestInit) => {
    const res = await fetch(`http://localhost:${port}/books`, init);
    console.log(`${label}: ${res.status}`);
    console.log("   access-control-allow-origin :", res.headers.get("access-control-allow-origin"));
    console.log("   access-control-allow-methods:", res.headers.get("access-control-allow-methods"));
  };
  await show("allowed origin ", { headers: { Origin: "https://app.example.com" } });
  await show("other origin   ", { headers: { Origin: "https://evil.example.net" } });
  await show("preflight      ", {
    method: "OPTIONS",
    headers: {
      Origin: "https://app.example.com",
      "Access-Control-Request-Method": "DELETE",
    },
  });
  server.close();
});
