import { createReadStream, createWriteStream } from "node:fs";

// No error handler anywhere: the missing file kills the process.
createReadStream("nope.txt").pipe(createWriteStream("out.txt"));
