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
| **CLICK** | Press the right arrow once. The next item appears. |
| **EXPLAIN THE CODE** | The code is on the slide (or in the finished file). Explain it line by line from the italic text. The code is repeated here so you can read along. |
| **DEEP DIVE · CORE** | A deeper explanation of the topic. Say it. |
| **DEEP DIVE · IF TIME** | An even deeper layer. Say it only if you are on schedule. |
| **IF A STUDENT ASKS** | A ready answer to a common question. Read it only if somebody asks. |
| **ASK** | Ask the room, then count to five in your head. |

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
| 4 | "Is readFile fine for any file?" |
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
| 20 | "Should the JSON store stream?" |
| 21 | Saying no is half of teaching it |
| 22 | Build it so it can be checked |
| 23 | store.js |
| 24 | Check it by hand |
| 25 | linecount.js (for your reference) |
| 27 | Three parts |
| 28 | Homework (the checklist) |
| 29 | Six myths, busted |
| 30 | Checkpoint |

---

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

*A good sentence sounds like this: the script waited for each file before starting the next, so five waits of one point six seconds added up to eight seconds. Starting all five together makes the total as long as the slowest one.*

---

## SLIDE 4 · "Is readFile fine for any file?"

*A question. Is read file fine for any file?*

**ASK** Wait.

**CLICK** *Nope.*

**CLICK** *It hands you the whole file as one value. Memory grows with the file.*

**DEEP DIVE · CORE** *Let me explain what that means.*

*When you call read file, Node reads the entire file from the disk and puts all of it into your computer's memory, as one value. If the file is ten kilobytes, that is nothing. If the file is two gigabytes, you need two gigabytes of free memory, just for that one value. And often more, because you then make copies.*

*A server may handle many requests at the same time. If each request reads a big file, the memory use multiplies. A few big files at once, and the process runs out of memory and crashes.*

*So the question to ask for every file is: how big can this get? Today we learn the tool for big files, streams.*

## SLIDE 5 · fs/promises: the five you need

*Files first. The file system module, the promise version. Five calls.*

*Read file: the whole file as a string. Write file: create or replace a file. Read dir: the names inside a folder. Stat: size, type, dates. Make dir, with recursive true: create a folder and its parents.*

**CLICK** *Always use the promise version. The synchronous version, read file sync, belongs only in startup scripts. Session two explained why: a synchronous call blocks the loop for everyone.*

**DEEP DIVE · CORE** *Let us go through the five, with the details you need.*

*Read file. You give it a path and an encoding, like utf-8. With the encoding you get a string. Without it, you get a Buffer, which is a block of raw bytes. Text files are stored as bytes, and the encoding is the rule that turns bytes into characters. Utf-8 is the standard rule, and it is what you will use almost always.*

*Write file. You give it a path and the content. It creates the file, or replaces it completely if it already exists. It never appends. If you want to append, there is a different function called append file.*

*Read dir. You give it a folder path, and it returns an array of the names inside. Only names, not full paths, and not information about them. To know if a name is a file or a folder, and how big it is, you need the next one.*

*Stat. You give it a path, and it returns an object about that path: the size in bytes, the dates it was created and modified, and methods like is directory and is file. It fails with an error if the path does not exist.*

*Make dir. It creates a folder. With the option recursive true, it also creates every missing parent folder, and it does not complain if the folder already exists. Without recursive, it fails if the parent is missing or the folder exists.*

*All five return promises, so you use await. And all of them can fail. The error has a code property that tells you why. E N O E N T means no such file or directory. E A C C E S means permission denied. E E X I S T means it already exists. E I S D I R means the path is a directory, not a file. We will catch some of these later.*

## SLIDE 6 · Paths are not strings

*Paths. They are not strings.*

**CLICK** *If you glue strings, you hard-code a slash. That works on my machine today, and it is a Windows bug waiting for someone else.*

**CLICK** *Path dot join picks the right separator. Data slash books dot json on macOS. Data backslash books dot json on Windows.*

**CLICK** *And relative to what? Process dot cwd is where you typed the command. Import dot meta dot dirname is where this file lives. Build data paths from the file's own folder.*

**DEEP DIVE · CORE** *Three ideas hide in this slide.*

*Separators. Windows separates the parts of a path with a backslash. macOS and Linux use a forward slash. If you write the slash yourself, your code works only on one family. Path dot join chooses the right one for the machine it runs on. Your server may run on Linux in the cloud while you develop on Windows. So always use the path module.*

*Relative paths. If you write a path like data slash books dot json, it is relative. Relative to what? To the current working directory of the process: the folder where you were standing in the terminal when you started the program. If you start the program from a different folder, the same path points to a different place, or to nothing. That causes mysterious "file not found" errors.*

*The fix. Import dot meta dot dirname is a string with the full path of the folder that contains the current file. It does not depend on where you ran the command. So path dot join of import dot meta dot dirname and the relative part always finds the right file. This is how we will build data paths all series.*

## SLIDE 7 · path: join, resolve, extname

**THE CODE ON THE SLIDE** (exactly what the slide shows; read it from here, then explain it):

```js
path.join("data", "books.json")        // data/books.json (data\books.json on Windows)
path.resolve("data", "books.json")     // an absolute path, from where you ran it
path.extname("report.final.pdf")       // ".pdf"
```

*Three path functions. Join, resolve, extname.*

*Join builds a path. Resolve makes it absolute. Extname gives you the extension.*

**CLICK** *Gluing path strings is a Windows bug and a security hole. A user-supplied name like dot dot slash dot dot slash secrets walks out of your folder. Let path build it, and never trust a name you did not make.*

**DEEP DIVE · CORE** *Let us look at each function.*

*Join. It takes several pieces and joins them with the right separator. It also tidies the result: it removes doubled separators and resolves dot dot. So join of data and books dot json gives data slash books dot json.*

*Resolve. It builds an absolute path, starting from the current working directory if needed. An absolute path begins from the root of the disk, so it is unambiguous.*

*Extname. It returns the extension of a file name, including the dot. Extname of report dot final dot pdf is dot pdf. Only the last part counts.*

*There are two more you will meet: basename gives the last part, the file name, and dirname gives the folder part.*

*Now the security point, which I want you to take seriously. Imagine a server that lets a user download a file by name. The code joins the folder uploads and the name the user sent. A bad user sends the name dot dot slash dot dot slash etc slash passwords. The dot dot means "go up one folder". The path now points outside your uploads folder, and the server happily sends a private file. This is called path traversal. It is one of the most common attacks. The rule: never join a user's text into a file path without checking it.*

## SLIDE 8 · A directory scanner

**EXPLAIN THE CODE**

**The code to explain:**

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

*Lines one and two are imports. From node colon fs slash promises I take two functions: read dir and stat. From node colon path I take the default export, and call it path.*

*Line four reads the first argument the user typed. If there is none, I use a single dot. A single dot means "the current folder". So by default the script scans the folder where it runs.*

*Line five lists the names inside that folder. Names only. So now I have an array of strings.*

*The middle block creates the table rows. I call names dot map. Map takes a function and applies it to each name. My function is async, so for each name it returns a promise. So map gives me an array of promises.*

*Inside the function: path dot join of the folder and the name builds the full path, with the right separator. I need the full path, because stat needs to know where the file is. Stat returns an info object. Then I return a new object with three properties: the name, a type, and the size in bytes.*

*The type uses the ternary: if the info says it is a directory, the word folder, otherwise the word file.*

*All of this is wrapped in Promise dot all, with await. So all the stat calls run at the same time, as in session two, and I get the array of rows when all are done.*

*Rows dot sort sorts the array in place. The function compares two rows, a and b. Locale compare compares two strings in the way a human expects, with letters, accents and capital letters handled properly. It returns a negative number, zero, or a positive number, which is what sort needs.*

*Console dot table prints an array of objects as a neat table, with columns for each property. It is a very handy debugging tool.*

**CLICK** *Twenty lines, fully async.*

*The second command passes dot dot. That means: the parent folder. So I scanned a different folder, with the same program, just by changing an argument.*

*Now the scripted failure.*

*It works today, on my machine. On Windows with some path styles it breaks, and if the folder name already ends with a slash I get a double slash. Path dot join handles all of that. Put it back.*

*If time is short, say this step instead of showing it.*

---

## SLIDE 9 · A file store is JSON in, JSON out

*A file store is just JSON in, JSON out.*

*To load: JSON dot parse of await read file.*

**CLICK** *To save: write file with JSON dot stringify.*

**CLICK** *Forget JSON dot stringify, and the file says object Object. Everyone does it once.*

**DEEP DIVE · CORE** *What is JSON, and what do these two functions do?*

*JSON means JavaScript Object Notation. It is a text format for data. Objects, arrays, strings, numbers, true, false, and null. Because it is text, it can be stored in a file and sent over a network.*

*JSON dot parse takes text and builds the real JavaScript value. JSON dot stringify does the opposite: it takes a value and builds text.*

*Stringify has two extra arguments. The second is called the replacer, and we pass null, which means: do nothing special. The third is the indentation: two means indent with two spaces, so the file is easy for a human to read. Without it, everything is on one line.*

*There are limits. JSON has no functions, no undefined, and no dates. A date becomes a text, and does not come back as a date. And parse fails with a syntax error if the text is broken, which we will handle.*

*Why does an object written without stringify show object Object? Because when you give an object to a place that expects text, JavaScript converts it to text by calling its to string method, and for an ordinary object that returns the useless text "object Object".*

## SLIDE 10 · Same file, two ways

**CLICK** *The file is one hundred sixty-five megabytes.*

**CLICK** *Read file uses about five hundred twenty. It holds the file, and more.*

**CLICK** *A stream stays at about sixty.*

*The shape is the point. The gap grows as the file grows.*

## SLIDE 11 · A big file, written by a stream

**EXPLAIN THE CODE**

**The code to explain:**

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

*Three imports. Create write stream from node colon fs: it makes a writable stream that writes into a file. Readable from node colon stream: the readable class. And pipeline from node colon stream slash promises.*

*Now the interesting part: the function with the star. Async function star is a generator. A generator is a special function that can produce its results one at a time, instead of all at once. It does not run in one go. Each time somebody asks for the next value, it runs until it reaches the word yield, hands over that value, and then pauses, remembering where it was. Next time, it continues from there.*

*Inside, a for loop counts from one to three million. The underscores in the number are just a way to make it readable. Three underscore zero zero zero underscore zero zero zero is three million.*

*For each number, yield a line of text: the word line, the number, a colon, a sentence, and a newline character. The backslash n at the end ends the line.*

*So this generator can produce three million lines, but it creates them lazily, one at a time. It never builds a list of three million lines. That is the key.*

*The last lines: Readable dot from takes the generator, and wraps it into a readable stream. Each yielded line becomes a chunk. Create write stream of big dot txt makes a writable stream to the file. And pipeline connects them: it reads from the first and writes to the second, with backpressure, and ends when the generator finishes. I await it.*

*So the whole file is created without ever being fully in memory.*

**CLICK** *The script never holds the file. It makes one line at a time.*

## SLIDE 12 · Count its lines two ways

**THE CODE ON THE SLIDE** (exactly what the slide shows; read it from here, then explain it):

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

**EXPLAIN THE CODE**

**FULL VERSION, for your notes only.** The slide shows just the essential part, which is the block above.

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

*The two imports are the stream version of reading, create read stream, and the normal read file.*

*The helper mb. It is a small function, so I can print the memory at any moment. Process dot memory usage returns an object about the memory the process uses. The property rss means resident set size: the amount of real memory this process currently occupies in your computer's RAM. It is in bytes. I divide by one thousand twenty-four to get kilobytes, and again to get megabytes. Math dot round rounds to a whole number. And the function returns a text, like "five hundred twenty megabytes in memory".*

*Mode reads the first argument: either whole, or stream.*

*The first branch, whole. Read file with utf-8 reads the entire file into one string, in memory. Then text dot split on backslash n splits the string into an array, one element per line. The length of that array minus one is the number of lines, because the file ends with a newline, which makes one empty element at the end. I print the count and the memory.*

*The second branch, stream. I start a counter, lines, at zero. Then for await over create read stream gives me the file in chunks, one at a time. Each chunk is a Buffer, an array-like block of bytes. The inner for of loop goes through each byte. A byte with the value ten is the newline character. That is the number for backslash n in the character table. Each time I see it, I add one to lines. After the loop, I print the count and the memory.*

*In this version, at any moment, only the current chunk is in memory. The previous one is garbage collected.*

*The last branch handles a wrong or missing argument. It prints a usage message on the error pipe, and exits with code one, as we learned in session one.*

**CLICK** *Two separate processes, so the numbers are clean.*

*Say the sentence: a stream's memory does not depend on the file's size.*

**DEEP DIVE · CORE** *Why is the whole version so much bigger than the file?*

*The file is one hundred sixty-five megabytes. But when read file turns it into a string, JavaScript may use two bytes per character internally in some cases. Then split creates an array with three million strings, and each string has overhead. So the memory is a multiple of the file size. The exact number depends on the engine, but the shape does not: it grows with the file.*

*The stream version stays near the base size of a Node program, plus a chunk or two. Try it with a file ten times bigger: the whole version could crash, and the stream version would use the same memory as before.*

**ALSO ON THE SLIDE** (terminal or output; it appears after the clicks, so do not read it before the room has had a chance to guess):

```text
$ node count.js whole     3000000 lines, ~520 MB in memory
$ node count.js stream    3000000 lines, ~60 MB in memory
```

## SLIDE 13 · Four kinds, one vocabulary

*Now streams. A stream hands you data in chunks, so memory stays flat. Four kinds. The names are the vocabulary.*

**CLICK** *Readable: a source. Create read stream, or standard input.*

**CLICK** *Writable: a destination. Create write stream, or standard output.*

**CLICK** *Duplex: both at once. A network socket.*

**CLICK** *Transform: changes data on the way through. Compression, or upper-casing.*

**DEEP DIVE · CORE** *Let me give you a picture.*

*Imagine water. A tap is a readable: water comes out of it. A bucket is a writable: water goes into it. A pipe connects a tap to a bucket. And a filter in the middle of the pipe is a transform: water goes in, and cleaned water goes out. A duplex is like a pipe that carries water in both directions at once, like a telephone line.*

*Now the data. A stream does not move the whole thing at once. It moves it in pieces called chunks. For files, a chunk is a Buffer, a block of bytes. By default a file read stream gives chunks of up to sixty-four kilobytes. So even a file of two gigabytes arrives as many small pieces, and only one or two pieces are in memory at any moment.*

*That is the whole trick. You process piece by piece and forget each piece after you used it. The memory stays flat, whatever the size.*

## SLIDE 14 · A great deal of Node is a stream

*A great deal of Node is a stream. Files. Standard in and standard out. Compression, and sockets. And next session, the HTTP request and the response.*

**CLICK** *There are two standard ways to consume a readable: await pipeline, and for await over the readable. Both respect backpressure.*

**DEEP DIVE · IF TIME** *Even your terminal is a pair of streams.*

*Process dot stdin is a readable. Process dot stdout is a writable. When you call console dot log, Node writes your text into the writable process dot stdout. This is why you can connect programs together with pipes in the terminal.*

*And for await over a readable is simple: it is a loop that waits for each chunk in turn. Inside the loop you handle one chunk, and the loop asks for the next one only when you are ready. That ready-when-you-are behaviour is the backpressure we look at next.*

## SLIDE 15 · A slow writer says wait

*Backpressure. As an idea only.*

**CLICK** *If the reader is fast and the writer is slow, data piles up in the buffer.*

**CLICK** *The writer has a buffer, sixteen kibibytes. When it is full, write returns false, and the reader must pause.*

**CLICK** *When the buffer drains, the writer emits drain, and the reader resumes. Pipeline does all of this for you.*

## SLIDE 16 · The idea, not the code

*Say it plainly. Writable has a buffer. Write returns false when full. The source pauses until drain.*

**CLICK** *I do not implement it. Pipeline does it for you. If you pipe by hand, you own it.*

**DEEP DIVE · CORE** *Why does this matter?*

*Think of a kitchen. One cook chops very fast, and another cook fries slowly. If the chopper never stops, the chopped vegetables pile up on the table, and eventually the table is full, and everything falls on the floor. In a program, the table is memory. If a fast reader keeps pushing data into a slow writer, the data piles up in memory without limit, and the program can run out of memory.*

*Backpressure is the polite signal that says: wait, I am full. The writable has a small buffer, by default sixteen kibibytes. A write call returns a value. If the buffer is full, it returns false. That is the signal. The reader must stop reading. When the buffer empties, the writable emits an event called drain. That is the signal to continue.*

*You never write this by hand in this series. Pipeline does it. But now you know what it protects you from.*

## SLIDE 17 · .pipe() or pipeline?

*Same missing file, two pipes.*

**CLICK** *With dot pipe, the missing file kills the process. Unhandled error event. The streams are not closed.*

**CLICK** *With pipeline, I catch the same error with a normal try and catch, and every stream is closed.*

**CLICK** *Always use pipeline, and always await it.*

**DEEP DIVE · CORE** *Why is dot pipe dangerous?*

*Dot pipe connects two streams, but it does not connect their errors. If the source fails, for example the file does not exist, the source emits an error event. If nobody listens for that event, Node treats it as an unhandled error, and crashes the process. Worse, the other streams in the chain are left open, which leaks resources like file handles.*

*Pipeline, from node colon stream slash promises, fixes all of that. It watches every stream in the chain. If any one fails, it destroys all the others, cleaning them up, and rejects its promise with the error. So you can catch it with a normal try and catch around await pipeline.*

*Two rules. Always await pipeline, or the function returns before the copy is done, and a failure becomes an unhandled rejection, which crashes the process, as you saw in session two. And prefer the promise version from stream slash promises, which works with await.*

## SLIDE 18 · A Transform

**THE CODE ON THE SLIDE** (exactly what the slide shows; read it from here, then explain it):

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

**EXPLAIN THE CODE**

**FULL VERSION, for your notes only.** The slide shows just the essential part, which is the block above.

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

*I import the two file stream creators, the Transform class, and pipeline.*

*Now the transform. I create a new Transform and I give it an object with one method, also called transform. Node calls this method for every chunk that passes through. It receives three things.*

*Chunk: the piece of data, a Buffer of bytes. Underscore encoding: information about the encoding, which I do not need, so I name it with an underscore. And callback: a function I must call when I am done with this chunk.*

*Inside, I call callback with two things. The first is null, which means: no error. The second is the data to send forward. I take the chunk, turn it into text with to string, and make it upper case with to upper case.*

*So this transform takes a piece of text and sends the same text in capital letters.*

*Then the source: the first argument, or big dot txt by default.*

*In the try block, I connect three streams with pipeline: read the source, pass it through upper, write to big upper dot txt. If it works, I print done. If anything fails, the catch prints the error code. A file error has a code property, like E N O E N T.*

**CLICK** *To string is fine for this plain English file. A real transform over text has to care about characters split across chunks. I leave it there.*

**DEEP DIVE · IF TIME** *What does "characters split across chunks" mean?*

*A chunk is a block of bytes. Plain English letters use one byte each. But a letter in Georgian, or an emoji, uses two, three or four bytes in utf-8. A chunk boundary can fall in the middle of such a character. If you turn each chunk into text separately, that character is broken in two, and you get garbage. The right way is to use a decoder that remembers the leftover bytes between chunks. Node has one, called string decoder. In this series we only use plain English test data, so we are safe. But now you know why splitting text from streams needs care.*

---

## SLIDE 19 · A stream that errors

**THE CODE ON THE SLIDE** (exactly what the slide shows; read it from here, then explain it):

```js
import { createReadStream, createWriteStream } from "node:fs";

createReadStream("nope.txt").pipe(createWriteStream("out.txt"));
```

**CLICK** *Now the other way, with dot pipe and no handler.*

**EXPLAIN THE CODE**

**This part of the code, now:**

```js
import { createReadStream, createWriteStream } from "node:fs";

createReadStream("nope.txt").pipe(createWriteStream("out.txt"));
```

*One line. Create a read stream for a file that does not exist. Connect it with dot pipe to a write stream for out dot txt. No try and catch. No error handler. This is exactly what beginner tutorials show.*

**CLICK** *That is the whole argument for pipeline. Same error. One survives, one crashes.*

*Notice another detail. The write stream created an empty out dot txt file before the failure. That is a leftover from the stream that was never closed. Pipeline would have cleaned that up.*

---

**ALSO ON THE SLIDE** (terminal or output; it appears after the clicks, so do not read it before the room has had a chance to guess):

```text
$ node upper.js nope.txt
pipeline failed: ENOENT
```

## SLIDE 20 · "Should the JSON store stream?"

*A question. Should the JSON store stream?*

**CLICK** *Nope.*

**CLICK** *The file is small, and JSON dot parse needs all of it. Streams are for data that is large or never ends.*

## SLIDE 21 · Saying no is half of teaching it

*Stream it: large data, or data with no known end. Logs, exports, uploads.*

*Read it whole: the project's JSON store. Small, and JSON dot parse needs all of it.*

**CLICK** *One question to ask before you choose: how big could this get?*

**DEEP DIVE · IF TIME** *Why can JSON not be parsed in pieces?*

*A JSON document is only valid when it is complete. If you have the first half of a file, you cannot build an object from it, because the closing brackets are missing. So JSON dot parse needs the whole text. A file with a few hundred books is tiny, a few kilobytes, so reading it whole is perfectly fine. And it is simpler. A tool that is more complicated than needed is the wrong tool.*

---

## SLIDE 22 · Build it so it can be checked

*Now, your project's storage. Build it so it can be checked.*

**CLICK** *The path is an argument. Not hard-coded.*

**CLICK** *Three cases, checked on a temporary file: a round trip, a missing file, and broken JSON.*

**CLICK** *Never your real data.*

**DEEP DIVE · CORE** *Why is the path an argument?*

*Imagine store dot js has the path data slash books dot json written inside it. To check the store, you must run it against your real data file. You might damage your data, and the check gives different answers every time, because the file changes. If instead the path is a parameter, a check can pass a path to a temporary file, and nothing real is touched.*

*This is a design habit: make things so they can be checked. It costs nothing now. And in session nine it is exactly what makes real automatic tests easy.*

## SLIDE 23 · store.js

**EXPLAIN THE CODE**

**FULL VERSION, for your notes only.** The slide shows just the essential part, which is the block above.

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

*Imports: make dir, read file, write file, and path.*

*Create store is an exported function. It takes one argument: the file path. It returns an object with two methods. This pattern, a function that builds and returns an object, is called a factory.*

*The first method, read all. It is async. Inside, a try block reads the file as text, and parses it with JSON dot parse, and returns the result. If anything goes wrong, the catch block runs, and I look at what kind of error it is.*

*If the error code is E N O E N T, the file does not exist yet. That is not a real problem: it means there is no data yet. So I return an empty array.*

*If the error is a SyntaxError, then the file exists but its content is not valid JSON. I throw a new, friendlier error that names the file. Instance of checks whether the error was created by the SyntaxError class.*

*Any other error, like permission denied, I do not understand, so I throw it again with a bare throw err. Never swallow errors you do not understand.*

*The second method, write all. It takes the items. First it makes the folder where the file should live. Path dot dirname gives the folder part of the path. Recursive true creates parent folders too and does not mind if it already exists. Then write file saves the content: JSON dot stringify of items, with null and two, indented with two spaces.*

*So the store is whole-file on purpose: read all the items, change them in memory, write all the items back.*

*Point at three things. One: the path comes in as an argument. Two: a missing file means an empty list. Three: broken JSON becomes a readable message, not a bare syntax error.*

**CLICK** *It is whole-file on purpose. It is your project's storage until session seven.*

*Both files live in the src folder, so session five can convert the whole folder at once.*

## SLIDE 24 · Check it by hand

**EXPLAIN THE CODE**

**FULL VERSION, for your notes only.** The slide shows just the essential part, which is the block above.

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

*New things at the top: tmpdir from node colon os. It returns the path of the operating system's temporary folder, a place for files that can be thrown away. And mkdtemp, which creates a brand new folder with a random name, starting with the prefix I give. So I get a unique temporary folder every time I run the check. Nothing from a previous run is left in it.*

*Case one, a round trip. I create a store pointing at books dot json inside the temp folder. I write one book. Then I read all, and print. If the store works, I get back the same book.*

*Case two, a missing file. I create a store for a file that does not exist, and call read all. It should return an empty array, not crash.*

*Case three, broken JSON. I write a file whose content is not valid JSON, the text open curly bracket, not json. Then I try to read it inside a try and catch. The store should throw the friendly error, and I print its message.*

*So three situations: normal, nothing there yet, and corrupted. A good check covers the cases that can go wrong, not only the happy one.*

**CLICK** *Everything lives in a temporary folder, so running it twice gives the same answer.*

*This is the manual version of what session nine automates.*

## SLIDE 25 · linecount.js (for your reference)

**THE CODE ON THE SLIDE** (exactly what the slide shows; read it from here, then explain it):

*(this code is on slide 25 of the deck)*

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

*This is the homework utility. Do not show it before they try. This slide is for you, to have the answer.*

*It reads a file as a stream with read line, counts lines, and counts lines that contain a word. A missing path prints cannot read, E N O E N T, and exits with code one.*

*A chunk can end in the middle of a line, which is why we use read line, and never split on a newline by hand.*

**DEEP DIVE · IF TIME** *How does readline help?*

*Read line takes a stream of bytes and gives you complete lines, one at a time. It remembers the half-line at the end of each chunk, and joins it with the start of the next chunk. You get whole lines, always. The option crlf delay infinity makes it treat the Windows line ending, carriage return plus newline, as one line break, not two. Without that option, files created on Windows can give strange results.*

---

---

# SHOW THE REST AFTER THE CODING SESSION

*Stop here. Go to Part 2, the coding session. When the demonstrations are done, come back and show the slides below.*

## SLIDE 27 · Three parts

*Your homework. About an hour. Three parts.*

*Twenty-five minutes: store dot js for your subject, over data slash your subject dot json, and src slash try store dot js with the three cases on a temporary path.*

*Thirty minutes: src slash linecount dot js. A file and an optional word. Read it as a stream. Print the total lines, and how many contain the word. A missing path prints one readable line and exits with code one. Use a library for the line splitting.*

*Five minutes: a project brief in your homework thread, starting with S3. Say which CS534 project this API is for, which two resources it will store, those are nouns, and the fields of the main one.*

**CLICK** *Post the brief before Thursday. Session four builds on it.*

*Remember: your university courses come first. This homework is extra. If you have a deadline, message me and we will make it smaller.*

## SLIDE 28 · Homework (the checklist)

**CLICK** four times, one item each.

*Store and try store, three cases on a temp path. Line count, read as a stream, never read file. A missing path: one readable line, exit code one. Post a brief as S3, two resources, and the main one's fields.*

**CLICK** *This is what done looks like.*

## SLIDE 29 · Six myths, busted

**CLICK** six times.

*Try and catch catches my async call: only with await. Current directory is where my script lives: no, it is where you ran the command. I can write an object to a file: you get object Object. Dot pipe is fine: use pipeline. I will split chunks on a newline: use read line. Pipeline needs no await: it returns early.*

## SLIDE 30 · Checkpoint

*You made it. Session three is done.*

*Push your store and line count, and post your brief in the homework channel as S3.*

*Next: HTTP from scratch. The session where your server finally talks to the browser. Thank you.*

---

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

