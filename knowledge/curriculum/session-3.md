# Session 3 — Files and Streams

**Pinned idea:** A stream's memory does not depend on the file's size.

**Objective:** read and write files safely with `fs/promises` and `path`, process a file larger than memory as a stream with `pipeline`, and build the storage layer your project uses until session 7.

**Concepts**
- `fs/promises`: `readFile`, `writeFile`, `readdir`, `stat`, `mkdir({ recursive: true })`. The promise version is the default; `readFileSync` belongs only in startup scripts (session 2 explained why). Reading and writing JSON (`JSON.parse`, `JSON.stringify`) is all a file-based storage layer is: the storage your project uses until session 7.
- `path`: `join`, `resolve`, `extname`. Concatenating path strings is both a Windows bug and a security hole.
- Why `readFile` is wrong for a large file: it hands you the whole file in memory, so memory grows with the file. A *stream* hands the data over in chunks, so memory stays flat whatever the size.
- Four kinds of stream: **Readable** (a source), **Writable** (a destination), **Duplex** (both, such as a socket), **Transform** (a duplex that changes data as it passes). A great deal of Node is a stream: files, `process.stdin` and `process.stdout`, compression, and, next session, the HTTP request and response.
- Backpressure, as an idea: if the reader is faster than the writer, data piles up in memory. A writable has a buffer, `write()` returns `false` when it is full, and the source must pause until `drain`. `pipeline` does this for you.
- `pipeline` from `node:stream/promises`, not `.pipe()`: `.pipe()` leaves error handling to you, so when one stream fails the others are not closed; `pipeline` forwards errors, destroys every stream and rejects, so a plain `try`/`catch` around `await pipeline(...)` is enough. `for await (const chunk of readable)` is the other standard way to consume a stream.
- When not to stream: the project's JSON store reads the whole file on purpose, because it is small and `JSON.parse` needs all of it. Streams are for data that is large or has no known end.
- Build things so they can be checked: the store takes its file path as an argument, so a small script can check it against a temporary file today and real tests become easy in session 9.

**Live build:** a directory scanner (read a folder, `stat` each entry, print a sorted table); a hard-coded `/` separator, then `path.join` fixing it; a 120 MB file written by a stream (`Readable.from` an async generator, `pipeline` into `createWriteStream`); its lines counted two ways with `process.memoryUsage().rss` printed (the whole file in memory, then `for await` over `createReadStream`); a Transform that upper-cases each chunk inside a `pipeline`; a pipeline pointed at a missing file (`ENOENT`, every stream closed) against `.pipe()` with no handler (the process crashes); a first `store.js` (`createStore(filePath)` with `readAll()` and `writeAll(items)`; a missing file reads as `[]`; the path comes in as an argument); and a short `src/try-store.js` that checks it by hand against a temporary path: a round trip, a missing file, and broken JSON failing with a readable message.

**Classwork:** write your own `src/try-store.js` for your own `store.js` (it prints the array it wrote, an empty array for a missing file and a readable error for broken JSON, on a temporary path and never on `data/`); then write your own Transform (upper-case, reverse or number the lines) and run it with `pipeline`, pointed at a missing file to print one readable line instead of a crash.

**Homework — `store.js`, a streaming line counter, and a project brief:** finish `store.js` for your own subject over `data/<your-subject>.json`, with `src/try-store.js` showing the three cases on a temporary path (about 25 minutes). Write `src/linecount.js`: it takes a file path and an optional word, reads the file as a stream (`createReadStream` with `node:readline`, or `for await`) and prints how many lines it has and how many contain the word; a nonexistent path prints one readable line and exits with code 1 (about 30 minutes). Post a short project brief in your `#homework` thread, starting the message with `S3`: which CS534 project the API is for, which **two** resources it stores, and the fields of the main one (about 5 minutes).
**Acceptance:** `try-store.js` shows the round trip, the missing-file case and the broken-JSON case, none of them touching the real data file; `store.js` survives a missing file; `linecount.js` streams the file (it never calls `readFile`) and a missing path ends with one readable line and exit code 1; the project brief is posted, with no more than two resources.

**Common mistakes**
- `try`/`catch` around an async call with no `await`: the catch never fires.
- Assuming the current working directory is where the script lives.
- Writing an object to the file without `JSON.stringify`: the file then contains `[object Object]`.
- Checking the store against the real data file: run the check twice and the second run behaves differently. Use a temporary path.
- A `pipeline(...)` that is not awaited: the function returns before the copy is finished, and a failure becomes an unhandled rejection.
- `readFile` on a file of unknown size: fine for the JSON store, wrong for a log. Ask "how big could this get?"
- `.pipe()` with no error handler: it works until the day a file is missing, then the process dies.
- Splitting a chunk on `\n` by hand: a chunk is a piece of bytes, not a line, so the last line of one chunk continues in the next. Use `node:readline`.

**Optional reading:** Reading files with Node.js; Node.js File Paths; How to use streams; Backpressuring in Streams (nodejs.org/learn).
