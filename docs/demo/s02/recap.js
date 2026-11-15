import { readFile } from "node:fs";
import { readFile as readFileAsync } from "node:fs/promises";

// The same job, three ways.
readFile("package.json", "utf-8", (err, text) => {
  if (err) throw err;
  console.log("callback:", text.length, "characters");
});

readFileAsync("package.json", "utf-8").then((text) => console.log("promise: ", text.length, "characters"));

const text = await readFileAsync("package.json", "utf-8");
console.log("await:   ", text.length, "characters");
