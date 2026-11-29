# Session 1 presentation script: What Node.js Actually Is, and How a Project Is Put Together

**Tuesday 17 November, 20:00 · up to 90 minutes · the deck: `presentations/sessions/01-what-nodejs-actually-is`**
**Pinned sentence:** *JavaScript is a language. The runtime decides what it can touch.*

**This is Part 1: the presentation.** You only explain. You show the slides, and where a slide has code, you explain what the code does. You type nothing. The live coding demonstrations come later, in Part 2: [session-01-coding.md](session-01-coding.md).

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

**Order of the day.** 1. Present slides 1 to 27. 2. Do the coding session (Part 2). 3. Finish with slides 28 to 32 (homework, checkpoint).

**Time.** The presentation has no fixed length. With the deep dives it takes roughly 45 to 60 minutes. Drop every **IF TIME** block when you are behind.

## Before the presentation

- [ ] Deck open: `cd presentations`, then `node scripts/run.mjs dev 1`, open the address it prints, press **F** for full screen.
- [ ] Discord: voice channel joined, screen share working, text channel open on a second screen.

## The slides in this part

| Slide | Topic |
|---|---|
| 1 | Cover |
| 2 | What we'll do |
| 3 | What this is |
| 4 | Is JavaScript a browser feature? |
| 5 | Same language, different powers |
| 6 | What's inside Node? |
| 7 | V8 only runs JavaScript |
| 8 | Engines and runtimes |
| 9 | What changes on a server |
| 10 | Predict the output |
| 11 | The same three lines, two places |
| 12 | Ask Node for a document |
| 13 | The whole stack, the REPL |
| 14 | Arguments live in argv |
| 15 | process.argv in practice |
| 16 | Two pipes, one screen |
| 17 | Exit codes and two pipes |
| 18 | Two module styles |
| 19 | Make it a project |
| 20 | What's in package.json |
| 21 | Two module errors |
| 22 | What goes into Git |
| 23 | A package, and what appears |
| 24 | Settings live in the environment |
| 25 | Settings, and what stays out of Git |
| 26 | Is a package for a three-line function a good trade? |
| 27 | Every package is a decision |
| 28 | The usual mistakes |
| 29 | the info project |
| 30 | What done looks like |
| 31 | Six myths, busted |
| 32 | You made it! Session 1 ✓ |

---

## SLIDE 1 · Cover

**ON THE SLIDE**

- Node.js · JavaScript on the server
- Session 1
- What Node.js Actually Is, and How a Proje
- Tue 17 Nov · 20:00
- CS534 · optional workshop

*Welcome, everyone! This is session one of the Node dot JS workshop. It is optional, it sits next to CS five thirty-four, and today we start from the very beginning.*

**CLICK**

Appears:

- What Node.js Actually Is, and How a Project Is Pu
- JavaScript is a language. The runtime decides what it can touch.

*One sentence for the whole day: JavaScript is a language, and the runtime decides what it can touch. We will keep coming back to it. If you remember only this, today worked.*

## SLIDE 2 · What we'll do

**ON THE SLIDE**

Jessie's speech bubble: “Hi! I am Jessie.”

*Hi! I am Jessie, and I will be with you for all ten sessions. Here is today's plan.*

**CLICK**

Appears:

- 1
- Engine vs runtime
- what V8 is, and what Node adds

Jessie's speech bubble: “First: what is inside Node?”

*First we open Node and look inside. What is it made of?*

**CLICK**

Appears:

- 2
- What disappears, what appears
- no window, but a filesystem

Jessie's speech bubble: “Then: what changes on a server.”

*Then we see what changes when JavaScript moves from the browser to a server. Some things disappear, and some new things appear.*

**CLICK**

Appears:

- 3
- Meet process
- argv, exit codes, stdout vs stderr

Jessie's speech bubble: “Then: meet process.”

*Then we meet one object called process, which is how your program talks to the outside world.*

**CLICK**

Appears:

- 4
- How a project is put together
- modules, package.json , .env

Jessie's speech bubble: “Then: how a project is put together.”

*Then how a real project is organised: files, packages, settings.*

**CLICK**

Appears:

- 5
- Homework: the info project
- your first real npm project

Jessie's speech bubble: “And your first npm project!”

*And the homework: your first real project, which you will keep growing for ten sessions.*

## SLIDE 3 · What this is

**ON THE SLIDE**

- Ten optional sessions of up to ninety minutes. No grades, no attendance, no effect on CS534.
- By session 10 you will have a working, tested API with login , on GitHub, that you can explain.
- Two voice channels: this one for sessions, and Collab Room for working together any time. I am not in Collab Room.

*First, what this workshop is, and what it is not. There are no grades, no attendance and no effect on CS five thirty-four. By the end you will have a small but working API with login, on GitHub, that you can explain to someone. That is the goal: not a certificate, but something you built and understand.*

*Two voice channels exist. This one is for sessions. Collab Room is for working together at any time, and I am not there, so you can ask each other freely.*

**CLICK**

Appears:

- Your university courses come first. CS534 has no homework, so the homework here is extra work on top. Your other subjects do have deadlines and exams: if you have to choose, choose them.

*And please hear this clearly. Your university courses come first. CS five thirty-four has no homework, so what we assign here is extra, on top of everything else. Your other subjects have deadlines and exams. If you have to choose between them and this, choose them. Nobody here will think less of you.*

**CLICK**

Appears:

- Environment check right now: node -v , npm -v , git --version . Anyone broken gets paired up.

*Now, right now, an environment check. Open a terminal and run three small commands to see whether Node, npm and Git are installed. If anything fails, say so, and we will pair you up. It is much better to find out now than at midnight.*

## SLIDE 4 · Is JavaScript a browser feature?

**ON THE SLIDE**

Jessie's speech bubble: “Hmm... is it?”

*Let us start with a question. Is JavaScript a browser feature?*

**ASK** *Type yes or no in the chat.* Wait.

**CLICK**

Appears:

- Nope.

Jessie's speech bubble: “Nope!”

*No.*

**CLICK**

Appears:

- It never was. Node gives the same language a different set of powers.

Jessie's speech bubble: “Told you so!”

*JavaScript was born inside the browser, so it feels like part of it. But it is just a language, a set of rules. Node takes the same language and puts it in a different environment, with different tools.*

## SLIDE 5 · Same language, different powers

**ON THE SLIDE**

- Browser
- Your code is a guest on a stranger’s machine , sandboxed accordingly. A page, a window, the DOM.
- Server (Node)
- Your code owns the machine . A filesystem, arguments, environment variables, a socket you listen on.

*Look at the difference between the two worlds. In the browser, your code is a guest. The browser lets it draw a page, react to clicks, store a little data, and nothing more, because the user did not trust you. In Node, your code is the owner of the machine. It can read any file the user can read, open a network port, and see the environment it was started in.*

*Same grammar, very different power. That is why this is more than a technical detail, and it is also why a bug on a server can be much more serious than a bug on a page.*

**CLICK**

Appears:

- Same language, different standard library, different threat model . Pinned sentence: JavaScript is a language; the runtime decides what it can touch.

*So the language is the same, the standard library is different, and the risks are different. Here is the sentence again: JavaScript is a language, and the runtime decides what it can touch.*

## SLIDE 6 · What's inside Node?

**ON THE SLIDE**

Jessie's speech bubble: “Let us build it up.”

*Let us look inside Node. I will build it up in layers, because the layers explain a lot of the surprises you will meet later.*

**CLICK**

Appears:

- V8 engine
- parses & runs JavaScript

Jessie's speech bubble: “V8 first.”

*The first layer is V8, the engine from Chrome. It knows how to read JavaScript and run it. Fast, but it knows nothing about files, networks or the keyboard.*

**CLICK**

Appears:

- libuv
- event loop · thread pool · sockets

Jessie's speech bubble: “Then libuv.”

*The second layer is libuv. It is what lets Node wait for things without freezing: the event loop, the thread pool, network sockets. This is the subject of Thursday.*

**CLICK**

Appears:

- Node APIs
- fs · http · process · path
- RUNTIME
- = Node.js: an engine plus the outside world

Jessie's speech bubble: “Then the Node APIs.”

*The third layer is the Node APIs: the built-in modules for files, servers, paths, and the process object. This is the layer you will use every day. All three together make the runtime.*

**CLICK**

Appears:

- console.log("hi")

Jessie's speech bubble: “Your code runs through all of it.”

*And your code sits on top. When you run a single console dot log, it travels through all of these layers.*

## SLIDE 7 · V8 only runs JavaScript

**ON THE SLIDE**

- An engine parses and executes JavaScript. That is all it does.
- It cannot open a file or listen on a port. It has no concept that such things exist.
- A runtime wraps an engine and hands it the outside world.
- Node is V8 plus libuv (the event loop and I/O), plus the Node APIs. We come back to libuv on Thursday.

*An engine is simpler than people think. It takes JavaScript text, understands it, and runs it. That is all. It cannot open a file because it does not even know files exist. A runtime is the thing that wraps the engine and gives it a world to act on.*

*So whenever you hear "Node is V8", you can correct it gently: V8 is one part inside Node. Node adds the world around it.*

**CLICK**

Appears:

- "V8 is Node" is wrong: they are different things, and one contains the other. Worth correcting every time.

*It is a small correction but an important one, and it saves you from confusion later, for example when someone asks why Chrome and Node are different even though both use V8.*

## SLIDE 8 · Engines and runtimes

**ON THE SLIDE**

Jessie's speech bubble: “Engines first...”

*Why am I telling you this? Because the engine and the runtime are separate choices. The same engine can live in different runtimes, and that explains a lot about the JavaScript world. Let me show you who uses which.*

**CLICK**

Appears:

- V8
- ▶▶▶
- Chrome
- Node.js
- Deno

Jessie's speech bubble: “V8 runs Chrome, Node and Deno.”

*V8 powers Chrome and Node, and a newer runtime called Deno.*

**CLICK**

Appears:

- SpiderMonkey
- Firefox

Jessie's speech bubble: “Firefox runs SpiderMonkey.”

*Firefox uses a different engine, SpiderMonkey.*

**CLICK**

Appears:

- JavaScriptCore
- Safari
- Bun
- Newer isn't better just for being newer.

Jessie's speech bubble: “Bun uses JavaScriptCore!”

*Safari uses JavaScriptCore, and so does a newer runtime called Bun. And one note on the slide I agree with: newer is not automatically better. We use Node because it is mature and used everywhere.*

## SLIDE 9 · What changes on a server

**ON THE SLIDE**

- In the browser
- document
- window
- the DOM
- alert()
- localStorage
- ▶
- On a server

Jessie's speech bubble: “What does a server lose?”

*So what actually changes when we move from the browser to a server? On the left you see what the browser gives you: a page, a window, a way to store small things, a way to show pop-ups. All of it exists because there is a user looking at a screen.*

**CLICK**

Appears:

Jessie's speech bubble: “Goodbye, window!”

*On a server, nobody is looking at a screen, so all of it disappears.*

**CLICK**

Appears:

- a filesystem
- process
- a socket to listen on
- Same language. Different powers. In the browser you're a guest in a sandbox; on the server you own the machine.

Jessie's speech bubble: “...and gains a filesystem.”

*And things appear that the browser never allowed: reading and writing files, information about your own running program, and a socket, which is a door that other programs can knock on. Same language, completely different powers.*

## SLIDE 10 · Predict the output

**ON THE SLIDE**

- three-lines.js

```js
console.log(typeof window);
console.log(typeof document);
console.log(typeof process);
```

- Browser
- Node
- this browser, live
- predict first

Jessie's speech bubble: “Predict first!”

*Let us test that with the smallest possible experiment. Three lines, each asking: does this exist here? Type of is a safe way to ask, because if a name does not exist, it does not crash, it just answers with the word undefined.*

**ASK** *Before I show you: what do you think each line prints in the browser? And in Node?* Wait.

**CLICK**

Appears:

- > object
- > object
- > undefined

Jessie's speech bubble: “A browser has a window, no process.”

*This is the real browser, running those lines right now. Window and document exist. Process does not. A browser has no idea what a process is.*

**CLICK**

Appears:

- node, recorded

Jessie's speech bubble: “Node has a process, no window.”

*And this is Node. It is the exact opposite. No window, no document, but a process. The same three lines gave opposite answers, and the only thing that changed is the runtime.*

## SLIDE 11 · The same three lines, two places

**ON THE SLIDE**

```js
// three.js
console.log(typeof window);
console.log(typeof document);
console.log(typeof process);
```

*The same experiment, but now as a file you can run yourself. This time I want you to notice the file name in the comment, because from now on we will run real files with Node.*

**CLICK**

Appears:

| Where | window | document | process |
|---|---|---|---|
| browser console | object | object | undefined |
| node three.js | undefined | undefined | object |

*Here is the result in one table. If you only remember one thing from this slide: the browser has window and document, Node has process, and they never overlap.*

**CLICK**

Appears:

- The output difference is the entire session in one screen . Ask for predictions before pressing Enter.

*This table is the entire session in one screen. When you teach this to someone else, always ask for predictions before you press Enter.*

## SLIDE 12 · Ask Node for a document

**ON THE SLIDE**

- page.js

```text
$ node page.js
```

Jessie's speech bubble: “Run it...”

*Now let us ask Node for a document on purpose and see what failure looks like. Reading errors is a skill, and this is a good first one to practice.*

**CLICK**

Appears:

```text
$ node page.js

/home/nino/page.js:1
console.log(document)
            ^

ReferenceError: document is not defined
```

Jessie's speech bubble: “Whoa!”

*Here is the error. Read it from top to bottom, because that is the order of importance. First the place: the file and the line where it happened. Then a small arrow pointing at the exact word that caused it. Then the kind of error, reference error, and the reason, document is not defined. Never skip the place, because it tells you where to look.*

**CLICK**

Appears:

- This error is the whole lesson.
- There's no page. No window , no document . Nothing to draw on.

Jessie's speech bubble: “That is the lesson.”

*This error is the whole lesson. There is no page here. If you ever see this in your own code, it almost certainly means you wrote browser code that is running on a server.*

## SLIDE 13 · The whole stack, the REPL

**ON THE SLIDE**

```text
$ node -p "process.versions"        # point at v8 and uv
$ node                              # the REPL
> 2 + 2
4
> const add = (a, b) => a + b
> add(2, 3)
5
```

*Now let us look at the whole stack with one command, and then meet a tool you will use all the time. The first command prints the versions of everything inside Node. Look for two lines in the output: V8, the engine, and uv, which is libuv. You can see the layers we just drew, with their version numbers.*

*The second tool is the REPL. It is an interactive mode, like a calculator for JavaScript. You type a line, Node runs it and prints the result immediately. It is perfect for testing a small idea without creating a file. Notice that defining a function prints nothing, because a definition has no value, but calling it does.*

**CLICK**

Appears:

- Move the same code into add.js and run node add.js : a file, not a page .
- Install Node with a version manager ( fnm install --lts ), not the system package manager: you choose the version, and updates do not break other projects.

*Two tips. When an idea grows beyond a few lines, move it into a file and run the file. A file is how real programs are made. And install Node with a version manager rather than the system's package manager, because then you choose the version per project, and an update never breaks your other work.*

## SLIDE 14 · Arguments live in argv

**ON THE SLIDE**

- terminal
- $
- node
- info.js
- Nino
- ▼ process.argv
- [
- 0
- ...
- 1
- ...
- 2
- ...
- ]

Jessie's speech bubble: “node info.js Nino”

*Now the object I promised: process. Let me start with the simplest part of it, the arguments. When you run a program in the terminal, everything you type after the command is available to the program. The diagram shows a command with three words, and below it the list your program receives.*

**CLICK**

Appears:

- '/usr/bin/node'
- ← the Node binary

Jessie's speech bubble: “argv[0] is the binary.”

*The first item is the path of Node itself, because Node is the program that was started.*

**CLICK**

Appears:

- '/home/nino/info.js'
- ← your script

Jessie's speech bubble: “argv[1] is the script.”

*The second is the path of your script, because Node needs to know which file to run.*

**CLICK**

Appears:

- 'Nino'
- ← your arguments start here

Jessie's speech bubble: “argv[2] is YOUR argument!”

*And only the third item is what you typed after the file name. This is the most common beginner mistake in Node, so I will say it again: your own first argument is at index two, not index zero.*

## SLIDE 15 · process.argv in practice

**ON THE SLIDE**

```js
// info.js
console.log(process.argv);
```

```text
$ node info.js Nino
[ '/usr/bin/node', '/home/you/session-01/info.js', 'Nino' ]
```

*Here is the smallest program that proves it. One line prints the whole list. And below you see the result when we run it with the word Nino. Look at the three entries and match them to what we just discussed.*

**CLICK**

Appears:

- Index 0 is the Node binary, 1 is the script, your arguments start at 2 . Everyone hits this once.

*Everyone makes the index mistake once. Now you have seen it before it bites you.*

## SLIDE 16 · Two pipes, one screen

**ON THE SLIDE**

- your
- program
- stdout
- stderr
- terminal
- console.log("Hello, Nino!")
- console.error("no name given")
- Same screen, two different pipes. Errors belong on stderr , so scripts and shells can tell them apart.

Jessie's speech bubble: “Two pipes out of a program.”

*A program has two ways to speak to the terminal, and the diagram shows them as two pipes. One is for normal output, called stdout. The other is for errors, called stderr. On your screen they look the same, but to the system they are separate channels, and that is useful: you can save the results into a file, while the errors still appear on the screen for a human.*

**CLICK**

Appears:

- "Hello, Nino!"
- Hello, Nino!

Jessie's speech bubble: “console.log goes to stdout.”

*Console dot log writes to the normal pipe.*

**CLICK**

Appears:

- "no name given"
- no name given

Jessie's speech bubble: “console.error goes to stderr.”

*Console dot error writes to the error pipe. The message looks the same on the screen, but it travelled a different way.*

**CLICK**

Appears:

- process.exit(1) → echo $? prints 1

Jessie's speech bubble: “Exit code 1 means it failed.”

*And there is a third way a program communicates: its exit code. When a program stops, it returns a number to whoever started it. Zero means everything went well. Anything else means failure. You can read it in the terminal right after the run.*

## SLIDE 17 · Exit codes and two pipes

**ON THE SLIDE**

```js
const name = process.argv[2];

if (!name) {
  console.error("error: name required");     // stderr
  process.exit(1);                            // a non-zero code means failure
}

console.log(`Hello, ${name}!`);               // stdout
```

*This is a small, complete example of a well-behaved command line program. Read it as a story. It takes the name the user typed. If there is no name, it complains on the error channel and stops with a failure code. If there is, it greets the name on the normal channel.*

*The two comments are the important part: errors go to stderr, results go to stdout, and a non-zero exit code means failure. That is the contract of a good command line tool, and tools like Git and npm follow it.*

**CLICK**

Appears:

| Command | Screen | out.txt |
|---|---|---|
| node info.js Nino > out.txt | nothing | Hello, Nino! |
| node info.js > out.txt | the error | empty |

*The table shows why the channels matter. When we save the normal output into a file, the greeting lands in the file. When there is no name, the file is empty and the error is still on the screen, because it used the other pipe. That is exactly what you want from a tool.*

**CLICK**

Appears:

- The error went down the other pipe . Exit code: echo $? on macOS and Linux, $LASTEXITCODE in PowerShell (say both once). Use > only: 2> behaves differently in PowerShell.

*One practical detail: to read the exit code, use the dollar question mark on macOS and Linux, and the dollar LASTEXITCODE variable in PowerShell. And use a single greater-than sign for saving, because the double version behaves differently in PowerShell.*

## SLIDE 18 · Two module styles

**ON THE SLIDE**

- ES Modules

```js
import { greet }
  from "./greet.js";

export { greet };
```

- The modern way. Switched on with "type": "module" .
- CommonJS

```js
const { greet } =
  require("./greet.js");

module.exports = { greet };
```

- The default. Half the ecosystem still uses it.

Jessie's speech bubble: “Two ways to split code into files.”

*Let me explain a question that confuses almost every beginner: why are there two ways to split code into files? JavaScript did not have a module system for a long time. So Node invented its own, called CommonJS, which uses require. Later the language itself got an official one, ES modules, which uses import and export.*

*On the slide you see the same idea written both ways: getting a function from another file, and sharing one. Both are in use today, which is why you will meet both in tutorials.*

**CLICK**

Appears:

Jessie's speech bubble: “import and export: the modern way.”

*Import and export: the modern way, and the one we use.*

**CLICK**

Appears:

Jessie's speech bubble: “require: the older way.”

*Require: the older way. Many packages still use it.*

**CLICK**

Appears:

- "type": "commonjs"

```text
$ node info.js
SyntaxError: Cannot use import statement outside a module
```

- One project, one style . Add "type": "module" and write import .

Jessie's speech bubble: “Pick one per project!”

*The danger is mixing them. If Node expects one style and you write the other, it refuses with a syntax error. So the rule is one project, one style. We will choose the modern one by adding a single setting to package dot json.*

## SLIDE 19 · Make it a project

**ON THE SLIDE**

- package.json

```json
{
  "name": "session-01",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "start": "node info.js"
  }
}
```

- greet.js

```js
export function greet(name, word = "Hello") {
  return `${word}, ${name}!`;
}
```

*Now let us turn a script into a project. A project needs two files at least. The first, package dot json, is the project's identity card: its name, the module style, and its commands. The second is a small file that shares a function, to show modules working.*

*In the first file, the setting called type module switches on the modern module style. And the scripts section gives a name to a command, so that anyone who clones your project can run it with npm start without knowing which file is the entry point.*

*In the second file, we export a function that builds a greeting, and the word has a default value, so a caller can leave it out.*

**CLICK**

Appears:

```text
$ npm start -- Nino
$ node --watch info.js Nino      (edit greet.js, save: it restarts)
```

*Two ways to run it. The first uses npm, which finds the start command in package dot json. The second runs the file directly with a watch flag, which restarts the program every time you save. That is very useful during development.*

**CLICK**

Appears:

- The -- matters: without it npm swallows the argument. In info.js : import { greet } from "./greet.js"; and console.log(greet(name));

*A detail that will bite you: the two dashes in npm start matter. Without them, npm keeps your argument for itself instead of passing it to your script. And inside the main file, you import the function and call it.*

## SLIDE 20 · What's in package.json

**ON THE SLIDE**

```json
{
  "name": "info",
  "type": "module",
  "scripts": {
    "start": "node info.js"
  },
  "dependencies": {
    "chalk": "^6.0.1"
  },
  "devDependencies": {
    "vitest": "5.1.0"
  }
}
```

- What does each field do? →

Jessie's speech bubble: “Meet package.json.”

*A package dot json grows as the project grows. This example has a name, the module type, a script, and two kinds of dependencies. Let us understand what each part is for.*

**CLICK**

Appears:

- type
- Which module style: import (module) or require (the default).

Jessie's speech bubble: “type picks the module style.”

*The type decides which module style the project uses.*

**CLICK**

Appears:

- scripts
- Named commands. npm start runs the start one.

Jessie's speech bubble: “scripts are named commands.”

*The scripts are shortcuts. A project with many commands, like test, build and start, becomes easy to use for any newcomer.*

**CLICK**

Appears:

- dependencies
- Code your program needs to run.

Jessie's speech bubble: “dependencies: needed to run.”

*Dependencies are packages your program needs while it runs. If they are missing, it will not work.*

**CLICK**

Appears:

- devDependencies
- Code you only need while building and testing (Vitest, from session 9).

Jessie's speech bubble: “Dev ones: only while building!”

*Dev dependencies are tools you only need during development, like a test runner. The running server never needs them. This difference will matter when we deploy, and when we meet testing in session nine.*

## SLIDE 21 · Two module errors

**ON THE SLIDE**

| You do | You read |
|---|---|
| "type": "commonjs" , then import | SyntaxError: Cannot use import statement outside a module |
| require(...) in a "type": "module" project | ReferenceError: require is not defined in ES module scope |

*Two errors that every beginner meets. Let me explain where each comes from rather than just listing them. The first happens when the project says commonjs but the file uses import. Node reads the file the old way and does not understand the new syntax. The second is the opposite: the project says module, but the file uses require, which only exists in the old style.*

**CLICK**

Appears:

- The second one is the mistake students really make. Show it in a scratch file, thirty seconds, then delete it.

*The second is the mistake students really make, because many old tutorials use require. I will cause it on purpose in a scratch file for thirty seconds, so you recognise the message when you see it.*

**CLICK**

Appears:

- A package.json with no "type" field only prints a MODULE_TYPELESS_PACKAGE_JSON warning on Node 24 and 26, but older Node versions fail on it. Always set the field.

*And one more note: a package dot json without a type field only gives a warning in the newest Node versions, but older versions fail. So always set the field, so your project works for everybody.*

## SLIDE 22 · What goes into Git

**ON THE SLIDE**

- ✓
- info.js
- your code
- ✓
- greet.js
- your code
- ✓
- package.json
- the recipe
- ✓ goes into Git ✗ stays out

Jessie's speech bubble: “What goes into Git?”

*Now an important habit: what to put into Git and what to keep out. The first three items are your work: your own code, and the recipe that describes the project. These belong in the repository.*

**CLICK**

Appears:

- ✗
- node_modules/
- npm can rebuild it: never commit

Jessie's speech bubble: “node_modules is huge. Keep it out!”

*The folder where installed packages live is huge, and it can be rebuilt at any time with one command, so it never goes into Git. If it were there, every clone would be gigantic.*

**CLICK**

Appears:

- package-lock.json
- exact versions: always commit

Jessie's speech bubble: “The lock file pins exact versions.”

*The lock file is different. It records the exact version of every package, so everyone installs the very same tree. Commit it, because it is what makes your project reproducible.*

**CLICK**

Appears:

- .env
- your secrets: never commit
- .env.example
- the names, no values
- .gitignore
- lists node_modules and .env

Jessie's speech bubble: “Secrets stay out too. .gitignore keeps it tidy.”

*And the last group is secrets. The file with real settings must never be committed, a list of its names, without values, is safe to commit, and the ignore file is the tool that keeps the secret one out. We come back to this in a minute.*

## SLIDE 23 · A package, and what appears

**ON THE SLIDE**

```text
$ npm install chalk
```

- node_modules : look how big it is.
- package-lock.json : exact versions, so everyone installs the same tree.
- A new line in dependencies .

*Let us see what installing a package really does. I install a small one, and three things appear. A huge folder, which is why we do not commit it. A lock file, with exact versions. And a new entry in the dependencies. Each package you add is also a package that someone else wrote, and that you now trust.*

**CLICK**

Appears:

- dependencies are needed to run. devDependencies only while building (this starts to matter in session 5). Commit the lock file; never commit node_modules . Then npm uninstall chalk : the project stays clean.

*Remember the difference: dependencies are needed to run, dev dependencies only while building. Commit the lock file, never the folder. And uninstalling is as easy as installing, so you can always clean up after an experiment.*

## SLIDE 24 · Settings live in the environment

**ON THE SLIDE**

- info.js

```js
const word = process.env.GREETING ?? "Hello";
```

Jessie's speech bubble: “Where do settings live?”

*Where do settings live? Imagine a program that greets with the word Hello. Today you want Hi, and tomorrow on another computer you want something else. You should not change the code each time. The line shown reads the word from the environment, and falls back to Hello when nothing is set.*

**CLICK**

Appears:

- terminal

```text
$ node -p "process.env.GREETING"
undefined
```

Jessie's speech bubble: “Not in the code!”

*First, we check: nothing is set, so the answer is undefined. Settings come from outside the code.*

**CLICK**

Appears:

```text
$ node -p "process.env.GREETING"
undefined

$ node --env-file=.env info.js Nino
Hi, Nino!
```

- .env

```text
GREETING=Hi
```

Jessie's speech bubble: “A .env file keeps them in one place.”

*The practical way to provide them is a small file with one setting per line, and an option that tells Node to load it before starting. Same code, different behaviour, and nothing was changed in the program.*

**CLICK**

Appears:

- Never commit .env . Commit .env.example : the names, no values.

Jessie's speech bubble: “And it never goes into Git.”

*Because that file may contain passwords and keys, it never goes into Git. What you do commit is a copy with the names only, so a newcomer knows which settings to provide.*

## SLIDE 25 · Settings, and what stays out of Git

**ON THE SLIDE**

- info.js

```js
console.log(greet(name, process.env.GREETING));
```

- Missing: GREETING is undefined , so you still get Hello .
- .env

```text
GREETING=Hi
```

```text
$ node --env-file=.env info.js Nino
Hi, Nino!
```

*The same idea, step by step. The program now passes the environment's value to the greeting function. If the setting is missing, the value is undefined, and the function falls back to its default Hello. So the program works with or without the settings file. Then we add the settings file, load it, and the greeting changes.*

**CLICK**

Appears:

| File | Content | In Git? |
|---|---|---|
| .gitignore | node_modules and .env | yes |
| .env.example | GREETING= (names, no values) | yes |
| .env | the real values | never |

*This table is your rule for what stays out of Git: the ignore file and the example file go in, the real settings never.*

**CLICK**

Appears:

- A missing file stops --env-file with not found ; newer Node versions also have --env-file-if-exists . Mention it once. Sessions 5, 7 and 8 read the port, the database address and the token secret this way.

*If the file is missing, Node stops with an error, and newer versions have a gentler option. We will read the port, the database address and the token secret this way in later sessions, so this habit pays off.*

## SLIDE 26 · Is a package for a three-line function a good trade?

**ON THE SLIDE**

Jessie's speech bubble: “A package for three lines of code?”

*A question for you. Is a package for a three-line function a good idea?*

**CLICK**

Appears:

- Nope.

Jessie's speech bubble: “Nope!”

*No.*

**CLICK**

Appears:

- Installed code runs with your permissions. Every dependency is a decision, not a convenience.

Jessie's speech bubble: “Every dependency is a decision.”

*Installed code runs with your permissions. That means a package can read your files and use your network. Every dependency is a decision, not a convenience.*

## SLIDE 27 · Every package is a decision

**ON THE SLIDE**

- Installed code runs with your permissions .
- A package for a three-line function is a bad trade. (Mention left-pad , briefly.)
- Ask: how much do I use, who maintains it, what else does it pull in?

*Let me give you three questions to ask before installing anything. How much of it will I use? Who maintains it? And what else does it bring with it? You may have heard of left-pad: a tiny package that thousands of projects depended on, and that was removed once. Many builds broke in a single morning.*

**CLICK**

Appears:

- A dependency you can replace with three lines of your own is a liability, not a convenience.

*If you can replace a dependency with three lines of your own, it is a liability, not a convenience.*

---

# SHOW THE REST AFTER THE CODING SESSION

*Stop here. Go to Part 2, the coding session. When the demonstrations are done, come back and show the slides below.*

---

## SLIDE 28 · The usual mistakes

**ON THE SLIDE**

| Mistake | Why it hurts | Fix |
|---|---|---|
| "V8 is Node" | one contains the other | engine vs runtime |
| process.argv[0] as the first argument | it is the Node binary | read [2] |
| console.log for errors | stdout and stderr are different pipes | console.error |
| reaching for document | a browser habit | it fades by session 3 |
| committing node_modules | enormous, rebuildable | .gitignore |
| committing .env | a leaked secret, even in a private repo | ignore it; rotate anything real |
| not committing package-lock.json | different versions on different machines | commit it |
| require in a "type": "module" project | require is not defined | use import |
| forgetting -- in npm start -- Nino | npm swallows the argument | add -- |

*These are the mistakes you will see most. I will not read them. I want to point to the ones that matter beyond today. Committing the settings file is the dangerous one: a leaked secret is a leaked secret even in a private repository. And forgetting the two dashes in npm start is the one you will do ten times this week. The rest are things you will recognise when you meet them, and the table will be here.*

## SLIDE 29 · the info project

**ON THE SLIDE**

- An npm project: module type, start script, .gitignore
- Print Node version, platform, CPU arch
- Greet the name from argv, using greet.js; the word comes from .env
- No name? stderr message, exit code 1
- Push it: no node_modules, no .env, yes .env.example
- What does "done" look like? →

Jessie's speech bubble: “Your homework!”

*Now the homework, the info project. It is a small tool with a clear definition of done, so I will tell you the purpose of each requirement. A project with a start script, so it feels like a real package. A summary of the Node version and platform, so you practice using process. A greeting from a name, so you practice arguments, modules and settings together. And a clean failure when the name is missing, so you practice exit codes. Then you push it, and that repository stays with you for the whole series.*

**CLICK**

Appears:

- ✓

Jessie's speech bubble: “An npm project.”

*First, the project itself.*

**CLICK**

Appears:

Jessie's speech bubble: “Version, platform, arch.”

*Second, facts about Node.*

**CLICK**

Appears:

Jessie's speech bubble: “Greet a name, from greet.js.”

*Third, a greeting built from the argument, the module, and the settings file.*

**CLICK**

Appears:

Jessie's speech bubble: “No name? Exit 1.”

*Fourth, the failure case. Do not forget the error channel and the exit code.*

**CLICK**

Appears:

Jessie's speech bubble: “Push it, and leave node_modules out!”

*And push it, but check what you are pushing: the packages folder and the settings file stay out.*

**CLICK**

Appears:

- acceptance

```text
$ npm start -- Nino
Hello, Nino!
v26.13.0 · win32 · x64
$ npm start
error: name required
$ echo $?
1
```

Jessie's speech bubble: “That is what done looks like.”

*Here is what done looks like: a greeting, a line about the runtime, and for the missing name, an error and a failing exit code. If your output matches, you are finished.*

## SLIDE 30 · What done looks like

**ON THE SLIDE**

| Check | Passes when |
|---|---|
| greeting | npm start -- Nino prints a greeting, word from GREETING (default Hello ) |
| failure | npm start prints an error on stderr and echo $? shows 1 |
| project | package.json has "type": "module" and a start script |
| Git | node_modules not in the repository; .env not in it; .env.example is |

*Here is the same homework as a checklist, so you can test yourself. Each row says what to run and what to expect. If you pass all four rows, you are done.*

**CLICK**

Appears:

- Push it to a repository. That repository is used for the rest of the series.

*Push it to a repository. We will use the same repository for ten sessions, so name it well.*

## SLIDE 31 · Six myths, busted

**ON THE SLIDE**

- myth
- “V8 is Node.”
- truth
- Different things. Node contains V8, plus libuv and the APIs.
- myth
- “process.argv[0] is my first argument.”
- truth
- [0] is the node binary, [1] your script. Yours start at [2].
- myth
- “console.log is fine for errors.”
- truth
- Use console.error: stdout and stderr are different pipes.
- myth
- “I'll just check document.title.”
- truth
- There's no page. No window, no document.
- myth
- “I'll commit node_modules and .env, just in case.”
- truth
- Never. npm rebuilds one, the other holds secrets. Commit .env.example.
- myth
- “npm start Nino passes Nino to my script.”
- truth
- npm swallows it. Use the double dash: npm start -- Nino.
- Click to flip the myths →

Jessie's speech bubble: “Think you know?”

*Six myths about today. Try to say the correction in your head before I show it.*

**CLICK**

Appears:

Jessie's speech bubble: “Myth one...”

*First: V8 is not Node. Node contains V8.*

**CLICK**

Appears:

Jessie's speech bubble: “Myth two...”

*Second: the first real argument is at index two. Index zero is the Node binary.*

**CLICK**

Appears:

Jessie's speech bubble: “Myth three...”

*Third: errors belong on the error pipe, so tools and shells can tell them apart.*

**CLICK**

Appears:

Jessie's speech bubble: “Myth four...”

*Fourth: there is no page on a server. If you need the document, you are in the wrong place.*

**CLICK**

Appears:

Jessie's speech bubble: “Myth five...”

*Fifth: the packages folder can be rebuilt and the settings file holds secrets. Never commit either of them.*

**CLICK**

Appears:

Jessie's speech bubble: “Six myths, busted!”

*Sixth: npm swallows arguments unless you put two dashes before them.*

## SLIDE 32 · You made it! Session 1 ✓

**ON THE SLIDE**

- Post your info repository in #homework as S1
- Stuck? Tag me: @Jessie
- Next: Async, and where it actually runs

*You made it! Post your repository in the homework channel with S one. If you are stuck, tag me. Next time: async, and where it actually runs. Thank you!*


---

# Questions students often ask

**IF A STUDENT ASKS** *"Is Node a programming language?"*

*No. The language is JavaScript. Node is a runtime that runs JavaScript outside the browser. People say "Node" as a shortcut for "JavaScript with Node".*

**IF A STUDENT ASKS** *"Why is it called Node?"*

*It was meant for building networked programs made of many small connected parts, called nodes. The name stuck.*

**IF A STUDENT ASKS** *"Is Node fast?"*

*For waiting on files and networks, very fast, because it does not block while waiting. That is next session. For heavy calculations on one thread, it is not the best tool.*

**IF A STUDENT ASKS** *"What is npm? What is npx?"*

*Npm is the node package manager: the tool that installs packages from the registry, and runs scripts. Npx runs a package's command directly without installing it permanently. We will use npx in session five.*

**IF A STUDENT ASKS** *"Why does win32 appear on a 64-bit Windows?"*

*It is a historical name. Windows was thirty-two bit when the name was chosen, and the name stayed for compatibility. To know if the processor is sixty-four bit, look at process dot arch, which says x64.*

**IF A STUDENT ASKS** *"What is the difference between a library and a framework?"*

*A library is code you call, when you want. A framework is code that calls you, because it controls the structure. Express, which we use in session five, is a small framework.*

**IF A STUDENT ASKS** *"Why do we use a function called greet instead of just writing the text?"*

*Because a function is a reusable piece. You write the logic once, and call it from anywhere, with different inputs. That is also what makes code testable, which we do in session nine.*

**IF A STUDENT ASKS** *"Can I use Node on my phone or in the browser?"*

*Node runs on computers and servers, not in the browser. Your phone is not a normal place to run it. For the browser you write browser JavaScript, which shares the language but not the runtime.*

---

