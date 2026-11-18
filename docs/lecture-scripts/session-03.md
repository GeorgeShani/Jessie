# Session 3 script: Files and Streams

**Tuesday 24 November, 20:00 · up to 90 minutes · the deck: `presentations/sessions/03-files-and-streams`**

**Pinned sentence:** *A stream's memory does not depend on the file's size.*

---

## How to read this script

| You see | It means |
|---|---|
| *Text in italics* | **Say this out loud**, word for word. Everything else is an instruction to you. |
| **SLIDE 5** | Go to that slide (number in the bottom right). |
| **CLICK** | Press the right arrow once. |
| **VS CODE** | Switch to VS Code and do the thing described. |
| **TYPE** | Type this code. Do not paste it. |
| **RUN** | Run this command in the terminal. |
| **YOU SEE** | What should appear. |
| **ASK** | Ask the room, then count to five in your head. |

**Rules for nerves.** Short sentences, one breath each. You may read everything. If you lose your place: *"let me look at my notes"*.

---

## Before the session (15 minutes before)

- [ ] Deck: `cd presentations`, `node scripts/run.mjs dev 3`, press **F** for full screen.
- [ ] VS Code: folder `session-03` with `package.json` containing `{ "type": "module" }`. Large font. A `src` folder will be created later.
- [ ] Free disk space: the big file is about 165 MB.
- [ ] A finished copy: `docs/demo/s03`.
- [ ] Say it once, early: the demo subject from here on is a **book tracker**. Students pick their own subject.

## The map of the 90 minutes

| Minutes | What | Slides | VS Code |
|---|---|---|---|
| 0 to 10 | Review of session 2 | 1 to 3 | student repos |
| 10 to 30 | Concept: files, paths, JSON (8 min); streams (12 min) | 4 to 7, 9, 13 to 17, 20, 21 | none |
| 30 to 36 | A directory scanner | 8 | yes |
| 36 to 42 | A big file, written by a stream | 11 | yes |
| 42 to 45 | Count its lines two ways | 12, 10 | yes. **Pause at 45** |
| 45 to 50 | A Transform | 18 | yes |
| 50 to 56 | A stream that errors | 19 | yes |
| 56 to 65 | `store.js`, checked by hand | 22 to 24 | yes |
| 65 to 85 | **Classwork** (you stay quiet) | 27 | none |
| 85 to 90 | Wrap-up | 28 to 31 | `git tag` |

If you fall behind: say the scanner instead of showing it, and skip the broken-JSON case. **Never cut** the memory comparison or the stream that errors.

---

# 0 to 10 minutes · Review

## SLIDE 1 · Cover

*Welcome back. This is session three: files and streams.*

*The pinned sentence: a stream's memory does not depend on the file's size. Today we prove it with numbers.*

## SLIDE 2 · What we'll do

**CLICK** five times.

**CLICK** *One: files and paths. File system promises, path, and JSON.*

**CLICK** *Two: big files, and why they need streams.*

**CLICK** *Three: the four kinds of stream, and pipeline, which handles errors safely.*

**CLICK** *Four: store dot js. Your project's storage until session seven.*

**CLICK** *Five: homework. A store, a line counter, and a project idea.*

## SLIDE 3 · Session 2, ask why

*Quick review of the last homework. Ten minutes.*

*I expect the fix was Promise dot all, or all settled. Before I accept a fix, I ask why it works. Some of you found it by searching, not by reasoning. That is fine, but I want the reasoning.*

*I also expect one person who made something parallel that had to stay sequential. That is a good discussion: if the order mattered, the speed-up was a bug.*

**ASK** *Can someone explain in one sentence what the event loop was doing during those eight seconds?* Take one or two answers.

**CLICK** *If you cannot say it in one sentence, you copied the fix. Try again, in your own words.*

---

# 10 to 30 minutes · Concept

## SLIDE 4 · "Is readFile fine for any file?"

*A question. Is read file fine for any file?*

**ASK** Wait.

**CLICK** *Nope.*

**CLICK** *It hands you the whole file as one value. Memory grows with the file.*

## SLIDE 5 · fs/promises: the five you need

*Files first. The file system module, the promise version. Five calls.*

*Read file: the whole file as a string. Write file: create or replace a file. Read dir: the names inside a folder. Stat: size, type, dates. Make dir, with recursive true: create a folder and its parents.*

**CLICK** *Always use the promise version. The synchronous version, read file sync, belongs only in startup scripts. Session two explained why: a synchronous call blocks the loop for everyone.*

## SLIDE 6 · Paths are not strings

*Paths. They are not strings.*

**CLICK** *If you glue strings, you hard-code a slash. That works on my machine today, and it is a Windows bug waiting for someone else.*

**CLICK** *Path dot join picks the right separator. Data slash books dot json on macOS. Data backslash books dot json on Windows.*

**CLICK** *And relative to what? Process dot cwd is where you typed the command. Import dot meta dot dirname is where this file lives. Build data paths from the file's own folder.*

## SLIDE 7 · path: join, resolve, extname

*Three path functions. Join, resolve, extname.*

*Join builds a path. Resolve makes it absolute. Extname gives you the extension.*

**CLICK** *Gluing path strings is a Windows bug and a security hole. A user-supplied name like dot dot slash dot dot slash secrets walks out of your folder. Let path build it, and never trust a name you did not make.*

## SLIDE 9 · A file store is JSON in, JSON out

*A file store is just JSON in, JSON out.*

*To load: JSON dot parse of await read file.*

**CLICK** *To save: write file with JSON dot stringify.*

**CLICK** *Forget JSON dot stringify, and the file says object Object. Everyone does it once.*

## SLIDE 13 · Four kinds, one vocabulary

*Now streams. A stream hands you data in chunks, so memory stays flat. Four kinds. The names are the vocabulary.*

**CLICK** *Readable: a source. Create read stream, or standard input.*

**CLICK** *Writable: a destination. Create write stream, or standard output.*

**CLICK** *Duplex: both at once. A network socket.*

**CLICK** *Transform: changes data on the way through. Compression, or upper-casing.*

## SLIDE 14 · A great deal of Node is a stream

*A great deal of Node is a stream. Files. Standard in and standard out. Compression, and sockets. And next session, the HTTP request and the response.*

**CLICK** *There are two standard ways to consume a readable: await pipeline, and for await over the readable. Both respect backpressure.*

## SLIDE 15 · A slow writer says wait

*Backpressure. As an idea only.*

**CLICK** *If the reader is fast and the writer is slow, data piles up in the buffer.*

**CLICK** *The writer has a buffer, sixteen kibibytes. When it is full, write returns false, and the reader must pause.*

**CLICK** *When the buffer drains, the writer emits drain, and the reader resumes. Pipeline does all of this for you.*

## SLIDE 16 · The idea, not the code

*Say it plainly. Writable has a buffer. Write returns false when full. The source pauses until drain.*

**CLICK** *I do not implement it. Pipeline does it for you. If you pipe by hand, you own it.*

## SLIDE 17 · .pipe() or pipeline?

*Same missing file, two pipes.*

**CLICK** *With dot pipe, the missing file kills the process. Unhandled error event. The streams are not closed.*

**CLICK** *With pipeline, I catch the same error with a normal try and catch, and every stream is closed.*

**CLICK** *Always use pipeline, and always await it.*

## SLIDE 20 · "Should the JSON store stream?"

*A question. Should the JSON store stream?*

**CLICK** *Nope.*

**CLICK** *The file is small, and JSON dot parse needs all of it. Streams are for data that is large or never ends.*

## SLIDE 21 · Saying no is half of teaching it

*Stream it: large data, or data with no known end. Logs, exports, uploads.*

*Read it whole: the project's JSON store. Small, and JSON dot parse needs all of it.*

**CLICK** *One question to ask before you choose: how big could this get?*

---

# 30 to 36 minutes · A directory scanner

## SLIDE 8 · A directory scanner

**VS CODE** Create `scan.js`.

**TYPE**

```js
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
```

*Read the folder. Stat each entry, all at the same time, with Promise dot all, from session two. Sort. Print a table.*

**RUN**

```
node scan.js
node scan.js ..
```

**YOU SEE** a table of names, types, and sizes.

**CLICK** *Twenty lines, fully async.*

*Now the scripted failure.*

**DO:** Replace `path.join(dir, name)` with `dir + "/" + name`. Run again.

*It works today, on my machine. On Windows with a different path style it breaks. Put path dot join back.*

**DO:** Restore `path.join(dir, name)`.

*If time is short, say this step instead of showing it.*

---

# 36 to 42 minutes · A big file, written by a stream

## SLIDE 11 · A big file, written by a stream

**VS CODE** Create `make-big.js`.

**TYPE**

```js
import { createWriteStream } from "node:fs";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";

async function* lines() {
  for (let i = 1; i <= 3_000_000; i++) {
    yield `line ${i}: the quick brown fox jumps over the lazy dog\n`;
  }
}

await pipeline(Readable.from(lines()), createWriteStream("big.txt"));
console.log("written");
```

*A generator yields three million lines, one at a time. Readable dot from turns it into a stream. Pipeline writes it to a file.*

**RUN**

```
node make-big.js
```

**YOU SEE** `written`, after a couple of seconds. A file of about 165 megabytes.

**CLICK** *The script never holds the file. It makes one line at a time.*

**VS CODE** Add `big.txt` to `.gitignore` now.

*Do this before anyone commits it. It is huge.*

---

# 42 to 45 minutes · Count its lines two ways

## SLIDE 12 · Count its lines two ways

**VS CODE** Create `count.js`.

**TYPE**

```js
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
```

*Two modes. Whole: read the whole file, split it. Stream: read in chunks, count newline bytes. Both print the memory used.*

**RUN** (two separate commands, two separate processes)

```
node count.js whole
node count.js stream
```

**YOU SEE** about `520 MB` for whole, about `60 MB` for stream. Your numbers will differ.

**CLICK** *Two separate processes, so the numbers are clean.*

*Say the sentence: a stream's memory does not depend on the file's size.*

## SLIDE 10 · Same file, two ways

**CLICK** *The file is one hundred sixty-five megabytes.*

**CLICK** *Read file uses about five hundred twenty. It holds the file, and more.*

**CLICK** *A stream stays at about sixty.*

*The shape is the point. The gap grows as the file grows.*

**PAUSE at 45 minutes.** *Let us take two minutes. Questions in the text channel.*

---

# 45 to 50 minutes · A Transform

## SLIDE 18 · A Transform

**VS CODE** Create `upper.js`.

**TYPE**

```js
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
```

*A transform that upper-cases each chunk. I pipe the big file through it into a new file.*

**RUN**

```
node upper.js
```

**YOU SEE** `done`.

**DO:** Open the first lines of `big-upper.txt`.

*All upper case.*

**CLICK** *To string is fine for this plain English file. A real transform over text has to care about characters split across chunks. I leave it there.*

---

# 50 to 56 minutes · A stream that errors

## SLIDE 19 · A stream that errors

**RUN**

```
node upper.js nope.txt
```

**YOU SEE** `pipeline failed: ENOENT`

*Read it: pipeline failed, ENOENT. No such file. I caught it with a normal try and catch, and every stream in the chain was closed.*

**CLICK** *Now the other way, with dot pipe and no handler.*

**VS CODE** Create `pipe-crash.js`.

**TYPE**

```js
import { createReadStream, createWriteStream } from "node:fs";

createReadStream("nope.txt").pipe(createWriteStream("out.txt"));
```

**RUN**

```
node pipe-crash.js
```

**YOU SEE** the process dies with `Unhandled 'error' event`.

**CLICK** *That is the whole argument for pipeline. Same error. One survives, one crashes.*

**DO:** Delete `out.txt`.

---

# 56 to 65 minutes · store.js, checked by hand

## SLIDE 22 · Build it so it can be checked

*Now, your project's storage. Build it so it can be checked.*

**CLICK** *The path is an argument. Not hard-coded.*

**CLICK** *Three cases, checked on a temporary file: a round trip, a missing file, and broken JSON.*

**CLICK** *Never your real data.*

## SLIDE 23 · store.js

**VS CODE** Create a folder `src`. Create `src/store.js`.

**TYPE**

```js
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
```

*Point at three things. One: the path comes in as an argument. Two: a missing file means an empty list. Three: broken JSON becomes a readable message, not a bare syntax error.*

**CLICK** *It is whole-file on purpose. It is your project's storage until session seven.*

*Both files live in the src folder, so session five can convert the whole folder at once.*

## SLIDE 24 · Check it by hand

**VS CODE** Create `src/try-store.js`.

**TYPE**

```js
import { mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { createStore } from "./store.js";

const dir = await mkdtemp(path.join(tmpdir(), "try-store-"));

// 1. A round trip.
const store = createStore(path.join(dir, "books.json"));
await store.writeAll([{ id: 1, title: "Dune" }]);
console.log("round trip:", await store.readAll());

// 2. A file that does not exist yet.
console.log("missing file:", await createStore(path.join(dir, "nope.json")).readAll());

// 3. A file with broken JSON.
await writeFile(path.join(dir, "broken.json"), "{ not json");
try {
  await createStore(path.join(dir, "broken.json")).readAll();
} catch (err) {
  console.log("broken JSON:", err.message);
}
```

**RUN**

```
node src/try-store.js
```

**YOU SEE** three lines: the array, an empty array, and a readable error.

**CLICK** *Everything lives in a temporary folder, so running it twice gives the same answer.*

*This is the manual version of what session nine automates.*

## SLIDE 25 · linecount.js (for your reference)

*This is the homework utility. Do not show it before they try. This slide is for you, to have the answer.*

*It reads a file as a stream with read line, counts lines, and counts lines that contain a word. A missing path prints cannot read, ENOENT, and exits with code one.*

*A chunk can end in the middle of a line, which is why we use read line, and never split on a newline by hand.*

---

# 65 to 85 minutes · Classwork

## SLIDE 27 · Classwork

*Twenty minutes. Two exercises.*

*One: your own store, checked by hand. Make your own try store dot js for your own store dot js. Done when it prints the array it wrote, an empty array for a missing file, and a readable error for broken JSON, on a temporary path, not in the data folder.*

*Two: a transform of your own. Upper-case, reverse, or number the input. Run it with pipeline from the big file. Then point it at a missing file, and print one readable line, not a stack trace.*

**CLICK** *If you finish early, check what store dot js does when the folder it writes into does not exist. Then help a neighbour in the collaboration room.*

**DO:** Go quiet in the voice channel. Watch the text channel.

---

# 85 to 90 minutes · Wrap-up

## SLIDE 28 · Three parts

*Your homework. About an hour. Three parts.*

*Twenty-five minutes: store dot js for your subject, over data slash your subject dot json, and src slash try store dot js with the three cases on a temporary path.*

*Thirty minutes: src slash linecount dot js. A file and an optional word. Read it as a stream. Print the total lines, and how many contain the word. A missing path prints one readable line and exits with code one. Use a library for the line splitting.*

*Five minutes: a project brief in your homework thread, starting with S3. Say which CS534 project this API is for, which two resources it will store, those are nouns, and the fields of the main one.*

**CLICK** *Post the brief before Thursday. Session four builds on it.*

## SLIDE 29 · Homework (the checklist)

**CLICK** four times, one item each.

*Store and try store, three cases on a temp path. Line count, read as a stream, never read file. A missing path: one readable line, exit code one. Post a brief as S3, two resources, and the main one's fields.*

**CLICK** *This is what done looks like.*

## SLIDE 30 · Six myths, busted (skip if short)

**CLICK** six times.

*Try and catch catches my async call: only with await. Current directory is where my script lives: no, it is where you ran the command. I can write an object to a file: you get object Object. Dot pipe is fine: use pipeline. I will split chunks on a newline: use read line. Pipeline needs no await: it returns early.*

## SLIDE 31 · Checkpoint

*You made it. Session three is done.*

*Push your store and line count, and post your brief in the homework channel as S3.*

*Next: HTTP from scratch. The session where your server finally talks to the browser. Thank you.*

---

# After the session

**RUN**

```
git tag session-03
git push --tags
```

- [ ] Post the recording and the homework spec.
- [ ] Remind people to post the brief before Thursday.

## If it goes wrong

| Problem | What to do |
|---|---|
| `big.txt` is not found | You ran from a different folder. `cd` into `session-03`. |
| Numbers differ | *"Your numbers will differ. The shape will not."* |
| Disk space error | Make the file smaller: change `3_000_000` to `1_000_000`. |
| You blank | *"Let me read the next point from my notes."* |
