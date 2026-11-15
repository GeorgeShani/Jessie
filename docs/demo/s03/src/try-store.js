import { mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { createStore } from "./store.js";

const dir = await mkdtemp(path.join(tmpdir(), "try-store-"));

// 1. A round trip.
const store = createStore(path.join(dir, "books.json"));
await store.writeAll([{ id: 1, title: "Dune" }]);
console.log("round trip:", await store.readAll());

// 2. A file that does not exist yet.
console.log("missing file:", await createStore(path.join(dir, "nope.json")).readAll());

// 3. A file with broken JSON.
await writeFile(path.join(dir, "broken.json"), "{ not json");
try {
  await createStore(path.join(dir, "broken.json")).readAll();
} catch (err) {
  console.log("broken JSON:", err.message);
}
