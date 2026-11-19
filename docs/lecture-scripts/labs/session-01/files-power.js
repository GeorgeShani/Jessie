import { readFile, stat, unlink, writeFile } from "node:fs/promises";

await writeFile("hello.txt", "Hello from Node!\n");
console.log("1. written");

const text = await readFile("hello.txt", "utf-8");
console.log("2. read back:", JSON.stringify(text));

const info = await stat("hello.txt");
console.log("3. size in bytes:", info.size, "| is a file:", info.isFile());

await unlink("hello.txt");
console.log("4. deleted");
