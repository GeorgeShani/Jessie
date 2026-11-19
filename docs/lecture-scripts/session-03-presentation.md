# Session 3 presentation script: Files and Streams

**Tuesday 24 November, 20:00 · up to 90 minutes · the deck: `presentations/sessions/03-files-and-streams`**
**Pinned sentence:** *A stream's memory does not depend on the file's size.*

**This is Part 1: the presentation.** You only explain. You show the slides, and where a slide has code, you explain what the code does. You type nothing. The live coding demonstrations come later, in Part 2: [session-03-coding.md](session-03-coding.md).

---

## How to read this script

| You see | It means |
|---|---|
| *Text in italics* | **Say this out loud**, word for word. Everything else is an instruction to you. |
| **SLIDE 5** | Go to that slide. The number is in the bottom right of the deck. |
| **ON THE SLIDE** | What is on the screen right now, copied exactly: the text, the tables, and the code. It is there so you can see what the students see. Do not read it out. |
| **CLICK** | Press the right arrow once. The lines under it are what appears. |
| **ASK** | Ask the room, then count to five in your head. |
| **IF A STUDENT ASKS** | A ready answer to a common question. Read it only if somebody asks. |

**Every code block in this script is a copy of a code block on a slide.** Nothing is shown here that is not on the screen, and nothing on the screen is missing here.

**Rules for nerves.** Speak slowly. Every italic paragraph is short on purpose: one paragraph is one breath. You may read. If you lose your place, say *"let me look at my notes for a second"* and look.

**Order of the day.** 1. Present slides 1 to 26. 2. Do the coding session (Part 2). 3. Finish with slides 27 to 30 (homework, checkpoint).

**Time.** The presentation has no fixed length. With the deep dives it takes roughly 45 to 60 minutes. Drop every **IF TIME** block when you are behind.

## Before the presentation

- [ ] Deck open: `cd presentations`, then `node scripts/run.mjs dev 3`, open the address it prints, press **F** for full screen.
- [ ] Discord: voice channel joined, screen share working, text channel open on a second screen.

## The slides in this part

| Slide | Topic |
|---|---|
| 1 | Cover |
| 2 | What we'll do |
| 3 | Session 2, ask why |
| 4 | Is readFile fine for any file? |
| 5 | fs/promises: the five you need |
| 6 | Paths are not strings |
| 7 | path: join, resolve, extname |
| 8 | A directory scanner |
| 9 | A file store is JSON in, JSON out |
| 10 | Same file, two ways |
| 11 | A big file, written by a stream |
| 12 | Count its lines two ways |
| 13 | Four kinds, one vocabulary |
| 14 | A great deal of Node is a stream |
| 15 | A slow writer says wait |
| 16 | The idea, not the code |
| 17 | .pipe() or pipeline? |
| 18 | A Transform |
| 19 | A stream that errors |
| 20 | Should the JSON store stream? |
| 21 | Saying no is half of teaching it |
| 22 | Build it so it can be checked |
| 23 | store.js, whole-file on purpose |
| 24 | Check it by hand |
| 25 | linecount.js, for your reference |
| 26 | The usual mistakes |
| 27 | Three parts |
| 28 | Store, stream, brief |
| 29 | Six myths, busted |
| 30 | You made it! Session 3 ✓ |

---

## SLIDE 1 · Cover

**ON THE SLIDE**

- Node.js · JavaScript on the server
- Session 3
- Files and Streams
- Tue 24 Nov · 20:00
- CS534 · optional workshop

*Welcome to session three. Today we learn to work with files, and then with a tool that lets you handle files of any size without running out of memory: streams.*

**CLICK**

Appears:

- A stream's memory does not depend on the file's size.

*The sentence for today: a stream's memory does not depend on the file's size. It sounds like magic, and by the end you will see exactly why it is true, with numbers.*

## SLIDE 2 · What we'll do

**ON THE SLIDE**

Jessie's speech bubble: “Welcome back!”

*Welcome back! Here is the plan.*

**CLICK**

Appears:

- 1
- Files and paths
- fs/promises , path , JSON

Jessie's speech bubble: “First: files and paths.”

*First, the everyday work with files and paths. The small set of functions you will use in almost every project.*

**CLICK**

Appears:

- 2
- Big files and streams
- memory that stays flat

Jessie's speech bubble: “Then: why big files need streams.”

*Then the problem of big files, and why streams solve it.*

**CLICK**

Appears:

- 3
- Four kinds, and pipeline
- backpressure, and errors that close everything

Jessie's speech bubble: “Then: pipeline, safely.”

*Then the four kinds of streams, and the safe way to connect them.*

**CLICK**

Appears:

- 4
- store.js
- your project's storage until session 7

Jessie's speech bubble: “Then: your project's storage.”

*Then the file that will be your project's storage until we get a database.*

**CLICK**

Appears:

- 5
- Homework: store, line counter, brief
- a stream, a store and a project idea

Jessie's speech bubble: “And your homework!”

*And the homework: a store, a line counter, and a short description of your project.*

## SLIDE 3 · Session 2, ask why

**ON THE SLIDE**

- Expect the fix to be Promise.all and allSettled . Ask why it works before accepting it: some found it by searching, not by reasoning.
- Expect one person who parallelised something that genuinely had to be sequential . That is a good discussion: the order mattered, so the speed-up was a bug.

*Review of session two. I read your homework, and I want to share what I looked for, because it is a good lesson in itself.*

*Many of you found the fix, which is to start the files together. But a fix you found by searching is different from a fix you understand. So I would like you to explain why it works, not just that it works. And one person parallelised something that really had to run in order. That is a useful mistake: it shows that a speed-up is only good if the answer stays correct.*

**CLICK**

Appears:

- If you cannot say what the event loop was doing during the eight seconds, you copied the fix. Say it in one sentence.

*One test of your understanding: can you say, in one sentence, what the event loop was doing during those eight seconds? If not, the fix was copied, and that is fine, but go back and think about it.*

## SLIDE 4 · Is readFile fine for any file?

**ON THE SLIDE**

Jessie's speech bubble: “Is readFile fine for any file?”

*A question first. Is read file fine for any file?*

**ASK** *Type yes or no in the chat.* Wait.

**CLICK**

Appears:

- Nope.

Jessie's speech bubble: “Nope!”

*No.*

**CLICK**

Appears:

- It hands you the whole file as one value. Memory grows with the file.

Jessie's speech bubble: “It holds the whole file in memory.”

*Read file gives you the whole file as one value in memory. A small file, no problem. A file as big as a video or a month of logs, and your program uses as much memory as the file is big. Today we fix that.*

## SLIDE 5 · fs/promises: the five you need

**ON THE SLIDE**

| Call | Does |
|---|---|
| readFile(path, "utf-8") | the whole file as a string |
| writeFile(path, data) | create or replace a file |
| readdir(dir) | the names inside a folder |
| stat(path) | size, type, dates |
| mkdir(dir, { recursive: true }) | create a folder, and its parents |

*These are the five file operations you will use most. I will not read the table. I will group them: reading and writing a whole file, listing a folder, asking about a file without opening it, and making a folder. With those five, you can build almost any small file tool.*

*One detail worth remembering: when you make a folder, the recursive option creates the whole path, including parents that do not exist yet. Without it, a missing parent is an error.*

**CLICK**

Appears:

- The promise version is the default. readFileSync belongs only in startup scripts: session 2 explained why, a synchronous call blocks the loop for everyone.

*Always use the promise versions. The synchronous ones block the loop, exactly as we saw in session two, and a blocked loop means every user waits. They are acceptable only for a start-up script that runs once.*

## SLIDE 6 · Paths are not strings

**ON THE SLIDE**

Jessie's speech bubble: “Paths first.”

*Let us talk about paths first, because they are where beginners lose the most time, and especially on Windows.*

**CLICK**

Appears:

- glue the strings

```js
const file = dir + "/" + name;
```

- A hard-coded / : a Windows bug waiting for someone else.

Jessie's speech bubble: “Gluing strings is a bug.”

*The tempting way is to glue strings together with a slash. It works on your machine, and breaks on someone else's, because Windows uses a backslash.*

**CLICK**

Appears:

- let Node pick the separator

```js
const file = path.join(dir, name);
```

- data/books.json on macOS, data\books.json on Windows.

Jessie's speech bubble: “path.join picks the right separator.”

*The right way is to let Node join the pieces. It uses the correct separator for the system you are on, so the same code works everywhere.*

**CLICK**

Appears:

- relative to what?

```js
process.cwd()        // where you typed the command
import.meta.dirname  // where this file lives
```

- Build data paths from the file's own folder.

Jessie's speech bubble: “And build paths from the file's own folder.”

*And one more question: relative to what? Two things look similar but differ. One is the folder you were standing in when you ran the command. The other is the folder where the script file lives. For data files, you almost always want the second.*

## SLIDE 7 · path: join, resolve, extname

**ON THE SLIDE**

```text
path.join("data", "books.json")        // data/books.json (data\books.json on Windows)
path.resolve("data", "books.json")     // an absolute path, from where you ran it
path.extname("report.final.pdf")       // ".pdf"
```

*Three more helpers of the path module. One joins pieces. One turns a relative path into a full absolute path. And one extracts the file extension. Notice the last example: a file with several dots gives only the last extension, which is usually what you want.*

**CLICK**

Appears:

- Concatenating path strings is a Windows bug and a security hole : a user-supplied name like ../../secrets walks out of your folder. Let path build it, and never trust a name you did not make.

*There is also a security reason to use these helpers. If you build a path by gluing a name that a user gave you, then a name like dot dot slash secrets can climb out of your folder and reach files you never meant to share. Letting the path module build it, and never trusting a name you did not create, protects you.*

## SLIDE 8 · A directory scanner

**ON THE SLIDE**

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

*This directory scanner combines everything we learned in two sessions, so let me describe it as a story instead of line by line.*

*It takes a folder from the command line, with the current folder as default. It lists the names inside. Then, for every name, it asks for the details, and these questions are independent, so it uses the Promise dot all pattern from last time, to ask them all together. For each one it gathers a name, whether it is a folder or file, and its size in bytes. At the end it sorts the rows by name and prints them as a neat table.*

*About twenty lines, fully asynchronous, and nothing blocks.*

**CLICK**

Appears:

- Twenty lines, fully async, and session 2's Promise.all reading every stat at once. Scripted failure: swap path.join(dir, name) for dir + "/" + name . It works on your machine today, and it is a Windows bug waiting for someone else.

*Here is a good experiment: replace the safe way of building the path with a plain gluing of strings. It still works on your computer today, and it is a Windows bug that someone else will find.*

## SLIDE 9 · A file store is JSON in, JSON out

**ON THE SLIDE**

- Load: JSON.parse(await readFile(path, "utf-8"))

Jessie's speech bubble: “JSON is the whole storage layer.”

*Now the core of any small storage: a file store. The idea is simple. To load data, read the file and turn the JSON text into a JavaScript value. That is the whole loading code.*

**CLICK**

Appears:

- Save: await writeFile(path, JSON.stringify(items, null, 2))

Jessie's speech bubble: “readFile and JSON.parse to load.”

*To save, turn the value into JSON text and write it. The two extra arguments only make the file readable by humans, with indentation. JSON is the whole storage layer, which is why I am comfortable teaching it first.*

**CLICK**

Appears:

- Forget JSON.stringify and the file says [object Object] .

Jessie's speech bubble: “JSON.stringify and writeFile to save.”

*And one trap: if you forget to turn the value into JSON text, you write the word object object into your file, and your data is gone. You will see this at least once.*

## SLIDE 10 · Same file, two ways

**ON THE SLIDE**

- the file
- 165 MB
- readFile
- a stream
- Memory in use while counting 3 million lines. Measured on Node 26: your numbers will differ, the shape will not.

Jessie's speech bubble: “The same big file, counted two ways.”

*Now to streams. The experiment on the slide counts the lines of the same big file in two different ways, and measures how much memory each way uses. Watch the memory.*

**CLICK**

Appears:

Jessie's speech bubble: “The file is 165 megabytes.”

*The file is a hundred sixty-five megabytes, with three million lines. That is not enormous, but enough to see the effect.*

**CLICK**

Appears:

- 520 MB

Jessie's speech bubble: “readFile holds all of it, and more.”

*Reading the whole file takes five hundred twenty megabytes of memory. More than the file itself, because the text takes more space in memory than on disk.*

**CLICK**

Appears:

- 60 MB
- A stream's memory does not depend on the file's size .

Jessie's speech bubble: “A stream stays small!”

*The stream version takes sixty megabytes. And here is the important part: if the file were ten times bigger, the first number would grow ten times and the second would not move. A stream's memory does not depend on the file's size. The numbers are from my computer and will differ on yours, but the shape will be the same.*

## SLIDE 11 · A big file, written by a stream

**ON THE SLIDE**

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

*To test with a big file, we first need to make one, and we will make it with a stream too. A generator is a special kind of function that produces its values one at a time, only when someone asks for the next one. This one can produce three million lines, but it never holds more than a single line in memory.*

*Then we connect the generator to a file with pipeline: it reads from one and writes to the other, and handles all the details between them. That is the first time you see a stream in action: data flowing from a source to a destination without ever being all in one place.*

**CLICK**

Appears:

- About 165 MB on disk in a couple of seconds, and the script never holds it: it makes one line at a time . Add big.txt to .gitignore now, before anyone commits it.

*In a couple of seconds, we have a file of about a hundred sixty-five megabytes. And please add it to the ignore file right now, before somebody commits a file that big.*

## SLIDE 12 · Count its lines two ways

**ON THE SLIDE**

```js
const mb = () => `${Math.round(process.memoryUsage().rss / 1024 / 1024)} MB in memory`;

if (mode === "whole") {
  const text = await readFile("big.txt", "utf-8");
  console.log(`${text.split("\n").length - 1} lines, ${mb()}`);
} else if (mode === "stream") {
  let lines = 0;
  for await (const chunk of createReadStream("big.txt")) {
    for (const byte of chunk) if (byte === 10) lines++;      // count newline bytes
  }
  console.log(`${lines} lines, ${mb()}`);
}
```

*This program counts the lines in two ways, and it decides which one by a command line argument, so we can measure each separately. I will explain the two branches in terms of their strategy.*

*The first strategy, whole, loads everything into one string and counts the line breaks. Simple, and it is the one that uses all that memory. The second strategy, stream, reads the file in chunks, one at a time, and just counts the new line bytes in each chunk, then forgets the chunk. At no moment is the whole file in memory.*

*A small helper prints the memory used, so we can compare.*

**CLICK**

Appears:

```text
$ node count.js whole     3000000 lines, ~520 MB in memory
$ node count.js stream    3000000 lines, ~60 MB in memory
```

*The measurements: the whole version used about five hundred twenty megabytes, and the stream about sixty. Same answer, three million lines, very different cost.*

**CLICK**

Appears:

- Two separate processes, so the numbers are clean. Your numbers will differ; the shape will not. A stream's memory does not depend on the file's size.

*We ran them as two separate processes so that the numbers do not affect each other. Your numbers will differ, but the shape will not. And again: the stream's memory does not depend on the file's size.*

## SLIDE 13 · Four kinds, one vocabulary

**ON THE SLIDE**

Jessie's speech bubble: “Four kinds of stream.”

*Streams come in four kinds, and once you know them, all the documentation becomes easier to read. Think of a pipe with water.*

**CLICK**

Appears:

- Readable
- a source
- createReadStream(file) · process.stdin

Jessie's speech bubble: “Readable: a source.”

*A readable is a source. Water comes out of it: a file you read, or what the user types.*

**CLICK**

Appears:

- Writable
- a destination
- createWriteStream(file) · process.stdout

Jessie's speech bubble: “Writable: a destination.”

*A writable is a destination. Water goes into it: a file you write, or the screen.*

**CLICK**

Appears:

- Duplex
- both at once
- a network socket

Jessie's speech bubble: “Duplex: both.”

*A duplex is both at once, like a network connection: you send and receive on the same thing.*

**CLICK**

Appears:

- Transform
- changes data on the way through
- compression · upper-casing

Jessie's speech bubble: “Transform: changes data on the way.”

*And a transform is a pipe section that changes the water as it passes, for example by compressing it or turning it into capital letters.*

## SLIDE 14 · A great deal of Node is a stream

**ON THE SLIDE**

- Files: createReadStream , createWriteStream .
- process.stdin and process.stdout : your terminal is a pair of streams.
- Compression , and sockets .
- Next session: the HTTP request and the response.

*It is worth knowing how much of Node is built on streams. Files. The terminal itself: what you type is a stream, and what you print is a stream. Compression. Network connections. And next session, the HTTP request and response will both turn out to be streams, so what you learn today pays off right away.*

**CLICK**

Appears:

- Two standard ways to consume a readable: await pipeline(...) and for await (const chunk of readable) . Both respect backpressure.

*There are two normal ways to consume a readable: with pipeline, or by looping over it. Both automatically handle something important that we discuss next: backpressure.*

## SLIDE 15 · A slow writer says wait

**ON THE SLIDE**

- Reader
- fast
- ▶
- writer's buffer · 16 KiB
- ▶
- Writer
- slow
- The reader is fast. The writer is slow.

Jessie's speech bubble: “What if the reader is faster?”

*Backpressure sounds complicated, but the idea is everyday. A fast reader, a slow writer, and a small buffer between them. Imagine a fast cook handing plates to a slow waiter.*

**CLICK**

Appears:

- Data piles up in the buffer...

Jessie's speech bubble: “Data piles up in memory.”

*If the cook keeps cooking, plates pile up. In a program, data piles up in memory. That defeats the whole point of streaming.*

**CLICK**

Appears:

- write() returns false: the reader must pause.

Jessie's speech bubble: “write() says full: the reader pauses.”

*The writer solves it by saying: my buffer is full, stop. Technically, its write function returns false, and the reader must pause.*

**CLICK**

Appears:

- The buffer drains. A 'drain' event: the reader resumes.
- pipeline does all of this for you .

Jessie's speech bubble: “Drain, and it resumes!”

*When the writer has caught up, it announces it, and the reader resumes. And the best news: pipeline does this entire conversation for you.*

## SLIDE 16 · The idea, not the code

**ON THE SLIDE**

- A writable has a buffer : 16 KiB by default ( highWaterMark ).
- write() returns false when the buffer is full.
- The source must pause until the writable emits drain .

*I want to give you only the idea, not the code to write by hand. Every writable has a buffer of limited size. When the buffer is full, it tells the source to wait. And when the writable is ready again, it signals that, and the source continues.*

**CLICK**

Appears:

- Say that it exists and why. Do not implement it : pipeline does it for you. If you pipe by hand, you own it.

*You need to know that this exists, and why. You do not need to implement it, because pipeline does it. If you connect streams by hand, then you are responsible for it, and that is why we do not.*

## SLIDE 17 · .pipe() or pipeline?

**ON THE SLIDE**

- .pipe()
- pipe-crash.js

```text
createReadStream("nope.txt")
  .pipe(createWriteStream("out.txt"));
```

- pipeline()
- upper.js

```js
try {
  await pipeline(read, upper, write);
} catch (err) {
  console.log(err.code);
}
```

Jessie's speech bubble: “Same missing file, two pipes.”

*Now the question of how to connect streams. There are two ways, and we compare them on the same failure: a file that does not exist. On the left, the older pipe method. On the right, pipeline, with a try and catch around it.*

**CLICK**

Appears:

```text
createReadStream("nope.txt")
  .pipe(createWriteStream("out.txt"));

Error: Unhandled 'error' event
  ENOENT: no such file or directory

process dies
```

Jessie's speech bubble: “pipe: the process dies.”

*With the old method, the error goes nowhere, nobody handles it, and the whole process crashes.*

**CLICK**

Appears:

```js
try {
  await pipeline(read, upper, write);
} catch (err) {
  console.log(err.code);
}

pipeline failed: ENOENT

every stream closed
```

Jessie's speech bubble: “pipeline: a normal try and catch.”

*With pipeline, the same error becomes an ordinary exception that your catch can handle, and every stream involved is closed properly. No leaks, no crash.*

**CLICK**

Appears:

- Use pipeline from node:stream/promises , and await it.

Jessie's speech bubble: “Always pipeline, always await.”

*So: always use pipeline, from the promises version of the stream module, and always await it.*

## SLIDE 18 · A Transform

**ON THE SLIDE**

```js
const upper = new Transform({
  transform(chunk, _encoding, callback) {
    callback(null, chunk.toString().toUpperCase());
  },
});

try {
  await pipeline(createReadStream(source), upper, createWriteStream("big-upper.txt"));
  console.log("done");
} catch (err) {
  console.log(`pipeline failed: ${err.code}`);
}
```

*A transform is the part of a pipeline that changes data. Let me explain what we are building here, not the syntax. The transform receives each chunk, turns it into text, makes it uppercase, and passes it on. It does not know about files at all. It only knows how to change a chunk.*

*The second part connects three things: a file to read, our transform, and a file to write. If anything goes wrong anywhere, the catch prints the error code. That is the full picture of a stream pipeline: source, transform, destination, one error handler.*

**CLICK**

Appears:

- chunk.toString() is fine for this ASCII file. A real Transform over text must care about characters split across chunks. Look at the first lines of big-upper.txt .

*One caution: turning a chunk into text is fine for an ASCII file, but a real text transform must care about characters that are cut in the middle between two chunks. Look at the first lines of the output file to see that it works.*

## SLIDE 19 · A stream that errors

**ON THE SLIDE**

```text
$ node upper.js nope.txt
pipeline failed: ENOENT
```

*We try the pipeline version with a file that does not exist. The program prints a readable message that includes the error code, instead of crashing. This is what we want in a real program.*

**CLICK**

Appears:

```js
import { createReadStream, createWriteStream } from "node:fs";

createReadStream("nope.txt").pipe(createWriteStream("out.txt"));
```

*And for comparison, the same thing with the old pipe method.*

**CLICK**

Appears:

- node pipe-crash.js dies with Unhandled 'error' event . pipeline caught the same error with an ordinary try / catch and closed every stream. That is the whole argument for pipeline .

*That version dies with a message about an unhandled error event. The pipeline version caught the same error and closed everything cleanly. This is the entire argument for pipeline.*

## SLIDE 20 · Should the JSON store stream?

**ON THE SLIDE**

Jessie's speech bubble: “So stream everything?”

*So, should we stream everything, including the JSON store of our project?*

**CLICK**

Appears:

- Nope.

Jessie's speech bubble: “Nope!”

*No.*

**CLICK**

Appears:

- The file is small and JSON.parse needs all of it. Streams are for data that is large or never ends.

Jessie's speech bubble: “Small JSON needs all of it.”

*A JSON file must be read completely before it can be parsed, because half of a JSON document is not valid. And our file is small. Streaming it would add complexity with no benefit.*

## SLIDE 21 · Saying no is half of teaching it

**ON THE SLIDE**

- Stream it
- Data that is large or has no known end : logs, exports, uploads, proxies.
- Read it whole
- The project’s JSON store : small, and JSON.parse needs all of it.

*Part of good engineering is knowing when not to use a tool. Stream data that is large or endless: logs, exports, uploads. Read data whole when it is small and needs to be complete: like our JSON store. The question to ask each time is simple: how big could this get?*

**CLICK**

Appears:

- Ask one question before you choose: how big could this get?

*Ask it before you choose, and you will rarely go wrong.*

## SLIDE 22 · Build it so it can be checked

**ON THE SLIDE**

- store.js

```js
export function createStore(filePath) {
  return {
    async readAll() {...},
    async writeAll(items) {...},
  };
}
```

- try-store.js · a temporary file
- round trip
- missing file
- broken JSON

Jessie's speech bubble: “Your project's storage.”

*Now we build the storage module of your project. This slide is about a design idea. The module has two operations, read everything and write everything, and its path is an argument, not a fixed constant. The second part, a checking script, shows why: we can test the store on a temporary file, so the check never touches the real data.*

**CLICK**

Appears:

- ✓
- [ { id: 1, title: 'Dune' } ]

Jessie's speech bubble: “The path is an argument.”

*The first check: write one book, and read it back. The same data should come out.*

**CLICK**

Appears:

- []

Jessie's speech bubble: “Three cases, checked on a temp file.”

*The second check: a file that does not exist yet. The store should return an empty list, which is what a new project needs.*

**CLICK**

Appears:

- books.json does not contain valid JSON
- The path is an argument , so a check never touches your real data.

Jessie's speech bubble: “Never your real data!”

*The third check: a file with broken JSON. A readable message, not a crash. And the key idea: because the path is an argument, every check runs on a temporary file, and your real data stays safe.*

## SLIDE 23 · store.js, whole-file on purpose

**ON THE SLIDE**

```js
export function createStore(filePath) {
  return {
    async readAll() {
      try {
        return JSON.parse(await readFile(filePath, "utf-8"));
      } catch (err) {
        if (err.code === "ENOENT") return [];
        if (err instanceof SyntaxError)
          throw new Error(`${filePath} does not contain valid JSON`);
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

*This is the whole store, and its design has three decisions that I want you to notice. The path is an argument, so it can be tested anywhere. A missing file means an empty list, because for a new project, no data file simply means no data yet. And a file with broken JSON gives a readable error that names the file, because the person who will see this error is you, at midnight, and you want to know which file is wrong.*

*Writing makes sure the folder exists first, so the first save never fails because of a missing folder.*

**CLICK**

Appears:

- Three things: the path comes in as an argument , a missing file is an empty list , broken JSON becomes a readable message . This file is your project's storage until session 7. Both files live in src/ so session 5 can convert the folder at once.

*Remember the three decisions. This file is your storage until session seven, when we move to a database. We put the store and its checking script in the same source folder, so session five can convert the folder in one step.*

## SLIDE 24 · Check it by hand

**ON THE SLIDE**

```js
const dir = await mkdtemp(path.join(tmpdir(), "try-store-"));

// 1. A round trip.
const store = createStore(path.join(dir, "books.json"));
await store.writeAll([{ id: 1, title: "Dune" }]);
console.log("round trip:", await store.readAll());

// 2. A file that does not exist yet.
console.log("missing file:", await createStore(path.join(dir, "nope.json")).readAll());

// 3. A file with broken JSON.
await writeFile(path.join(dir, "broken.json"), "{ not json");
try { await createStore(path.join(dir, "broken.json")).readAll(); }
catch (err) { console.log("broken JSON:", err.message); }
```

*This is the checking script, and here is its logic. It creates a fresh temporary folder, so every run starts from nothing. Then it tries the three scenarios in order: a normal round trip, a file that does not exist yet, and a file with invalid JSON. After each, it prints what happened.*

*The point is that you can read the three printed lines and see immediately whether the store behaves correctly, without any special tools.*

**CLICK**

Appears:

- Everything lives in a temporary folder ( os.tmpdir() ), so running it twice gives the same answer. This is the manual version of what session 9 automates.

*Because everything lives in a temporary folder, running the script twice gives the same result. And this is the manual version of an automatic test, which we will build in session nine.*

## SLIDE 25 · linecount.js, for your reference

**ON THE SLIDE**

```js
const [file, word] = process.argv.slice(2);
if (!file) { console.error("usage: node linecount.js <file> [word]"); process.exit(1); }

try {
  const lines = readline.createInterface({
    input: createReadStream(file), crlfDelay: Infinity,
  });
  let total = 0, matching = 0;
  for await (const line of lines) {
    total++;
    if (word && line.includes(word)) matching++;
  }
  console.log(word ? `${total} lines, ${matching} contain "${word}"` : `${total} lines`);
} catch (err) {
  console.error(`cannot read ${file}: ${err.code ?? err.message}`);
  process.exit(1);
}
```

*This is the line counter for your reference, so you can see how the homework could look. The idea is the same as the stream we saw: read in chunks, but a chunk is not a line, so it uses a helper that reassembles lines from chunks. It reads the file, counts the total lines, and if you provide a word, counts how many lines contain it. A missing file prints one clear sentence and exits with a failure code, as we discussed in session one.*

**CLICK**

Appears:

- A chunk can end in the middle of a line, which is exactly why you use readline and never split on \n by hand. A missing path prints cannot read nope.txt: ENOENT and exits with code 1.

*The key lesson is in the helper: a chunk can end in the middle of a line, so splitting a chunk on line breaks by hand gives wrong results. That is exactly why you use the library for it.*

## SLIDE 26 · The usual mistakes

**ON THE SLIDE**

| Mistake | Why it hurts | Fix |
|---|---|---|
| try / catch around an async call, no await | the catch never fires | await it |
| assuming the working directory is the script’s folder | it is where you ran the command | import.meta.dirname |
| writing an object without JSON.stringify | the file says [object Object] | stringify first |
| checking the store against the real data file | the second run differs | a temporary path |
| a pipeline(...) that is not awaited | returns early, failure is unhandled | await it |
| readFile on a file of unknown size | memory grows with the file | stream it |
| .pipe() with no error handler | dies on the first missing file | pipeline |
| splitting a chunk on \n by hand | a chunk is bytes, not lines | node:readline |

*These are the mistakes to avoid. I highlight the two I see most. A try and catch without an await does not catch anything, because the failure happens later, after the try has finished. And a stream that is not awaited makes your program continue before the work is done, with the failure becoming an unhandled error later. The other rows are variations of knowing what a file is: bytes, not lines, and not objects.*

---

# SHOW THE REST AFTER THE CODING SESSION

*Stop here. Go to Part 2, the coding session. When the demonstrations are done, come back and show the slides below.*

---

## SLIDE 27 · Three parts

**ON THE SLIDE**

| Time | What |
|---|---|
| 25 min | store.js for your subject over data/<subject>.json , and src/try-store.js with the three cases on a temporary path |
| 30 min | src/linecount.js : a file and an optional word, read as a stream ( readline or for await ) |
| 5 min | a project brief in your #homework thread, starting S3 : which CS534 project, two resources (nouns), the main one’s fields |

*Your homework has three parts. Roughly twenty-five minutes for the store and its check, for your own subject. Thirty minutes for the line counter, which must read as a stream, so it works for any file size. And five minutes to describe your project in a short message: which CS five thirty-four project, two resources, which are the main nouns, and the fields of the main one.*

**CLICK**

Appears:

- Post the brief before Thursday : session 4 builds on it. The demo subject is a book tracker (and from session 7, authors, so a JOIN has something real to join).

*Please post the description before Thursday, because session four builds on it. The demo project in my examples is a book tracker, so that a join has something real to join later.*

## SLIDE 28 · Store, stream, brief

**ON THE SLIDE**

- store.js + try-store.js: three cases, on a temp path
- linecount.js: read as a stream, never readFile
- Missing path: one readable line, exit code 1
- Post a brief as S3: two resources, the main one's fields
- What does "done" look like? →

Jessie's speech bubble: “Your homework!”

*Here is the homework as a checklist. Use it as a self-test. The store and its check on a temporary path. The counter as a stream. A clean failure for a missing path. And the project description posted.*

**CLICK**

Appears:

- ✓

Jessie's speech bubble: “store.js and try-store.js.”

*The store and its check.*

**CLICK**

Appears:

Jessie's speech bubble: “linecount.js, as a stream.”

*The counter, as a stream.*

**CLICK**

Appears:

Jessie's speech bubble: “A missing file: one line, exit code 1.”

*A missing file: one line and a failing exit code.*

**CLICK**

Appears:

Jessie's speech bubble: “Post your project brief!”

*And post your description of the project.*

**CLICK**

Appears:

- acceptance

```text
$ node linecount.js notes.txt fox
42 lines, 7 contain "fox"
$ node linecount.js nope.txt
cannot read nope.txt: ENOENT
$ echo $?
1
```

Jessie's speech bubble: “That is what done looks like.”

*This is what done looks like: a count with and without a word, then the failure for a missing path, with the error code, and exit code one.*

## SLIDE 29 · Six myths, busted

**ON THE SLIDE**

- myth
- “try/catch catches my async call.”
- truth
- Only with await. Without it the catch never fires.
- myth
- “cwd is where my script lives.”
- truth
- It is where you ran the command. Use import.meta.dirname.
- myth
- “I can write an object to a file.”
- truth
- You get [object Object]. JSON.stringify first.
- myth
- “.pipe() is fine.”
- truth
- It leaves the other streams open on error. Use pipeline.
- myth
- “I will split chunks on a newline.”
- truth
- A chunk is bytes, not lines. Use node:readline.
- myth
- “pipeline needs no await.”
- truth
- It returns early, and a failure becomes an unhandled rejection.
- Click to flip the myths →

Jessie's speech bubble: “Think you know?”

*Six myths about today. Try to say the correction yourself.*

**CLICK**

Appears:

Jessie's speech bubble: “Myth one...”

*A try and catch only catches an async call if you await it.*

**CLICK**

Appears:

Jessie's speech bubble: “Myth two...”

*The working directory is where you ran the command, not where the script lives.*

**CLICK**

Appears:

Jessie's speech bubble: “Myth three...”

*You cannot write an object into a file. You must turn it into JSON first.*

**CLICK**

Appears:

Jessie's speech bubble: “Myth four...”

*The old pipe method leaves the other streams open when something fails. Use pipeline.*

**CLICK**

Appears:

Jessie's speech bubble: “Myth five...”

*A chunk is bytes, not lines. Use the line reader.*

**CLICK**

Appears:

Jessie's speech bubble: “Six myths, busted!”

*And pipeline needs an await, or your program moves on before it is finished.*

## SLIDE 30 · You made it! Session 3 ✓

**ON THE SLIDE**

- Push your store and linecount.js ; post your brief in #homework as S3
- Stuck? Tag me: @Jessie
- Next: HTTP from scratch

*You made it! Push your store and your counter, and post your description in the homework channel with S three. Next time: HTTP from scratch. Thank you!*


---

# Questions students often ask

**IF A STUDENT ASKS** *"What is a Buffer?"*

*A Buffer is Node's type for a block of raw bytes. Files, network data, and streams are made of bytes. A Buffer lets you handle those bytes before they are turned into text. To get text, you call to string, which decodes the bytes, utf-8 by default.*

**IF A STUDENT ASKS** *"What does utf-8 mean?"*

*It is the standard way to turn characters into bytes. Plain English letters use one byte. Other languages, like Georgian, and symbols, use two to four bytes. Almost every file and web page today uses utf-8.*

**IF A STUDENT ASKS** *"What is a generator, in simple words?"*

*A function that can pause. Each time you ask for the next value, it runs until the next yield, gives you that value, and waits. It is a way to produce a long sequence without creating it all in memory.*

**IF A STUDENT ASKS** *"What does the star after function mean?"*

*It marks a generator function. Function star gives a normal generator. Async function star gives an async generator, which can use await inside, and which you read with for await.*

**IF A STUDENT ASKS** *"What is rss in memory usage?"*

*Resident set size: how much real memory, in the RAM chips, the process occupies right now. There are other numbers in the same object, like heap used, which is only the JavaScript objects. Rss is the best single number for "how much memory does my program take".*

**IF A STUDENT ASKS** *"What is E N O E N T?"*

*It comes from the old Unix error name, error, no entry. It means the file or folder does not exist. You will see it very often. Other common ones: E A C C E S, you do not have permission, and E E X I S T, it already exists.*

**IF A STUDENT ASKS** *"Why not just store everything in one big JSON file forever?"*

*For a small project, you can. But writing rewrites the whole file, two writes at the same time can lose data, and a crash during a write can corrupt it. In session seven we show those limits and move to a real database.*

**IF A STUDENT ASKS** *"What is the difference between stream and promise?"*

*A promise is one value that arrives later. A stream is many values, in pieces, that arrive over time. A promise is a single delivery. A stream is a conveyor belt.*

---

