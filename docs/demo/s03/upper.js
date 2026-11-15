import { createReadStream, createWriteStream } from "node:fs";
import { Transform } from "node:stream";
import { pipeline } from "node:stream/promises";

const upper = new Transform({
  transform(chunk, _encoding, callback) {
    callback(null, chunk.toString().toUpperCase());
  },
});

const source = process.argv[2] ?? "big.txt";

try {
  await pipeline(createReadStream(source), upper, createWriteStream("big-upper.txt"));
  console.log("done");
} catch (err) {
  console.log(`pipeline failed: ${err.code}`);
}
