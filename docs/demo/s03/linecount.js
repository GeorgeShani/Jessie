import { createReadStream } from "node:fs";
import readline from "node:readline";

const [file, word] = process.argv.slice(2);

if (!file) {
  console.error("usage: node linecount.js <file> [word]");
  process.exit(1);
}

try {
  const lines = readline.createInterface({ input: createReadStream(file), crlfDelay: Infinity });
  let total = 0;
  let matching = 0;
  for await (const line of lines) {
    total++;
    if (word && line.includes(word)) matching++;
  }
  console.log(word ? `${total} lines, ${matching} contain "${word}"` : `${total} lines`);
} catch (err) {
  console.error(`cannot read ${file}: ${err.code ?? err.message}`);
  process.exit(1);
}
