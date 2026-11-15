import { readdir, stat } from "node:fs/promises";
import path from "node:path";

const dir = process.argv[2] ?? ".";
const names = await readdir(dir);

const rows = await Promise.all(
  names.map(async (name) => {
    const info = await stat(path.join(dir, name));
    return { name, type: info.isDirectory() ? "folder" : "file", bytes: info.size };
  }),
);

rows.sort((a, b) => a.name.localeCompare(b.name));
console.table(rows);
