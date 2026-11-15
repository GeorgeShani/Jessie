import { mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { createStore } from "./store";

const dir = await mkdtemp(path.join(tmpdir(), "try-store-"));

const store = createStore(path.join(dir, "books.json"));
const created = await store.create({ title: "Dune", author: "Frank Herbert", slug: "dune" });
console.log("round trip:", created, await store.list());

console.log("missing file:", await createStore(path.join(dir, "nope.json")).list());

await writeFile(path.join(dir, "broken.json"), "{ not json");
try {
  await createStore(path.join(dir, "broken.json")).list();
} catch (err) {
  console.log("broken JSON:", err instanceof Error ? err.message : err);
}
