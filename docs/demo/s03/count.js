import { createReadStream } from "node:fs";
import { readFile } from "node:fs/promises";

const mb = () => `${Math.round(process.memoryUsage().rss / 1024 / 1024)} MB in memory`;
const mode = process.argv[2];

if (mode === "whole") {
  const text = await readFile("big.txt", "utf-8");
  console.log(`${text.split("\n").length - 1} lines, ${mb()}`);
} else if (mode === "stream") {
  let lines = 0;
  for await (const chunk of createReadStream("big.txt")) {
    for (const byte of chunk) {
      if (byte === 10) lines++;
    }
  }
  console.log(`${lines} lines, ${mb()}`);
} else {
  console.error("usage: node count.js whole|stream");
  process.exit(1);
}
