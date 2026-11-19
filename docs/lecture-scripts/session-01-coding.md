# Session 1 coding session: What Node.js Actually Is, and How a Project Is Put Together

**Part 2 of session 1. You do this after the presentation ([session-01-presentation.md](session-01-presentation.md)).**

**Pinned sentence:** *JavaScript is a language. The runtime decides what it can touch.*

---

## What this part is

The presentation already explained the code on the slides. **You do not retype it.** This part is different: a set of small **live demonstrations** that you build from an empty folder, to *show* what you just explained. Each demo is a tiny program with one clear point.

**The most important rule of this part: never type in silence.** The code is typed in small **chunks**. Before each chunk you say *what you are about to write and why*, and while you type it you name every piece out loud. The italic text under each chunk is exactly that: words to say **while your fingers are typing**. Students learn by hearing the reason for each line at the moment they see it appear.

For every demo you get:

| You see | It means |
|---|---|
| **GOAL** | The one thing this demo proves. Say it before you type. |
| **TYPE chunk N** | Code to type, one small piece at a time. Type it, do not paste it. |
| **SAY WHILE TYPING** | Italic words for that chunk. Say them as the code appears. |
| **RUN** | The command to run. |
| **YOU SEE** | What should appear. Your numbers will differ where marked. |
| **EXPLAIN THE RESULT** | What to say after the output appears. |
| **ASK THE ROOM** | A question that makes students think before you run. |
| **IF A STUDENT ASKS** | A ready answer. |

**Time.** Each demo takes 4 to 7 minutes, because you are talking while you type. Do as many as you have time for. The **core** demos are marked.

**Windows note.** Every command works in PowerShell too. Where a command differs, it is shown.

## Before the coding session

- [ ] VS Code open on a new empty folder called `session-01-demos`. Terminal open at the bottom. Font size large.
- [ ] Inside the folder, create `package.json` with `{ "type": "module" }` (so `import` works).
- [ ] The finished copies of these demos are in `docs/lecture-scripts/labs/session-01` if you get lost.

## The demos

| # | Demo | Proves | Core |
|---|---|---|---|
| 1 | The machine | Node can see the computer it runs on | yes |
| 2 | File powers | Node can create, read, and delete real files | yes |
| 3 | Arguments are text | `process.argv` gives strings, so `"10" + "20"` is `"1020"` | yes |
| 4 | Two pipes | Errors and results travel on different channels | yes |
| 5 | Exit codes | A program tells the system if it succeeded | yes |
| 6 | Modules | Named exports, default exports, and where a file lives | yes |
| 7 | Environment | Settings come from outside the code, as text | yes |
| 8 | The npm registry | Packages, versions, and what a dependency really is | optional |

---

## Demo 1 · The machine

**GOAL:** *Show that Node can see the computer: the operating system, the processor, the memory. A browser page cannot.*

**VS CODE** Create `machine.js`.

**THE FINISHED FILE `machine.js`.** This is where we are going. Keep it open in your notes. Do not read it aloud: the chunks below build it in order.

```js
import os from "node:os";

console.log("Operating system:", process.platform);
console.log("Processor type:  ", process.arch);
console.log("Node version:    ", process.version);
console.log("Running in:      ", process.cwd());
console.log("Process id:      ", process.pid);
console.log("CPU cores:       ", os.cpus().length);
console.log("Total memory:    ", Math.round(os.totalmem() / 1024 ** 3), "GB");
console.log("Computer name:   ", os.hostname());
console.log("Home folder:     ", os.homedir());
```

**TYPE chunk 1**

```js
import os from "node:os";
```

**SAY WHILE TYPING**

*I start with one import. Node has built-in modules, and the word node, colon, in front of the name tells Node: take this from yourself, not from the internet. This one is os, short for operating system. It lets my program ask the computer questions.*

**TYPE chunk 2**

```js
console.log("Operating system:", process.platform);
console.log("Processor type:  ", process.arch);
console.log("Node version:    ", process.version);
console.log("Running in:      ", process.cwd());
console.log("Process id:      ", process.pid);
```

**SAY WHILE TYPING**

*Now five lines that use the process object. Remember from the slides: process is a global that Node gives me, with no import. It describes this running program. I give each line a label, with spaces to line the columns up, so the output is easy to read.*

*Process dot platform: the operating system. Process dot arch: the processor type. Process dot version: which Node I am running. Process dot cwd: the current working directory, the folder I started from. And process dot pid: the number the operating system gave this running program.*

**TYPE chunk 3**

```js
console.log("CPU cores:       ", os.cpus().length);
console.log("Total memory:    ", Math.round(os.totalmem() / 1024 ** 3), "GB");
console.log("Computer name:   ", os.hostname());
console.log("Home folder:     ", os.homedir());
```

**SAY WHILE TYPING**

*Now four lines that use the os module. Os dot cpus returns a list with one entry for each processor core, so I print its length: the number of cores.*

*Os dot totalmem returns the memory in bytes, a huge number. I divide by one thousand twenty-four, three times: bytes to kilobytes to megabytes to gigabytes. In JavaScript the double star means to the power of, so one thousand twenty-four to the power of three. Math dot round makes the answer a whole number.*

*Os dot hostname is the name of the computer. Os dot homedir is the home folder of the current user.*

**ASK THE ROOM** *Before I run it: which of these lines do you think a web page in a browser could print?* Wait. (Answer: none of them.)

**RUN**

```
node machine.js
```

**YOU SEE** (your values will differ)

```
Operating system: win32
Processor type:   x64
Node version:     v26.13.0
Running in:       C:\Users\HP\...
Process id:       41980
CPU cores:        12
Total memory:     16 GB
Computer name:    George-HP-Pavilion-15
Home folder:      C:\Users\HP
```

**EXPLAIN THE RESULT**

*Everything the computer knows about itself, printed by nine lines of JavaScript. A browser page cannot see any of this. The runtime decides what the language can touch, and Node can touch the machine.*

**IF A STUDENT ASKS** *"Why does my output say win32 on 64-bit Windows?"*

*It is a historical name. Look at the arch line: x64 tells you it is a 64-bit processor.*

---

## Demo 2 · File powers

**GOAL:** *Show that Node can create, read, and delete real files on the disk.*

**VS CODE** Create `files-power.js`.

**THE FINISHED FILE `files-power.js`.** This is where we are going. Keep it open in your notes. Do not read it aloud: the chunks below build it in order.

```js
import { readFile, stat, unlink, writeFile } from "node:fs/promises";

await writeFile("hello.txt", "Hello from Node!\n");
console.log("1. written");

const text = await readFile("hello.txt", "utf-8");
console.log("2. read back:", JSON.stringify(text));

const info = await stat("hello.txt");
console.log("3. size in bytes:", info.size, "| is a file:", info.isFile());

await unlink("hello.txt");
console.log("4. deleted");
```

**TYPE chunk 1**

```js
import { readFile, stat, unlink, writeFile } from "node:fs/promises";
```

**SAY WHILE TYPING**

*This time I import from the file system module, fs. The slash promises part gives me the versions of the functions that work with await, which is the modern way. I take four functions by name, in curly brackets: write file, read file, stat, and unlink. Unlink is the word for delete. I will explain each one when I use it.*

**TYPE chunk 2**

```js
await writeFile("hello.txt", "Hello from Node!\n");
console.log("1. written");
```

**SAY WHILE TYPING**

*Step one: create a file. Write file takes the file name and the text to put inside. If the file does not exist, Node creates it. The backslash n at the end of the text is a new line character. It is invisible, but it is a real character, and we will see it in a moment.*

*I use await in front, because file work takes time, and await says: wait here until it is finished. We will study this properly in session two. Then a print, so we can see the step happened.*

**TYPE chunk 3**

```js
const text = await readFile("hello.txt", "utf-8");
console.log("2. read back:", JSON.stringify(text));
```

**SAY WHILE TYPING**

*Step two: read it back. Read file takes the name, and the second argument, utf-8, tells Node: give me text. Without it, I would get raw bytes.*

*When I print it, I wrap it in JSON dot stringify. That prints the text with quotes and shows invisible characters, so the new line will appear as backslash n instead of just moving to the next line.*

**TYPE chunk 4**

```js
const info = await stat("hello.txt");
console.log("3. size in bytes:", info.size, "| is a file:", info.isFile());
```

**SAY WHILE TYPING**

*Step three: stat. It returns facts about a file without reading it. I print two of them: the size in bytes, and whether it is a file, not a folder.*

**TYPE chunk 5**

```js
await unlink("hello.txt");
console.log("4. deleted");
```

**SAY WHILE TYPING**

*Step four: unlink, which deletes the file. Four steps, four lines of output. Run it.*

**RUN**

```
node files-power.js
```

**YOU SEE**

```
1. written
2. read back: "Hello from Node!\n"
3. size in bytes: 17 | is a file: true
4. deleted
```

**EXPLAIN THE RESULT**

*Look at line two: the backslash n is visible, thanks to JSON dot stringify. That is why the size is seventeen bytes: sixteen letters and spaces, plus the one new line.*

*Look in your folder: the file is gone. A program just created, read, inspected, and deleted a real file. A browser page is not allowed to do this. Same language, different powers. And this also means a bug can delete files. Power and responsibility.*

**TIP** To see the file exist for a moment, comment out the `unlink` lines, run it, and look in the folder. Then put them back.

---

## Demo 3 · Arguments are text

**GOAL:** *Show the most common beginner surprise: everything in `process.argv` is a string, so `"10" + "20"` is `"1020"`.*

**VS CODE** Create `sum.js`.

**THE FINISHED FILE `sum.js`.** This is where we are going. Keep it open in your notes. Do not read it aloud: the chunks below build it in order.

```js
const args = process.argv.slice(2);

console.log("The arguments are:", args);
console.log("Glued together:", args[0] + args[1]);

const numbers = args.map(Number);
const total = numbers.reduce((sum, n) => sum + n, 0);
console.log("Added as numbers:", total);
```

**TYPE chunk 1**

```js
const args = process.argv.slice(2);
console.log("The arguments are:", args);
```

**SAY WHILE TYPING**

*Process dot argv is a list of everything typed on the command line. The first item is the path to Node itself. The second is the path to my script. So the arguments I care about start at index two. Dot slice of two cuts off those first two items, and the rest goes into args. Then I print the list, so we see exactly what is inside.*

**TYPE chunk 2**

```js
console.log("Glued together:", args[0] + args[1]);
```

**SAY WHILE TYPING**

*Now a test. I add the first two arguments with a plus. If I type ten and twenty, what do you expect? Hold that thought.*

**ASK THE ROOM** *If I run this with ten, twenty, and thirty, what does the second line print?* Wait for guesses.

**TYPE chunk 3**

```js
const numbers = args.map(Number);
const total = numbers.reduce((sum, n) => sum + n, 0);
console.log("Added as numbers:", total);
```

**SAY WHILE TYPING**

*The fix: convert to real numbers. Args dot map of Number applies the Number function to each item and gives me a new list of numbers.*

*Then reduce, which folds a list into one value. It starts with zero. For each number n, it computes sum plus n, and that becomes the new sum. The final value is the total. I print it.*

**RUN**

```
node sum.js 10 20 30
```

**YOU SEE**

```
The arguments are: [ '10', '20', '30' ]
Glued together: 1020
Added as numbers: 60
```

**EXPLAIN THE RESULT**

*The quotes around ten, twenty, and thirty on the first line show they are strings, not numbers. That is why the plus glued them: ten twenty, one zero two zero. After Number, I get the real total, sixty.*

*Lesson: when something comes from outside the program, a command line, a file, an environment variable, a request, it is text. Convert it, and check it.*

**TRY** Run it with `node sum.js 10 abc 5`. The `abc` becomes `NaN`, and the total is `NaN`. Say: *Not a number. It spreads through every calculation. Later we will check inputs and answer with an error instead.*

---

## Demo 4 · Two pipes

**GOAL:** *Show that console.log and console.error use different channels, so you can separate results from errors.*

**VS CODE** Create `two-pipes.js`.

**TYPE**

```js
console.log("normal message 1");
console.error("PROBLEM message 1");
console.log("normal message 2");
console.error("PROBLEM message 2");
```

**SAY WHILE TYPING**

*Four lines, alternating. Two use console dot log, and two use console dot error, and I label the second kind PROBLEM so we can tell them apart on the screen. As I type, notice: they look almost the same. The difference is invisible, until I show it.*

**RUN** (first the normal way)

```
node two-pipes.js
```

**YOU SEE** all four lines on the screen, mixed together.

*All four appear, in order. Nothing special. Now watch what happens when I redirect.*

**RUN** (now send the normal channel into a file)

```
node two-pipes.js > out.txt
```

**SAY WHILE TYPING**

*The greater-than sign means: take the normal output and put it into a file called out dot txt, instead of the screen.*

**YOU SEE** only the two PROBLEM lines on the screen.

**RUN** (look at the file)

```
cat out.txt
```

(On PowerShell: `Get-Content out.txt`.)

**YOU SEE**

```
normal message 1
normal message 2
```

**EXPLAIN THE RESULT**

*Only the console dot log lines went into the file. The error lines still came to the screen, because the redirect only caught the normal channel, called standard output. Errors travel on a second channel, standard error.*

*This is why we use console dot error for errors. In real life, a program's results go to a file or to another program, and the errors stay visible to the human.*

---

## Demo 5 · Exit codes

**GOAL:** *Show that a program tells the operating system whether it succeeded, with a number.*

**VS CODE** Create `exit-code.js`.

**THE FINISHED FILE `exit-code.js`.** This is where we are going. Keep it open in your notes. Do not read it aloud: the chunks below build it in order.

```js
const code = Number(process.argv[2] ?? 0);
console.log("About to exit with code", code);
process.exit(code);
```

**TYPE chunk 1**

```js
const code = Number(process.argv[2] ?? 0);
```

**SAY WHILE TYPING**

*I read the first argument I get from the command line: process dot argv at index two. The two question marks mean: if it is missing, use zero instead. And Number converts the text into a number, because we learned that arguments are strings. The result goes into the variable code.*

**TYPE chunk 2**

```js
console.log("About to exit with code", code);
process.exit(code);
```

**SAY WHILE TYPING**

*I print what I am about to do. Then process dot exit stops the program immediately and hands that number to the operating system. That number is the exit code.*

**RUN**

```
node exit-code.js 0
```

Then the exit code. macOS and Linux: `echo $?`. PowerShell: `echo $LASTEXITCODE`.

**YOU SEE** `0`.

**RUN**

```
node exit-code.js 7
```

Then the exit code again.

**YOU SEE** `7`.

**EXPLAIN THE RESULT**

*After each run I asked the shell for the exit code. Zero came back as zero. Seven came back as seven.*

*Zero means success. Any other number means failure. Which number means what is up to the program. Tools like deployment systems and test runners check this number. If a program prints "all good" but exits with a failure code, the tools treat it as failed. The number is the truth.*

**TRY** Run `node exit-code.js` with no argument: exit code zero, because of the default.

---

## Demo 6 · Modules

**GOAL:** *Show named exports, a default export, and how a file knows where it lives.*

**VS CODE** Create `math.js`.

**THE FINISHED FILE `math.js`.** This is where we are going. Keep it open in your notes. Do not read it aloud: the chunks below build it in order.

```js
export const PI = 3.14159;
export function circleArea(radius) {
  return PI * radius ** 2;
}
export default function double(n) {
  return n * 2;
}
```

**TYPE chunk 1**

```js
export const PI = 3.14159;
```

**SAY WHILE TYPING**

*In this file I am building a small library. By default, everything in a file is private. The word export in front of a thing makes it available to other files. PI is a constant, and I export it. This is a named export: other files must ask for it by its name.*

**TYPE chunk 2**

```js
export function circleArea(radius) {
  return PI * radius ** 2;
}
```

**SAY WHILE TYPING**

*A second named export: a function that takes a radius and returns the area of a circle. The double star means to the power of, so radius squared, times PI. Notice it uses the PI above, in the same file. No import needed.*

**TYPE chunk 3**

```js
export default function double(n) {
  return n * 2;
}
```

**SAY WHILE TYPING**

*And a third thing, with export default. A file can have only one default export. The difference: the importer does not need the exact name, and may call it whatever it wants.*

**VS CODE** Create `main.js`.

**THE FINISHED FILE `main.js`.** This is where we are going. Keep it open in your notes. Do not read it aloud: the chunks below build it in order.

```js
import double, { PI, circleArea } from "./math.js";

console.log("PI:", PI);
console.log("Area of a circle with radius 2:", circleArea(2));
console.log("Double of 21:", double(21));
console.log("This file is in:", import.meta.dirname);
console.log("This file is:", import.meta.filename);
```

**TYPE chunk 4**

```js
import double, { PI, circleArea } from "./math.js";
```

**SAY WHILE TYPING**

*Now another file that uses the first. The import line has two parts. The default one, double, goes outside the curly brackets. The named ones, PI and circleArea, go inside them, and the names must match exactly.*

*The path starts with dot slash, which means: in this same folder. And I must write the extension, dot js. In ES modules, the extension is required.*

**TYPE chunk 5**

```js
console.log("PI:", PI);
console.log("Area of a circle with radius 2:", circleArea(2));
console.log("Double of 21:", double(21));
```

**SAY WHILE TYPING**

*I use all three things: print PI, call circleArea with two, and call double with twenty-one. Four times three point one four is about twelve point five six, and twice twenty-one is forty-two.*

**TYPE chunk 6**

```js
console.log("This file is in:", import.meta.dirname);
console.log("This file is:", import.meta.filename);
```

**SAY WHILE TYPING**

*Last, two special values. Import dot meta dot dirname is the folder this file lives in, and import dot meta dot filename is the full path of this file. They do not depend on where I ran the command from. We use them in session three to build file paths safely.*

**RUN**

```
node main.js
```

**YOU SEE**

```
PI: 3.14159
Area of a circle with radius 2: 12.56636
Double of 21: 42
This file is in: C:\...\session-01-demos
This file is: C:\...\session-01-demos\main.js
```

**EXPLAIN THE RESULT**

*All three things crossed from one file to the other. This is how every Node project is built: many small files, each exporting what others need.*

**TRY** Remove `export` from `PI` and run again: Node says it does not provide an export named PI. Put it back. Say: *Only what you export can be imported. Everything else stays private to its file.*

---

## Demo 7 · Environment

**GOAL:** *Show that settings come from outside the program, always as text, and that a `.env` file supplies them.*

**VS CODE** Create `env-demo.js`.

**THE FINISHED FILE `env-demo.js`.** This is where we are going. Keep it open in your notes. Do not read it aloud: the chunks below build it in order.

```js
const port = process.env.PORT;
console.log("PORT is:", port, "| its type is:", typeof port);

const portNumber = Number(process.env.PORT ?? 3000);
console.log("As a number with a default:", portNumber, "| type:", typeof portNumber);

console.log("GREETING:", process.env.GREETING ?? "(not set)");
console.log("Number of variables in the environment:", Object.keys(process.env).length);
```

**TYPE chunk 1**

```js
const port = process.env.PORT;
console.log("PORT is:", port, "| its type is:", typeof port);
```

**SAY WHILE TYPING**

*Process dot env is an object with every environment variable of this program. Environment variables are settings that live outside the code. I read the one called PORT and print it, with its type. Typeof tells me what kind of value it is. Right now, I have set nothing, so I expect it to be undefined.*

**TYPE chunk 2**

```js
const portNumber = Number(process.env.PORT ?? 3000);
console.log("As a number with a default:", portNumber, "| type:", typeof portNumber);
```

**SAY WHILE TYPING**

*This is the pattern we will use all series. Read the variable. Two question marks: if it is undefined, use three thousand instead. Number converts the text into a number. The result is always a number, and it always has a value.*

**TYPE chunk 3**

```js
console.log("GREETING:", process.env.GREETING ?? "(not set)");
console.log("Number of variables in the environment:", Object.keys(process.env).length);
```

**SAY WHILE TYPING**

*A second variable, GREETING, with a default message. And a count: Object dot keys lists the names, and length counts them. Notice I print only the count, not the whole object. The environment can hold secrets, so we never print all of it.*

**RUN** (first, with nothing set)

```
node env-demo.js
```

**YOU SEE**

```
PORT is: undefined | its type is: undefined
As a number with a default: 3000 | type: number
GREETING: (not set)
Number of variables in the environment: 105
```

(The last number will differ on your computer.)

**SAY**

*Nothing is set. PORT is undefined, and the default saved us: three thousand. Now I give the program some settings, without touching the code.*

**VS CODE** Create `.env`.

**TYPE**

```
GREETING=Hi
PORT=4000
```

**SAY WHILE TYPING**

*A dot env file is just names and values, one per line, with an equals sign. No quotes, no spaces around the equals sign.*

**RUN**

```
node --env-file=.env env-demo.js
```

**YOU SEE**

```
PORT is: 4000 | its type is: string
As a number with a default: 4000 | type: number
GREETING: Hi
Number of variables in the environment: 107
```

**EXPLAIN THE RESULT**

*Node read the file before the program started and put the variables into process dot env. Now PORT is four thousand, and its type is string: the value came from outside, so it is text. After Number, it is a number. The count went up by two: my two variables joined the other hundred or so that the system already provides.*

*The code did not change. Only the environment changed. That is the point: the same program behaves differently in different places, with no edits.*

**IF A STUDENT ASKS** *"Is it safe to print all of process.env?"*

*No. It can contain secrets, like keys and tokens. Never print it all in a program that others can see. We only printed the count.*

---

## Demo 8 · The npm registry (optional)

**GOAL:** *Show that a package is just code somebody published, with versions, and that your project depends on a whole tree of them.*

**SAY BEFORE YOU TYPE**

*This one is commands, not code. I will say what each command does as I type it.*

**RUN** (in a folder with a `package.json`)

```
npm view chalk version
```

**SAY WHILE TYPING**

*Npm view asks the registry about a package without installing anything. Chalk is a small, popular package. I ask for the field called version: the latest published version.*

```
npm view chalk dist.tarball
```

**SAY WHILE TYPING**

*Now the field dist dot tarball: the address of the actual file npm downloads. A package is a compressed archive of code on a server. That is all.*

```
npm view chalk dependencies
```

**SAY WHILE TYPING**

*And its dependencies: what chalk itself needs. Possibly nothing.*

```
npm install chalk express
npm ls
```

**SAY WHILE TYPING**

*I install two packages. Then npm ls prints the dependency tree: my project on top, then chalk and express, and under express a long list of the packages it needs.*

**YOU SEE** a tree: your project at the top, then `chalk` and `express`, and under `express` a long list.

**EXPLAIN THE RESULT**

*I asked for two packages, and I now have a large family in node modules. Express brings dozens of others, and they bring more. That is what I meant in the presentation: every dependency is a decision. You are not only trusting chalk and express. You are trusting everything under them.*

**RUN** (clean up)

```
npm uninstall chalk express
```

---

## After the demos

- [ ] Delete the demo files if you do not want them in the repository. The project students build is the `info` project from the homework, not these demos.
- [ ] Go back to the deck and show the homework and checkpoint slides (slides 28 to 32). The words are at the end of the presentation script.

## If it goes wrong

| Problem | What to do |
|---|---|
| `Cannot use import statement outside a module` | `package.json` is missing `"type": "module"`. Add it. |
| `Cannot find module` | A typo in the file name, or you are in the wrong folder. Check with `pwd` (or `cd`). |
| `node --env-file` says not found | The `.env` file is not in the folder you are running from. |
| Output looks different | *"Your numbers will be different. The shape is what matters."* |
| You blank | *"Let me read the next point from my notes."* |
