import { readFile } from "node:fs/promises";

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Pretend each file needs 1.6 seconds of waiting: an upload, an API call, a slow disk.
async function processFile(name) {
  const text = await readFile(`data/${name}`, "utf-8");
  await sleep(1600);
  return `${name}: ${text.trim().split(/\s+/).length} words`;
}

const files = ["a.txt", "b.txt", "c.txt", "missing.txt", "e.txt"]; // missing.txt does not exist

console.time("total");
for (const name of files) {
  console.log(await processFile(name));
}
console.timeEnd("total");
