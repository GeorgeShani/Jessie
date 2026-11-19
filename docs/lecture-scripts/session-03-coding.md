# Session 3 coding session: Files and Streams

**Part 2 of session 3. You do this after the presentation ([session-03-presentation.md](session-03-presentation.md)).**

**Pinned sentence:** *A stream's memory does not depend on the file's size.*

---

## What this part is

The presentation already explained the code on the slides (the directory scanner, the big file, the two ways of counting, the Transform, `store.js`). **You do not retype that.** This part is different: small **live demonstrations** that show how files, paths, and streams behave. Most print numbers or events, so the idea becomes visible.

**The rule of this part: never type in silence.** Code is typed in small **chunks**. Before each chunk, say what you are about to write and why. While you type, name every piece out loud. The italic text under each chunk is what to say **while your fingers are typing**.

| You see | It means |
|---|---|
| **GOAL** | The one thing this demo proves. Say it before you type. |
| **TYPE chunk N** | Code to type, one small piece at a time. Type it, do not paste it. |
| **SAY WHILE TYPING** | Italic words for that chunk. Say them as the code appears. |
| **RUN** | The command to run. |
| **YOU SEE** | What should appear. Numbers marked "about" will differ. |
| **EXPLAIN THE RESULT** | What to say after the output appears. |
| **ASK THE ROOM** | A question that makes students predict before you run. |
| **IF A STUDENT ASKS** | A ready answer. |

**Time.** Each demo takes 5 to 8 minutes. Do the **core** ones. The others are optional.

## Before the coding session

- [ ] VS Code open on a new empty folder called `session-03-demos`, with `package.json` containing `{ "type": "module" }`. Terminal open. Font size large.
- [ ] About 100 MB of free disk space.
- [ ] The finished copies are in `docs/lecture-scripts/labs/session-03` if you get lost.

## The demos

| # | Demo | Proves | Core |
|---|---|---|---|
| 1 | The file playground | The everyday file operations, and the error code of a missing file | yes |
| 2 | The path lab | What `path` gives you, and how a path attack is blocked | yes |
| 3 | Compress with a stream | A Transform in the middle of a pipeline, and a 95% size drop | yes |
| 4 | Backpressure, made visible | `write()` returns `false`, and `drain` says "continue" | yes |
| 5 | A progress bar for a copy | A pass-through Transform can watch data go by | optional |
| 6 | The terminal is a stream | `stdin`, `stdout`, and pipes between programs | optional |
| 7 | JSON gotchas | What `JSON.stringify` and `JSON.parse` do to your data | yes |
| 8 | A log counter | Count 100,000 JSON lines with flat memory | optional |

---

## Demo 1 · The file playground

**GOAL:** *Do every everyday file operation in one script, so students see the whole vocabulary working.*

**VS CODE** Create `fs-playground.js`.

**THE FINISHED FILE `fs-playground.js`.** This is where we are going. Keep it open in your notes. Do not read it aloud: the chunks below build it in order.

```js
import { appendFile, copyFile, mkdir, readdir, readFile, rename, rm, stat, writeFile } from "node:fs/promises";

await mkdir("playground/notes/2026", { recursive: true });
console.log("1. made a folder three levels deep");

await writeFile("playground/notes/todo.txt", "buy milk\n");
await appendFile("playground/notes/todo.txt", "learn streams\n");
console.log("2. todo.txt now contains:", JSON.stringify(await readFile("playground/notes/todo.txt", "utf-8")));

await copyFile("playground/notes/todo.txt", "playground/notes/2026/backup.txt");
await rename("playground/notes/todo.txt", "playground/notes/done.txt");
console.log("3. copied one file, renamed another");

const entries = await readdir("playground/notes", { withFileTypes: true });
for (const entry of entries) {
  console.log("   ", entry.isDirectory() ? "[folder]" : "[file]  ", entry.name);
}

const info = await stat("playground/notes/done.txt");
console.log("4. done.txt:", info.size, "bytes, changed at", info.mtime.toISOString());

await rm("playground", { recursive: true });
console.log("5. removed everything again");

try {
  await readFile("playground/notes/done.txt", "utf-8");
} catch (err) {
  console.log("6. reading a missing file gives code:", err.code);
}
```

**TYPE chunk 1**

```js
import { appendFile, copyFile, mkdir, readdir, readFile, rename, rm, stat, writeFile } from "node:fs/promises";
```

**SAY WHILE TYPING**

*One long import line, because today I use nine file functions, from the promise version of the fs module. I will name each one when I use it: make dir, write file, append file, copy file, rename, read dir, stat, rm, and read file.*

**TYPE chunk 2**

```js
await mkdir("playground/notes/2026", { recursive: true });
console.log("1. made a folder three levels deep");
```

**SAY WHILE TYPING**

*Story one: folders. Make dir creates a folder. I ask for three levels at once: playground, notes, and 2026. The option recursive true means: create all the missing parents too, and do not complain if it exists. Without it, this would fail, because playground does not exist yet.*

**TYPE chunk 3**

```js
await writeFile("playground/notes/todo.txt", "buy milk\n");
await appendFile("playground/notes/todo.txt", "learn streams\n");
console.log("2. todo.txt now contains:", JSON.stringify(await readFile("playground/notes/todo.txt", "utf-8")));
```

**SAY WHILE TYPING**

*Story two: writing. Write file creates todo dot txt with one line. Then append file adds a second line at the end, without erasing the first. Write replaces, append adds. Then I read it back, and I wrap it in JSON dot stringify so the new line characters are visible.*

**TYPE chunk 4**

```js
await copyFile("playground/notes/todo.txt", "playground/notes/2026/backup.txt");
await rename("playground/notes/todo.txt", "playground/notes/done.txt");
console.log("3. copied one file, renamed another");
```

**SAY WHILE TYPING**

*Story three: copy and rename. Copy file takes a source and a destination, and makes a copy in the 2026 folder. Rename changes the name, or the place, of a file. After this line, todo dot txt no longer exists: it is called done dot txt.*

**TYPE chunk 5**

```js
const entries = await readdir("playground/notes", { withFileTypes: true });
for (const entry of entries) {
  console.log("   ", entry.isDirectory() ? "[folder]" : "[file]  ", entry.name);
}
```

**SAY WHILE TYPING**

*Listing a folder. Read dir gives the names inside. With the option with file types true, I do not get plain names, but entries that know what they are. Then a for of loop, and for each entry I print a label, folder or file, chosen with a question mark and colon, and the name.*

**TYPE chunk 6**

```js
const info = await stat("playground/notes/done.txt");
console.log("4. done.txt:", info.size, "bytes, changed at", info.mtime.toISOString());
```

**SAY WHILE TYPING**

*Stat gives facts about a file: the size in bytes, and the dates. Mtime is the last modification time, a Date. I print it with to ISO string, a standard format.*

**TYPE chunk 7**

```js
await rm("playground", { recursive: true });
console.log("5. removed everything again");
```

**SAY WHILE TYPING**

*Cleanup. Rm removes a file or a folder, and recursive true means the whole folder with everything in it. Be careful with this one. There is no recycle bin.*

**TYPE chunk 8**

```js
try {
  await readFile("playground/notes/done.txt", "utf-8");
} catch (err) {
  console.log("6. reading a missing file gives code:", err.code);
}
```

**SAY WHILE TYPING**

*Finally, a failure on purpose. I try to read the file we just deleted. It will throw, and I catch it, and print the error's code property. Remember this: the code is more useful than the message.*

**RUN**

```
node fs-playground.js
```

**YOU SEE**

```
1. made a folder three levels deep
2. todo.txt now contains: "buy milk\nlearn streams\n"
3. copied one file, renamed another
    [folder] 2026
    [file]   done.txt
4. done.txt: 23 bytes, changed at 2026-11-19T14:40:12.646Z
5. removed everything again
6. reading a missing file gives code: ENOENT
```

**EXPLAIN THE RESULT**

*Step two shows both lines, with the newline characters. Twenty-three bytes in step four: "buy milk" and a newline is nine, "learn streams" and a newline is fourteen. The listing shows the folder 2026 and the file done dot txt: todo dot txt is gone, renamed.*

*And step six: E N O E N T. No such entry. This is the code you check for when a file might not exist, and we used it in store dot js.*

**IF A STUDENT ASKS** *"Can I undo rm?"*

*No. Files deleted from code do not go to the recycle bin. That is why you never build a delete from user input without checking the path, which is the next demo.*

---

## Demo 2 · The path lab

**GOAL:** *Show everything the `path` module gives you, and block a path-traversal attack with ten lines.*

**VS CODE** Create `path-lab.js`.

**THE FINISHED FILE `path-lab.js`.** This is where we are going. Keep it open in your notes. Do not read it aloud: the chunks below build it in order.

```js
import path from "node:path";

const file = "/home/nino/projects/books/data/books.json";

console.log("basename:", path.basename(file));
console.log("dirname: ", path.dirname(file));
console.log("extname: ", path.extname(file));
console.log("parse:   ", path.parse(file));
console.log("join:    ", path.join("data", "..", "data", "books.json"));
console.log("relative:", path.relative("/home/nino/projects", file));

const uploads = path.resolve("uploads");

function safeJoin(name) {
  const full = path.resolve(uploads, name);
  if (!full.startsWith(uploads + path.sep)) throw new Error(`blocked: ${name} escapes the uploads folder`);
  return full;
}

console.log("\nsafe name:  ", safeJoin("photo.png"));
for (const bad of ["../../secret.txt", "/etc/passwd"]) {
  try {
    safeJoin(bad);
  } catch (err) {
    console.log("attack:     ", err.message);
  }
}
```

**TYPE chunk 1**

```js
import path from "node:path";

const file = "/home/nino/projects/books/data/books.json";
```

**SAY WHILE TYPING**

*The path module understands file paths and handles the differences between Windows and other systems. I use a pretend file path, as a string, to take apart.*

**TYPE chunk 2**

```js
console.log("basename:", path.basename(file));
console.log("dirname: ", path.dirname(file));
console.log("extname: ", path.extname(file));
console.log("parse:   ", path.parse(file));
```

**SAY WHILE TYPING**

*The vocabulary. Basename is the last part: the file name. Dirname is everything before it: the folder. Extname is the extension, with the dot. And parse gives all the pieces at once, in an object: root, dir, base, extension, and name without the extension.*

**TYPE chunk 3**

```js
console.log("join:    ", path.join("data", "..", "data", "books.json"));
console.log("relative:", path.relative("/home/nino/projects", file));
```

**SAY WHILE TYPING**

*Join glues pieces with the right separator, and it also cleans up. Data, then dot dot, which means go up one level, then data again. The dot dot cancels the first data. So the result is just data slash books dot json. Relative answers: starting from this folder, how do I get to that file?*

**TYPE chunk 4**

```js
const uploads = path.resolve("uploads");

function safeJoin(name) {
  const full = path.resolve(uploads, name);
  if (!full.startsWith(uploads + path.sep)) throw new Error(`blocked: ${name} escapes the uploads folder`);
  return full;
}
```

**SAY WHILE TYPING**

*Now the security part. Imagine an upload server, where a user chooses the file name. I make the full path of an uploads folder, with path dot resolve, which gives an absolute path.*

*Then a function, safe join. It builds the full path of the name inside uploads, with resolve, which also follows the dot dots. Then the key check: the full path must start with the uploads folder followed by a separator. If the name escaped the folder, it will not. In that case I throw an error. Otherwise I return the safe path.*

**TYPE chunk 5**

```js
console.log("\nsafe name:  ", safeJoin("photo.png"));
for (const bad of ["../../secret.txt", "/etc/passwd"]) {
  try {
    safeJoin(bad);
  } catch (err) {
    console.log("attack:     ", err.message);
  }
}
```

**SAY WHILE TYPING**

*A normal name first: photo dot png. Then a loop with two attacks. Dot dot slash dot dot slash secret dot txt tries to climb out of the folder. Slash etc slash passwd is an absolute path, which replaces the uploads folder completely. For each, I call safe join inside a try, and print the error message.*

**RUN**

```
node path-lab.js
```

**YOU SEE** (the slashes on Windows are backslashes)

```
basename: books.json
dirname:  /home/nino/projects/books/data
extname:  .json
parse:    { root: '/', dir: '/home/nino/projects/books/data', base: 'books.json', ext: '.json', name: 'books' }
join:     data/books.json
relative: books/data/books.json

safe name:   C:\...\uploads\photo.png
attack:      blocked: ../../secret.txt escapes the uploads folder
attack:      blocked: /etc/passwd escapes the uploads folder
```

**EXPLAIN THE RESULT**

*The first six lines are the vocabulary. The safe name passed. Both attacks were blocked.*

*The rule: never use a name from a user directly in a path. Resolve it, and check where it landed.*

---

## Demo 3 · Compress with a stream

**GOAL:** *Put a Transform in the middle of a pipeline, with a built-in one, and see a 95 percent size drop.*

**VS CODE** Create `make-lines.js`. (This only makes a test file.)

**THE FINISHED FILE `make-lines.js`.** This is where we are going. Keep it open in your notes. Do not read it aloud: the chunks below build it in order.

```js
import { createWriteStream } from "node:fs";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";

async function* lines() {
  for (let i = 1; i <= 500_000; i++) yield `line ${i}: the quick brown fox jumps over the lazy dog\n`;
}

await pipeline(Readable.from(lines()), createWriteStream("lines.txt"));
console.log("lines.txt written");
```

**TYPE chunk 1**

```js
import { createWriteStream } from "node:fs";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
```

**SAY WHILE TYPING**

*First I need a big file to work with, and I will make it with streams too. Three imports: create write stream, to write a file piece by piece; Readable, from the stream module; and pipeline, which connects streams safely.*

**TYPE chunk 2**

```js
async function* lines() {
  for (let i = 1; i <= 500_000; i++) yield `line ${i}: the quick brown fox jumps over the lazy dog\n`;
}
```

**SAY WHILE TYPING**

*A generator: a function with a star, that can yield many values, one at a time. It yields half a million lines, each with a number and the same sentence. Yield hands out one line and waits to be asked for the next, so it never holds all half a million in memory.*

**TYPE chunk 3**

```js
await pipeline(Readable.from(lines()), createWriteStream("lines.txt"));
console.log("lines.txt written");
```

**SAY WHILE TYPING**

*Readable dot from turns the generator into a readable stream. The pipeline connects it to a write stream of the file lines dot txt. The data flows from one to the other.*

**RUN**

```
node make-lines.js
```

**VS CODE** Create `gzip-stream.js`.

**THE FINISHED FILE `gzip-stream.js`.** This is where we are going. Keep it open in your notes. Do not read it aloud: the chunks below build it in order.

```js
import { createReadStream, createWriteStream } from "node:fs";
import { stat } from "node:fs/promises";
import { pipeline } from "node:stream/promises";
import { createGzip } from "node:zlib";

await pipeline(createReadStream("lines.txt"), createGzip(), createWriteStream("lines.txt.gz"));

const before = (await stat("lines.txt")).size;
const after = (await stat("lines.txt.gz")).size;
console.log(`before: ${(before / 1024 / 1024).toFixed(1)} MB`);
console.log(`after:  ${(after / 1024 / 1024).toFixed(1)} MB`);
console.log(`the compressed file is ${Math.round((after / before) * 100)}% of the original`);
```

**TYPE chunk 4**

```js
import { createReadStream, createWriteStream } from "node:fs";
import { stat } from "node:fs/promises";
import { pipeline } from "node:stream/promises";
import { createGzip } from "node:zlib";
```

**SAY WHILE TYPING**

*Now the real demo. Imports: a read stream and a write stream for files, stat to measure sizes, pipeline again, and create gzip from the zlib module. Zlib is Node's compression library, and create gzip gives me a Transform stream: bytes go in, compressed bytes come out.*

**TYPE chunk 5**

```js
await pipeline(createReadStream("lines.txt"), createGzip(), createWriteStream("lines.txt.gz"));
```

**SAY WHILE TYPING**

*One line, the heart of the demo. A pipeline of three streams. The source: a read stream of the text file. The middle: gzip, the transform. The destination: a write stream into a new file with the dot gz extension. Source, transform, destination, exactly the shape from the slides. I did not write the transform. Node had one ready.*

*The file never fits in memory as a whole. It flows through in chunks, gets compressed, and flows out.*

**TYPE chunk 6**

```js
const before = (await stat("lines.txt")).size;
const after = (await stat("lines.txt.gz")).size;
console.log(`before: ${(before / 1024 / 1024).toFixed(1)} MB`);
console.log(`after:  ${(after / 1024 / 1024).toFixed(1)} MB`);
console.log(`the compressed file is ${Math.round((after / before) * 100)}% of the original`);
```

**SAY WHILE TYPING**

*Now measure. Stat of each file, and I take the size. Divide by one thousand twenty-four twice to get megabytes, and to fixed one gives one decimal. The last line computes the percentage: after divided by before, times a hundred, rounded.*

**RUN**

```
node gzip-stream.js
```

**YOU SEE** (about)

```
before: 27.1 MB
after:  1.2 MB
the compressed file is 5% of the original
```

**EXPLAIN THE RESULT**

*Twenty-seven megabytes became one point two. Five percent. Text with repeated patterns compresses very well, and this test file repeats the same sentence.*

*This is how web servers send compressed pages: the response is a stream, and gzip sits in the middle.*

---

## Demo 4 · Backpressure, made visible

**GOAL:** *Make the invisible `write()` signal and `drain` event visible.*

**VS CODE** Create `backpressure.js`.

**THE FINISHED FILE `backpressure.js`.** This is where we are going. Keep it open in your notes. Do not read it aloud: the chunks below build it in order.

```js
import { Writable } from "node:stream";

let chunksWritten = 0;

const slowWriter = new Writable({
  highWaterMark: 32,
  write(chunk, _encoding, callback) {
    chunksWritten++;
    setTimeout(callback, 50);
  },
});

let drains = 0;
slowWriter.on("drain", () => {
  drains++;
  console.log(`  >>> drain event #${drains}: the buffer is empty again, keep writing`);
});

const chunk = "x".repeat(20);
for (let i = 1; i <= 8; i++) {
  const hasRoom = slowWriter.write(chunk);
  console.log(`write ${i}: returned ${hasRoom} ${hasRoom ? "" : "(buffer full: STOP writing)"}`);
  if (!hasRoom) {
    await new Promise((resolve) => slowWriter.once("drain", resolve));
  }
}

slowWriter.end();
console.log(`\ntotal drains: ${drains}`);
```

**TYPE chunk 1**

```js
import { Writable } from "node:stream";

let chunksWritten = 0;
```

**SAY WHILE TYPING**

*I will build my own slow destination, so I import Writable. A Writable stream is the destination end of a pipe. And a counter, which I will keep for the chunks it receives.*

**TYPE chunk 2**

```js
const slowWriter = new Writable({
  highWaterMark: 32,
  write(chunk, _encoding, callback) {
    chunksWritten++;
    setTimeout(callback, 50);
  },
});
```

**SAY WHILE TYPING**

*The slow writer. Two things. The high water mark is the size of its buffer, in bytes. I make it tiny, thirty-two, on purpose; the real default is sixteen kilobytes. And the write method: this is where the real work would happen, for example writing to a disk. Here it only pretends: it counts the chunk, and calls the callback after fifty milliseconds. The callback means: I am done with this chunk, give me the next. So this writer is slow.*

**TYPE chunk 3**

```js
let drains = 0;
slowWriter.on("drain", () => {
  drains++;
  console.log(`  >>> drain event #${drains}: the buffer is empty again, keep writing`);
});
```

**SAY WHILE TYPING**

*I also listen for a special event, drain. A stream emits drain when its buffer has emptied and it is ready for more. I count them and print a message each time.*

**TYPE chunk 4**

```js
const chunk = "x".repeat(20);
for (let i = 1; i <= 8; i++) {
  const hasRoom = slowWriter.write(chunk);
  console.log(`write ${i}: returned ${hasRoom} ${hasRoom ? "" : "(buffer full: STOP writing)"}`);
```

*This chunk leaves a bracket open on purpose. The next chunk closes it. While you type, say: "I will finish this block in a moment."*

**SAY WHILE TYPING**

*Now the writer side. A chunk of twenty characters, from x repeat twenty. A loop of eight writes. Here is the secret everybody forgets: write does not only write. It also returns true or false. True means there is still room, keep going. False means the buffer is full: please stop. I save it as has room and print it.*

**ASK THE ROOM** *The writer's buffer holds thirty-two bytes. I write chunks of twenty bytes. Which write will say stop?* Wait. (The second: forty bytes is more than thirty-two.)

**TYPE chunk 5**

```js
  if (!hasRoom) {
    await new Promise((resolve) => slowWriter.once("drain", resolve));
  }
}

slowWriter.end();
console.log(`\ntotal drains: ${drains}`);
```

**SAY WHILE TYPING**

*And now the obedience. If there is no room, I stop: I await a promise that finishes when the drain event happens, with once, which listens only one time. Only when the buffer is empty do I continue the loop. After the loop, end tells the stream I am finished, and I print how many drains happened.*

**RUN**

```
node backpressure.js
```

**YOU SEE**

```
write 1: returned true
write 2: returned false (buffer full: STOP writing)
  >>> drain event #1: the buffer is empty again, keep writing
write 3: returned true
write 4: returned false (buffer full: STOP writing)
  >>> drain event #2: the buffer is empty again, keep writing
write 5: returned true
write 6: returned false (buffer full: STOP writing)
  >>> drain event #3: the buffer is empty again, keep writing
write 7: returned true
write 8: returned false (buffer full: STOP writing)
  >>> drain event #4: the buffer is empty again, keep writing

total drains: 4
```

**EXPLAIN THE RESULT**

*Write one: twenty bytes, room left, true. Write two: forty bytes in the buffer, more than thirty-two, false. The buffer is full. I stopped, waited for drain, and continued.*

*That is the whole idea of backpressure. A reader that is faster than the writer must pause, and resume when told. And it is exactly what pipeline does for you, automatically, between any two streams. Now you have seen it with your own eyes.*

---

## Demo 5 · A progress bar for a copy (optional)

**GOAL:** *Show that a pass-through Transform can watch data go by without changing it.*

**VS CODE** Create `progress-copy.js`.

**THE FINISHED FILE `progress-copy.js`.** This is where we are going. Keep it open in your notes. Do not read it aloud: the chunks below build it in order.

```js
import { createReadStream, createWriteStream } from "node:fs";
import { stat } from "node:fs/promises";
import { Transform } from "node:stream";
import { pipeline } from "node:stream/promises";

const total = (await stat("lines.txt")).size;
let seen = 0;
let lastPercent = -1;

const counter = new Transform({
  transform(chunk, _encoding, callback) {
    seen += chunk.length;
    const percent = Math.floor((seen / total) * 100);
    if (percent % 10 === 0 && percent !== lastPercent) {
      lastPercent = percent;
      console.log(`copied ${percent}% (${(seen / 1024 / 1024).toFixed(1)} MB)`);
    }
    callback(null, chunk);
  },
});

await pipeline(createReadStream("lines.txt"), counter, createWriteStream("lines-copy.txt"));
console.log("copy finished");
```

**TYPE chunk 1**

```js
import { createReadStream, createWriteStream } from "node:fs";
import { stat } from "node:fs/promises";
import { Transform } from "node:stream";
import { pipeline } from "node:stream/promises";

const total = (await stat("lines.txt")).size;
let seen = 0;
let lastPercent = -1;
```

**SAY WHILE TYPING**

*Imports for a file copy, and the Transform class. To show a percentage, I need the total size first, so stat gives it. Then two counters: how many bytes I have seen so far, and the last percentage I printed, so I print each ten percent only once.*

**TYPE chunk 2**

```js
const counter = new Transform({
  transform(chunk, _encoding, callback) {
    seen += chunk.length;
    const percent = Math.floor((seen / total) * 100);
```

*This chunk leaves a bracket open on purpose. The next chunk closes it. While you type, say: "I will finish this block in a moment."*

**SAY WHILE TYPING**

*A Transform. Its transform method is called for every chunk that flows through. I add the chunk's length to seen, and calculate the percentage, rounded down.*

**TYPE chunk 3**

```js
    if (percent % 10 === 0 && percent !== lastPercent) {
      lastPercent = percent;
      console.log(`copied ${percent}% (${(seen / 1024 / 1024).toFixed(1)} MB)`);
    }
    callback(null, chunk);
  },
});
```

**SAY WHILE TYPING**

*If the percentage is a multiple of ten, and I have not printed it yet, I remember it and print a line. Then the most important line: callback with null, which means no error, and the same chunk, which means: pass this along unchanged. This transform changes nothing. It is a window in the pipe: the data flows through, and I just look.*

**TYPE chunk 4**

```js
await pipeline(createReadStream("lines.txt"), counter, createWriteStream("lines-copy.txt"));
console.log("copy finished");
```

**SAY WHILE TYPING**

*The pipeline: read the file, go through my window, write the copy. As the copy goes, I see the progress.*

**RUN**

```
node progress-copy.js
```

**YOU SEE** lines from `copied 10%` up to `copied 100%`, then `copy finished`.

---

## Demo 6 · The terminal is a stream (optional)

**GOAL:** *Show that `process.stdin` and `process.stdout` are streams, so your program can sit between other programs.*

**VS CODE** Create `shout.js`.

**THE FINISHED FILE `shout.js`.** This is where we are going. Keep it open in your notes. Do not read it aloud: the chunks below build it in order.

```js
import { Transform } from "node:stream";
import { pipeline } from "node:stream/promises";

const shout = new Transform({
  transform(chunk, _encoding, callback) {
    callback(null, chunk.toString().toUpperCase());
  },
});

await pipeline(process.stdin, shout, process.stdout);
```

**TYPE chunk 1**

```js
import { Transform } from "node:stream";
import { pipeline } from "node:stream/promises";

const shout = new Transform({
  transform(chunk, _encoding, callback) {
    callback(null, chunk.toString().toUpperCase());
  },
});
```

**SAY WHILE TYPING**

*The upper case transform from the presentation. For every chunk, I turn the bytes into text with to string, make it capital letters with to upper case, and pass it along with the callback.*

**TYPE chunk 2**

```js
await pipeline(process.stdin, shout, process.stdout);
```

**SAY WHILE TYPING**

*And here is the surprise. The source is process dot stdin, the standard input, and the destination is process dot stdout, the standard output. Both are streams. The terminal is a stream.*

**RUN**

```
echo "hello from the terminal" | node shout.js
```

**YOU SEE** `HELLO FROM THE TERMINAL`

**EXPLAIN THE RESULT**

*The vertical bar in the terminal is a pipe: it connects the output of the first program to the input of the next. Echo prints a sentence, the pipe hands it to my program, my program shouts it, and the terminal shows the result.*

*My program is now a small tool, like the ones that come with the operating system. It reads a stream, changes it, and writes a stream. Many tools can be chained this way. This idea is why streams are central to Node.*

---

## Demo 7 · JSON gotchas

**GOAL:** *Show what JSON does to your data, so nobody is surprised by `store.js`.*

**VS CODE** Create `json-gotchas.js`.

**THE FINISHED FILE `json-gotchas.js`.** This is where we are going. Keep it open in your notes. Do not read it aloud: the chunks below build it in order.

```js
const book = {
  title: "Dune",
  published: new Date("1965-08-01"),
  rating: undefined,
  buy() {
    return "sold";
  },
};

console.log("stringify:", JSON.stringify(book));
console.log("back again:", JSON.parse(JSON.stringify(book)));

const a = { name: "loop" };
a.self = a;
try {
  JSON.stringify(a);
} catch (err) {
  console.log("circular:", err.message.split("\n")[0]);
}

for (const bad of ["{ title: 'Dune' }", '{"title": "Dune",}', ""]) {
  try {
    JSON.parse(bad);
  } catch (err) {
    console.log(`parse ${JSON.stringify(bad)} ->`, err.name);
  }
}
```

**TYPE chunk 1**

```js
const book = {
  title: "Dune",
  published: new Date("1965-08-01"),
  rating: undefined,
  buy() {
    return "sold";
  },
};
```

**SAY WHILE TYPING**

*A book object with four properties, each a different kind of value. A title, which is text. A published date, a real Date object. A rating that is undefined, meaning: no value. And a method called buy, which is a function. Remember these four. Which of them do you think survive being saved as JSON?*

**ASK THE ROOM** *After a round trip through JSON, which of the four survive?* Wait.

**TYPE chunk 2**

```js
console.log("stringify:", JSON.stringify(book));
console.log("back again:", JSON.parse(JSON.stringify(book)));
```

**SAY WHILE TYPING**

*Stringify turns an object into JSON text, the thing you would write to a file. Parse turns the text back into an object. So the second line is a full round trip: save and load.*

**TYPE chunk 3**

```js
const a = { name: "loop" };
a.self = a;
try {
  JSON.stringify(a);
} catch (err) {
  console.log("circular:", err.message.split("\n")[0]);
}
```

**SAY WHILE TYPING**

*A second gotcha. An object that contains itself: a has a property self, which is a. That is a circular structure. Stringify would have to write forever, so it throws. I catch the error and print only its first line, with split and index zero.*

**TYPE chunk 4**

```js
for (const bad of ["{ title: 'Dune' }", '{"title": "Dune",}', ""]) {
  try {
    JSON.parse(bad);
  } catch (err) {
    console.log(`parse ${JSON.stringify(bad)} ->`, err.name);
  }
}
```

**SAY WHILE TYPING**

*The third gotcha: broken JSON. Three examples. A key without double quotes, and with single quotes. A trailing comma at the end. And an empty text. For each, I try to parse, and print the type of the error.*

**RUN**

```
node json-gotchas.js
```

**YOU SEE**

```
stringify: {"title":"Dune","published":"1965-08-01T00:00:00.000Z"}
back again: { title: 'Dune', published: '1965-08-01T00:00:00.000Z' }
circular: Converting circular structure to JSON
parse "{ title: 'Dune' }" -> SyntaxError
parse "{\"title\": \"Dune\",}" -> SyntaxError
parse "" -> SyntaxError
```

**EXPLAIN THE RESULT**

*After stringify, only two properties remain. The title survived. The date survived, but as a text: JSON has no date type, so the date became a string in a standard format. The undefined rating disappeared. And the function disappeared: JSON holds data, not behaviour.*

*After parse, the date is not a Date any more. It is a string. If I need a Date again, I convert it myself. That is a classic surprise when you save objects to a file and read them back.*

*Circular structures throw. And broken JSON gives a syntax error in all three cases. JSON is strict. Keys need double quotes, and no trailing commas.*

*This is why store dot js has a special message for syntax errors: a file edited by hand is often broken in exactly these ways.*

---

## Demo 8 · A log counter (optional)

**GOAL:** *Process 100,000 JSON lines as a stream, with flat memory, using `readline`.*

**VS CODE** Create `ndjson-count.js`.

**THE FINISHED FILE `ndjson-count.js`.** This is where we are going. Keep it open in your notes. Do not read it aloud: the chunks below build it in order.

```js
import { createReadStream, createWriteStream } from "node:fs";
import { once } from "node:events";
import readline from "node:readline";

const out = createWriteStream("logs.ndjson");
const levels = ["info", "info", "info", "warn", "error"];
for (let i = 0; i < 100_000; i++) {
  out.write(JSON.stringify({ id: i, level: levels[i % levels.length] }) + "\n");
}
out.end();
await once(out, "finish");

const counts = {};
const lines = readline.createInterface({ input: createReadStream("logs.ndjson"), crlfDelay: Infinity });
for await (const line of lines) {
  const { level } = JSON.parse(line);
  counts[level] = (counts[level] ?? 0) + 1;
}
console.log(counts);
console.log("memory used (MB):", Math.round(process.memoryUsage().rss / 1024 / 1024));
```

**TYPE chunk 1**

```js
import { createReadStream, createWriteStream } from "node:fs";
import { once } from "node:events";
import readline from "node:readline";

const out = createWriteStream("logs.ndjson");
const levels = ["info", "info", "info", "warn", "error"];
```

**SAY WHILE TYPING**

*First a test file of logs. I import a read stream and a write stream, once from events, and readline. Then I open the output file, and a list of five log levels: info three times, warn, and error. So I expect sixty percent info, and twenty percent each of the others.*

**TYPE chunk 2**

```js
for (let i = 0; i < 100_000; i++) {
  out.write(JSON.stringify({ id: i, level: levels[i % levels.length] }) + "\n");
}
out.end();
await once(out, "finish");
```

**SAY WHILE TYPING**

*A hundred thousand lines. Each is a small JSON object, with an id and a level taken in turn from the list, using the remainder operator, and then a newline. One complete JSON object per line: this format is called N D JSON, or JSON lines, and it is how logs and exports are usually stored. Then end closes the file, and I wait for the finish event, so everything is written before I read.*

**TYPE chunk 3**

```js
const counts = {};
const lines = readline.createInterface({ input: createReadStream("logs.ndjson"), crlfDelay: Infinity });
for await (const line of lines) {
  const { level } = JSON.parse(line);
  counts[level] = (counts[level] ?? 0) + 1;
}
```

**SAY WHILE TYPING**

*Now the reading. An empty object for the counts. Readline gives me one line at a time from a read stream, and I loop with for await. For each line, JSON dot parse turns it into an object, and I take its level. Then I add one to the counter of that level. The two question marks mean: if the counter does not exist yet, start from zero.*

**TYPE chunk 4**

```js
console.log(counts);
console.log("memory used (MB):", Math.round(process.memoryUsage().rss / 1024 / 1024));
```

**SAY WHILE TYPING**

*I print the counts. And the memory the process uses, with process dot memory usage, in megabytes. This is the proof of the pinned sentence.*

**RUN**

```
node ndjson-count.js
```

**YOU SEE** (about)

```
{ info: 60000, warn: 20000, error: 20000 }
memory used (MB): 90
```

**EXPLAIN THE RESULT**

*Exactly as designed: sixty thousand, twenty thousand, twenty thousand. And the memory stays small, because only one line is in memory at a time. The file could have a hundred million lines.*

---

## After the demos

- [ ] Delete the generated files (`lines.txt`, `lines.txt.gz`, `lines-copy.txt`, `logs.ndjson`). They are big, and must never be committed.
- [ ] Go back to the deck and show the homework and checkpoint slides (slides 27 to 30). The words are at the end of the presentation script.

## If it goes wrong

| Problem | What to do |
|---|---|
| `ENOENT` on `lines.txt` | You skipped `make-lines.js`. Run it first. |
| The progress demo prints nothing | The file is too small. Make more lines in `make-lines.js`. |
| `echo ... \| node shout.js` prints nothing on PowerShell | Use Command Prompt or Git Bash for this one, or `"hello" \| node shout.js`. |
| Numbers differ | *"Your numbers will differ. The shape will not."* |
| You blank | *"Let me read the next point from my notes."* |
