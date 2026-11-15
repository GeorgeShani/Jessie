import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

export function createStore(filePath) {
  return {
    async readAll() {
      try {
        return JSON.parse(await readFile(filePath, "utf-8"));
      } catch (err) {
        if (err.code === "ENOENT") return [];
        if (err instanceof SyntaxError) throw new Error(`${filePath} does not contain valid JSON`);
        throw err;
      }
    },
    async writeAll(items) {
      await mkdir(path.dirname(filePath), { recursive: true });
      await writeFile(filePath, JSON.stringify(items, null, 2));
    },
  };
}
