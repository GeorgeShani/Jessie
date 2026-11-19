# Session 1 script: What Node.js Actually Is, and How a Project Is Put Together

**Tuesday 17 November, 20:00 · up to 90 minutes · the deck: `presentations/sessions/01-what-nodejs-actually-is`**

**Pinned sentence:** *JavaScript is a language. The runtime decides what it can touch.*

---

## How to read this script

| You see | It means |
|---|---|
| *Text in italics* | **Say this out loud**, word for word. Everything else is an instruction to you. |
| **SLIDE 5** | Go to that slide. The number is in the bottom right of the deck. |
| **CLICK** | Press the right arrow once. The next item appears. |
| **VS CODE** | Switch to VS Code and do the thing described. |
| **TYPE** | Type this code. Type it, do not paste it. |
| **RUN** | Run this command in the terminal. |
| **YOU SEE** | What should appear. |
| **WALK THROUGH THE CODE** | After you type code, explain it line by line. The explanation is in italics, so you can read it. **Never skip this.** Typing without explaining is the most common way to lose a room. |
| **DEEP DIVE · CORE** | A deeper explanation of the topic. Say it. |
| **DEEP DIVE · IF TIME** | An even deeper layer. Say it only if you are on schedule. Skip it if you are behind. |
| **IF A STUDENT ASKS** | A ready answer to a question that students often ask. Read it only if somebody asks. |
| **ASK** | Ask the room, then count to five in your head. |
| **IF YOU BLANK** | A sentence you can say to get going again. |

**Time warning.** With the deep dives, this lecture fills the whole 90 minutes. The blocks marked **IF TIME** can always be dropped. The blocks marked **CORE** should not be.

**Rules for nerves.** Speak slowly. Every italic paragraph is short on purpose: one paragraph is one breath. You may read. If you lose your place, say *"let me look at my notes for a second"* and look.

---

## Before the session (15 minutes before)

- [ ] Deck open: `cd presentations`, then `node scripts/run.mjs dev 1`, open the address it prints, press **F** for full screen.
- [ ] VS Code open on a new empty folder called `session-01`. Terminal open at the bottom. Font size large (Ctrl and plus, until the back row can read it).
- [ ] A browser tab open with the developer console ready (F12, Console).
- [ ] Discord: voice channel joined, screen share working, text channel open on a second screen.
- [ ] Check: `node -v`, `npm -v`, `git --version` all print a version.
- [ ] On Windows PowerShell the exit code is `$LASTEXITCODE`. On macOS and Linux it is `echo $?`. Have both ready.

## The map of the 90 minutes

| Minutes | What | Slides | VS Code |
|---|---|---|---|
| 0 to 10 | Welcome, rules, environment check | 1 to 3 | terminal only |
| 10 to 20 | Engine versus runtime | 4 to 9 | none |
| 20 to 30 | The same code in two places | 10 to 13 | yes |
| 30 to 43 | `process` | 14 to 17 | yes |
| 43 to 45 | **Pause** | stay on slide 17 | none |
| 45 to 63 | Make it a project | 18 to 27 | yes |
| 63 to 65 | Set the classwork | 28 to 31 | none |
| 65 to 85 | **Classwork** (you stay quiet) | 30 stays up | none |
| 85 to 90 | Wrap-up | 32, 33 | `git tag` |

If you fall behind: drop every **IF TIME** block, then slide 32 (the myths), then the package install. **Never cut** the three-lines demo, `process.argv`, or the exit code.

---

# 0 to 10 minutes · Welcome

## SLIDE 1 · Cover

**DO:** Wait until people are in the channel. Look at the cover slide.

*Hello everyone, and welcome. I am glad you are here.*

*This is session one of ten. Today is about what Node.js actually is, and how a project is put together.*

*Before we start, there is one sentence I want you to remember for the whole series. I will put it in the text channel too.*

*JavaScript is a language. The runtime decides what it can touch.*

*By the end of today you will understand that sentence, and you will have your first real project.*

## SLIDE 2 · What we'll do

**CLICK** once for each row. Read the row, then click.

*Here is today. Five parts.*

**CLICK** *One: engine versus runtime. What V8 is, and what Node adds.*

**CLICK** *Two: what disappears, and what appears, when JavaScript leaves the browser.*

**CLICK** *Three: meet the process object. Arguments, exit codes, and two kinds of output.*

**CLICK** *Four: how a project is put together. Modules, package dot json, and a dot env file.*

**CLICK** *Five: your homework. Your first real npm project.*

## SLIDE 3 · What this is

*First, what this is. Ten optional sessions, up to ninety minutes each.*

*There are no grades. There is no attendance. It has no effect on your university courses.*

*By session ten you will have a working, tested API with a login, on GitHub, that you can explain.*

*There are two voice channels. This one is for sessions. Collab Room is for working together, any time. I am not in Collab Room. It is yours.*

**CLICK** *Now the most important thing I will say today.*

*Your university courses come first. Always.*

*CS534, the JavaScript course, has no homework. So the homework here is extra work, on top of everything else you have.*

*Your other subjects do have deadlines and exams. If you ever have to choose, choose them. You do not need to tell me why. Skipping my homework for a deadline is the correct decision, and I will never ask you to explain.*

*The series also pauses around the CS534 final exam.*

**CLICK** *Now a quick environment check.*

**VS CODE** Click the terminal.

**RUN**

```
node -v
npm -v
git --version
```

**YOU SEE** three version numbers.

**WALK THROUGH THE CODE**

*Three commands, one idea: ask each tool for its version.*

*Node dash v prints the version of Node. It looks like v, then a number, for example v26 point something. That number tells us which features we can use.*

*Npm dash v prints the version of npm. Npm is the package manager. It comes installed together with Node.*

*Git dash dash version prints the version of Git, which we use to save and share our code.*

*If a command says "not recognised" or "not found", that tool is not installed, or your terminal does not know where it is. That is the problem we fix first.*

*Type these three commands. Put a thumbs up in the chat when all three print a version.*

**ASK** *Is anyone stuck?* Wait. Pair anyone who is broken with someone who is fine, or fix them after the session.

*If you are broken, do not worry. Follow along by watching today. We will fix it after.*

---

# 10 to 20 minutes · Engine versus runtime

## SLIDE 4 · "Is JavaScript a browser feature?"

*Here is a question. Is JavaScript a browser feature?*

**ASK** Wait for answers.

**CLICK** *Nope.*

**CLICK** *It never was. Node gives the same language a different set of powers.*

**DEEP DIVE · CORE** *A short history, so you see where this comes from.*

*JavaScript was created in nineteen ninety-five, in about ten days, by Brendan Eich at Netscape. It was made to add small interactions to web pages. Nobody planned it to run servers.*

*The language itself is described in a standard called ECMAScript. The standard describes things like variables, functions, objects, and loops. It does not describe a window, a page, or a file. Those are not part of the language.*

*In two thousand and eight, Google released Chrome with a very fast JavaScript engine called V8. In two thousand and nine, Ryan Dahl took V8 out of the browser, added the ability to read files and open network connections, and called the result Node dot js.*

*So the same language now lives in two places: inside browsers, and inside Node. The language is the same. What each place gives the language to work with is different. That is today's whole lesson.*

## SLIDE 5 · Same language, different powers

*Look at these two boxes.*

*In the browser, your code is a guest on a stranger's machine. It is sandboxed. It gets a page, a window, and the document.*

*On a server, with Node, your code owns the machine. It gets a file system, arguments, environment variables, and a socket it can listen on.*

**CLICK** *So: same language, different standard library, different threat model. That is the sentence from the beginning. The runtime decides what the language can touch.*

**DEEP DIVE · CORE** *Let me unpack three words from that sentence.*

*Sandbox. A browser does not trust the web page you visit. So it puts the page's code inside a sandbox. The code can draw on the page, but it cannot read your files, and it cannot start programs. That protects you.*

*Standard library. This means the tools that come with the environment. In the browser, the tools are about pages: the document, the window, fetch, local storage. In Node, the tools are about the machine: files, processes, network sockets, the operating system.*

*Threat model. This means: who might hurt whom. In the browser, the danger is that a stranger's code hurts you, so the browser limits the code. On a server, the code is yours, so it is trusted. But it also means a bug of yours can delete files, leak data, or crash for every user. The power is bigger, so the responsibility is bigger.*

## SLIDE 6 · What's inside Node?

*Let us build Node up, one layer at a time.*

**CLICK** *First, V8. V8 is an engine. It parses and runs JavaScript. That is all it does.*

**CLICK** *Next, libuv. This handles the event loop, the thread pool, and sockets. We come back to it on Thursday.*

**CLICK** *Then the Node APIs: fs, http, process, path. These are what give JavaScript the outside world.*

*Together, V8 plus libuv plus the APIs is what we call the runtime. Node dot js is an engine plus the outside world.*

**CLICK** *And your code, like console dot log hi, runs down through all of it.*

**DEEP DIVE · CORE** *Let us look closer at each layer.*

*V8. It is written in C plus plus. When you give it JavaScript text, it does three things. It reads the text and builds a tree of the program, which is called parsing. It turns the tree into simple instructions, called bytecode, and runs them. And for code that runs many times, it turns the hot parts into fast machine code while the program is running. That last step is called just-in-time compilation. It is why modern JavaScript is fast.*

*V8 also manages memory. It gives you space for your variables and objects, and it cleans up what you no longer use. That cleaning is called garbage collection. You never free memory by hand in JavaScript.*

*Libuv. This is a library written in C. Its job is to talk to the operating system in a way that works on Windows, macOS, and Linux. It runs the event loop. It keeps a small pool of threads for work that the operating system cannot do without waiting, like some file operations. And it handles network sockets and timers. We will study it properly on Thursday.*

*The Node APIs. These are the modules you import: fs for files, http for servers, path for file paths, os for the operating system, and process for the running program. They are written partly in JavaScript and partly in C plus plus, and they connect your code to libuv and the operating system.*

**DEEP DIVE · IF TIME** *One more picture to keep in mind. When you write fs dot readFile, your JavaScript runs in V8. V8 calls into Node's file system code. Node hands the job to libuv. Libuv asks the operating system. When the answer comes back, libuv tells the event loop, and the event loop runs your callback in V8 again. The data takes a trip down and up through every layer.*

## SLIDE 7 · V8 only runs JavaScript

*Let me be exact about this.*

*An engine parses and executes JavaScript. That is all.*

*It cannot open a file. It cannot listen on a port. It does not even know such things exist.*

*A runtime wraps an engine and hands it the outside world.*

*Node is V8, plus libuv, plus the Node APIs.*

**CLICK** *One thing to remember: people say "V8 is Node". That is wrong. They are different things, and one contains the other. I will correct this every time I hear it.*

**IF A STUDENT ASKS** *"Then what is Chrome?"*

*Chrome is another runtime built around V8. It gives V8 a page, a window, and the document. Node gives V8 files and sockets. So V8 is the shared engine, and Chrome and Node are two different runtimes.*

## SLIDE 8 · Engines and runtimes

**CLICK** *First engine: V8. It runs Chrome, Node, and Deno.*

**CLICK** *Second: SpiderMonkey. That is Firefox.*

**CLICK** *Third: JavaScriptCore. That is Safari, and also Bun.*

**DEEP DIVE · CORE** *A word about the others.*

*Deno was created by Ryan Dahl himself, the same person who made Node, to fix things he regretted. It uses V8, it is written in Rust, it runs TypeScript directly, and by default it asks permission before reading files or using the network.*

*Bun is newer. It uses JavaScriptCore, the engine from Safari, and it is written in Zig. It tries to be very fast, and it bundles a package manager and a test runner.*

*Are they better than Node? Not simply because they are newer. They make different trade-offs. We use Node because it is the incumbent. It has the biggest ecosystem, the most tutorials, the most jobs, and the most hosting support. Everything you learn here transfers to Deno and Bun anyway.*

## SLIDE 9 · What changes on a server

**CLICK** *In the browser you have document, window, the DOM, alert, and local storage. On a server, all of these are gone.*

*Every browser habit that assumed a page is now a runtime error.*

**CLICK** *And what do you gain? A file system. The process object. A socket you can listen on, instead of only calling out.*

*Same language. Different powers. In the browser you are a guest in a sandbox. On the server you own the machine.*

*That means you are also responsible. A server can delete files. We will keep that in mind all series.*

**DEEP DIVE · CORE** *Let us name what each lost thing was for.*

*Window is the browser tab itself. It holds the size of the screen, the address, the history. A server has no screen and no tab.*

*Document and the DOM are the page, the tree of elements like headings and buttons. A server does not draw a page. It sends data.*

*Alert is a pop-up box for the user. A server has no user sitting in front of it.*

*Local storage is a small box of saved data inside the visitor's browser. A server stores data in files or databases instead.*

*What did we gain? A file system: you can read, write, and delete real files. The process object: information about the running program, which we meet in a few minutes. And sockets: a server can wait, listening on a port, for other programs to connect to it. In the browser you can only call out, you cannot wait for a call.*

---

# 20 to 30 minutes · The same code in two places

## SLIDE 10 · Predict the output

*Now we try it. Three lines.*

**ASK** *Before I run it, predict. In the browser, what does type of window print? Type of document? Type of process?* Wait. Take a few answers in the chat.

*A hint: type of is an operator that gives you the type of a value, as a word, like "object" or "undefined". And it has a special property: if you ask for the type of a name that does not exist at all, it does not crash. It just gives you the word undefined.*

**CLICK** *This is the real browser, running those three lines right now. Window is object. Document is object. Process is undefined.*

**CLICK** *And this is Node.*

*Undefined, undefined, object. The exact opposite.*

**VS CODE** Create `three.js`.

**TYPE**

```js
console.log(typeof window);
console.log(typeof document);
console.log(typeof process);
```

**WALK THROUGH THE CODE**

*Console dot log prints something to the terminal, or to the browser console. Whatever is inside the brackets is printed.*

*Type of is an operator, not a function. You write it before a value. Type of window gives back a string describing what window is.*

*Why do I use type of, and not just console dot log window? Because if window does not exist, writing just window is an error. A name that does not exist crashes the program. But type of window is safe: it quietly says undefined. That makes it the right tool to check whether something exists.*

*So three lines, three questions: do you have a window, do you have a document, do you have a process?*

*Let me run it in the browser first.*

**DO:** Switch to the browser console, paste the three lines, press Enter.

**YOU SEE** `object`, `object`, `undefined`.

*Browser: object, object, undefined.*

**RUN**

```
node three.js
```

**YOU SEE** `undefined`, `undefined`, `object`.

*Node: undefined, undefined, object. Same three lines. Opposite answer. That is the whole session on one screen.*

**DEEP DIVE · CORE** *Why is process an object in Node?*

*Because Node creates it for you before your code starts. It is a global, which means you can use it anywhere without importing it. It represents the program that is running right now, and it holds facts about it: the arguments you started it with, the folder it runs in, the operating system, the memory it uses, and more. We will use it a lot today.*

*Why is window an object in the browser? Same reason, mirrored. The browser creates window and document before your code starts.*

*One more detail. In Node, the closest thing to window is called globalThis, or global. It is the box that holds all the global names. In the browser, globalThis is window. In Node, globalThis is a different object, without window or document in it.*

## SLIDE 11 · The same three lines, two places

*Here is the same table as a summary. Leave it on screen for a moment.*

*The browser has a window and a document, but no process. Node has a process, but no window and no document.*

## SLIDE 12 · Ask Node for a document

*Now a different thing. Let us ask Node for a document, on purpose.*

**VS CODE** Create `oops.js`.

**TYPE**

```js
console.log(document);
```

**WALK THROUGH THE CODE**

*This is one line. It tries to print the document.*

*Notice: I am not using type of this time. I am using the name document directly. In Node, there is no such name. So when the program reaches this line, it cannot find the name, and it stops with an error.*

**RUN**

```
node oops.js
```

**CLICK** *(on the slide, this is the same error)*

**YOU SEE** `ReferenceError: document is not defined`

*Read it with me. Reference error: document is not defined.*

**DEEP DIVE · CORE** *Let us read the error word by word.*

*Reference error is the kind of error. It means: you used a name, and that name was not found anywhere.*

*Document is not defined is the message. The name document is not defined. Nobody declared it.*

*Below that, Node shows a line like "at file oops dot js, line one". That is the place in your code that caused it. Learning to read error messages from top to bottom is the most useful habit in programming. First the kind of error, then the message, then the place.*

**CLICK** *This error is the whole lesson. There is no page here. If you ever see this error, you wrote browser code that is running on a server.*

**DO:** Delete `oops.js` if you like.

## SLIDE 13 · The whole stack, the REPL

*Now let us look at the whole stack in one command.*

**RUN**

```
node -p "process.versions"
```

**YOU SEE** a list of versions.

**WALK THROUGH THE CODE**

*Node, dash p. The dash p flag means: evaluate this piece of JavaScript, and print the result. So it runs the text inside the quotes, and shows what it gives back.*

*The text is process dot versions. Process is the object we just met. Versions is a property of it, and it is itself an object listing the versions of everything inside Node.*

*Look for two lines. V8, which is the engine. And uv, which is libuv. They are both inside this one program, and here are their version numbers.*

*You will also see other lines, like zlib for compression, and openssl for encryption. Node is made of many parts, and this list is its ingredient label.*

*Now the REPL. REPL means read, evaluate, print, loop. It is an interactive mode. You type a line, Node reads it, evaluates it, prints the result, and waits for the next line.*

**RUN**

```
node
```

**TYPE** one line at a time:

```
2 + 2
const add = (a, b) => a + b
add(2, 3)
```

**YOU SEE** `4`, then `undefined`, then `5`.

**WALK THROUGH THE CODE**

*First line: two plus two. The REPL prints the result, four.*

*Second line: I define a function called add. It takes two numbers and returns their sum. Why does the REPL print undefined? Because a declaration, like const, does not produce a value. The REPL always prints the value of what you typed, and here there is no value, so it prints undefined. It is not an error.*

*Third line: I call add with two and three. The result is five.*

*The REPL is perfect for trying small ideas quickly. Two things you can use there. The underscore character holds the result of the last line. And typing dot help lists special commands. To leave, press Control and C twice, or type dot exit.*

*Now the same code, in a file.*

**VS CODE** Create `add.js`.

**TYPE**

```js
const add = (a, b) => a + b;
console.log(add(2, 3));
```

**RUN**

```
node add.js
```

**WALK THROUGH THE CODE**

*The first line defines add as an arrow function. The part before the arrow, a and b, is the list of inputs. The part after the arrow is the result: a plus b.*

*The second line calls add with two and three, and prints the answer with console dot log.*

*Why did I need console dot log here, and not in the REPL? Because the REPL prints results automatically. A file does not. A file only prints what you ask it to print.*

*Run it: five. A file, not a page. That is the difference.*

**DEEP DIVE · CORE** *A word about where Node came from on your computer.*

*Node came to my machine from a version manager, with a command called fnm install dash dash lts. Not from the system package manager.*

*Why? Because different projects need different Node versions. A version manager lets you install several versions and switch between them in one command. A system package manager usually gives you one version, often an old one, and an update can break other projects.*

*Lts means long term support. Node releases a new major version regularly, and some of them are marked lts. An lts version gets bug fixes and security fixes for years. For real projects, always use an lts version. Today's examples use a current lts.*

---

# 30 to 43 minutes · Meet process

## SLIDE 14 · Arguments live in argv

**VS CODE** Create `info.js`.

**TYPE**

```js
console.log(process.argv);
```

**WALK THROUGH THE CODE**

*One line. Process dot argv.*

*Argv is short for argument vector. It is an array, a list, of everything that was typed on the command line to start this program.*

*Let me show you how a program receives arguments.*

**CLICK** *I type node, info dot js, Nino.*

**CLICK** *Node splits that into pieces, separated by spaces. The first piece, index zero, is the Node binary: the full path to the node program itself.*

**CLICK** *Index one is your script: the full path of the file that is running.*

**CLICK** *And index two, finally, is your first argument. Your arguments start at two. Everyone gets this wrong once.*

**RUN**

```
node info.js Nino
```

**YOU SEE** an array of three strings, ending in `Nino`.

**DEEP DIVE · CORE** *Why does the array start with two things you did not type?*

*Because Node is just a program too. When you run "node info dot js Nino", the operating system starts the program called node, and hands it the whole list of words you typed. Node puts the first two into the array as well, so that your code can know which Node binary is running, and which script it was asked to run. Your own arguments come after them.*

*Every argument is a string. If you run "node info dot js 42", process dot argv at index two is the string forty-two, not the number. If you need a number, you convert it yourself. Remember that.*

*Why use arguments at all? They let one program behave differently without editing the code. Think of the commands you use already: git commit dash m, and a message. The word commit and the message are arguments.*

## SLIDE 15 · process.argv in practice

*This is the same thing on a slide, for reference. The array has three entries. The user's argument is the third one.*

## SLIDE 16 · Two pipes, one screen

*Now two pipes. A program has two ways to talk to you.*

**CLICK** *One: console dot log goes to standard output. Stdout.*

**CLICK** *Two: console dot error goes to standard error. Stderr.*

*On your screen they look the same. But they are different pipes, and that matters later.*

**CLICK** *Finally, the exit code. Zero means success. Anything else means failure. Process dot exit one means: I failed.*

**DEEP DIVE · CORE** *Let us understand pipes properly.*

*Every program that starts gets three channels from the operating system. Channel zero is standard input, where data comes in. Channel one is standard output, where normal results go. Channel two is standard error, where problems go. These three are numbered, and they exist for every program on every operating system.*

*Console dot log writes to channel one. Console dot error writes to channel two.*

*Why two channels? Imagine a program that produces a list, and you want to save that list in a file. You send channel one into the file. But if something goes wrong, you do not want the error message to end up inside your data. So errors travel on their own channel, and still appear on your screen. You will see this in a minute.*

*The exit code is a number the program hands back to the operating system when it ends. Zero means everything went fine. Any other number means something went wrong. Scripts, build tools, and deployment systems all use this number to decide whether to continue. A program that fails but exits with zero is lying to every tool that depends on it.*

## SLIDE 17 · Exit codes and two pipes

**VS CODE** Grow `info.js` into this.

**TYPE**

```js
const name = process.argv[2];

if (!name) {
  console.error("error: name required");
  process.exit(1);
}

console.log(`Hello, ${name}!`);
```

**WALK THROUGH THE CODE**

*Line one. Const name equals process dot argv at index two. I take the third entry of the array, the first real argument, and store it in a variable called name. If the user typed no argument, there is no entry at index two, and the value is undefined.*

*Line three. If, open bracket, exclamation mark, name. The exclamation mark means "not". Not name is true when name is undefined, or an empty string. In JavaScript we call such values falsy. So this line reads: if no name was given.*

*Line four. Console dot error prints a message on the error channel. I print: error, name required. A clear message that says what went wrong.*

*Line five. Process dot exit one stops the program immediately, with exit code one. One means failure. Nothing after this line runs.*

*Line eight. The normal case. Console dot log, with backticks. Backticks make a template string. Inside it, dollar and curly brackets let me place a variable in the text. So it prints the word Hello, then the value of name, then an exclamation mark.*

*So the program has two paths: a failure path that explains and exits with one, and a success path that greets.*

**RUN**

```
node info.js Nino
node info.js
```

**YOU SEE** `Hello, Nino!`, then `error: name required`.

*Now the exit code.*

**RUN (macOS or Linux)**

```
echo $?
```

**RUN (Windows PowerShell)**

```
echo $LASTEXITCODE
```

**YOU SEE** `1`.

*One, which means failure. I say both versions because some of you are on Windows and some are not. The dollar question mark, or last exit code, holds the exit code of the last command that ran.*

*Now the two pipes. Let me send the normal output into a file.*

**RUN**

```
node info.js Nino > out.txt
```

**YOU SEE** nothing on the screen.

*Nothing printed. It went into the file. The greater-than sign means: take the standard output, and write it into this file instead of the screen.*

**DO:** Open `out.txt`. It holds `Hello, Nino!`.

**RUN**

```
node info.js > out.txt
```

**YOU SEE** the error on the screen. `out.txt` is now empty.

*Look: the error still appears on the screen, and the file is empty. The error went down the other pipe, so the redirection did not catch it. That is exactly why we use console dot error for errors.*

*Use only the greater-than sign. The version with a two in front, which redirects the error channel, behaves differently in PowerShell.*

**DEEP DIVE · IF TIME** *Two more ways to stop a program.*

*Process dot exit stops immediately, even if other work is pending. In larger programs, it is often better to let the program end naturally and set process dot exit code instead. That sets the code without cutting off pending work. For today, process dot exit is fine.*

*And another useful fact: a program ends by itself when there is nothing left to do. A script that only prints and finishes ends with exit code zero automatically. You do not have to write it.*

---

# 43 to 45 minutes · Pause

**STAY** on slide 17.

*Let us pause for two minutes. Questions in the text channel, please. I will read them and answer.*

**DO:** Drink some water. Look at the text channel. Answer one or two questions. If none come, say:

*If there are no questions, here is one for you. If I run node info dot js with the argument Ana, what is process dot argv at index two?* (Answer: `Ana`.)

---

# 45 to 63 minutes · Make it a project

## SLIDE 18 · Two module styles

*Now: how a project is put together. First, how code is split into files.*

**CLICK** *The modern way is ES Modules. Import and export. You switch it on with type module in package dot json.*

**CLICK** *The older way is CommonJS. Require and module dot exports. It is the default. Half the ecosystem still uses it, so you will meet it immediately.*

**CLICK** *What happens if you mix them up? You get an error. One project, one style. We will use import.*

*You will see modules again in your CS534 lectures, from a different angle. That is deliberate. Node needs them now.*

**DEEP DIVE · CORE** *Why are there two systems?*

*When Node was created in two thousand and nine, JavaScript had no module system at all. It had been made for small scripts in a page. So Node invented its own: CommonJS, with require and module dot exports. It worked well, and a huge ecosystem was built on it.*

*In two thousand and fifteen, the language itself got an official module system: import and export. That is ES Modules. It is the future, and browsers use it too.*

*Node now supports both, which is why you must tell it which one a project uses. The type field in package dot json does this. With type module, files use import and export. Without it, Node treats files as CommonJS.*

*Why split code into modules at all? Because one big file becomes impossible to read. A module is a file with a clear job, which exports only what others need. That keeps names from clashing, and lets you reuse the same code in many places.*

## SLIDE 19 · Make it a project

*Let us make our script a real project.*

**RUN**

```
npm init -y
```

**WALK THROUGH THE CODE**

*Npm init creates a package dot json file for the project. The dash y flag means: answer yes to every question, so it uses the defaults. You can always edit the file afterwards.*

**VS CODE** Open `package.json`. Add the `type` field and a `start` script, so it contains:

**TYPE**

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

**WALK THROUGH THE CODE**

*This is JSON, a text format for data. Keys in double quotes, then a colon, then a value. Curly brackets hold an object.*

*Name: the name of the project. It must be lowercase, with no spaces.*

*Version: the version of the project. One point zero point zero follows a convention called semantic versioning: major, minor, patch. Major changes break things. Minor changes add features. Patch changes fix bugs.*

*Type module: this is the switch. It tells Node that the files in this project use import and export.*

*Scripts: a group of named commands. I define one, called start, whose command is node info dot js. Now anybody can run my project with npm start, without needing to know which file to run.*

**VS CODE** Create `greet.js`.

**TYPE**

```js
export function greet(name, word = "Hello") {
  return `${word}, ${name}!`;
}
```

**WALK THROUGH THE CODE**

*This is a function in its own file. The word export in front makes it available to other files. Without export, it would stay private to this file.*

*Greet takes two inputs. Name has no default. Word has a default value: the equals sign and "Hello". If the caller does not give a second argument, word becomes Hello.*

*The function returns a template string, with the word, a comma, the name, and an exclamation mark.*

*Notice: this function does not print anything. It only returns text. That is a good habit. A function that returns a value is easy to reuse and easy to test. Printing is done by whoever calls it.*

**VS CODE** In `info.js`, add this at the top.

**TYPE**

```js
import { greet } from "./greet.js";
```

**WALK THROUGH THE CODE**

*Import, in curly brackets, the name greet, from a path. The curly brackets mean: take this specific named export.*

*The path starts with dot slash, which means: in the same folder as this file. And notice that I write the full file name, with dot js. In ES Modules the extension is required. Node does not guess it.*

*Now replace the last line.*

**TYPE**

```js
console.log(greet(name));
console.log(`Node ${process.version} · ${process.platform} · ${process.arch}`);
```

**WALK THROUGH THE CODE**

*The first line calls greet with the name, and prints the result. So the greeting text is now built in greet dot js, not here.*

*The second line prints three facts about the system, using three properties of the process object. Let me explain each one, because each is useful.*

*Process dot version. It is a string with the version of Node that is running, for example v26 point one three point zero. It starts with a v.*

*Process dot platform. It is a string naming the operating system. On Windows it says win32. Yes, win32, even on a modern sixty-four bit Windows. That is a historical name that never changed. On macOS it says darwin, which is the name of the core of macOS. On Linux it says linux.*

*Why would a program need this? Because systems differ. Windows paths use backslashes and macOS paths use forward slashes. A program can check the platform, and behave differently.*

*Process dot arch. It is a string naming the CPU architecture, which is the instruction set of the processor. X64 means an Intel or AMD processor with sixty-four bit instructions. Arm64 means an ARM processor, like Apple's M one, M two, and M three chips, many phones, and some cloud servers. You may also see ia32, which is the old thirty-two bit Intel.*

*Why does it matter? Some compiled packages, like argon2 which we use in session eight, ship different binary files for different architectures. Knowing the architecture helps when an install fails.*

*Three facts: which Node, which operating system, which processor.*

**RUN**

```
npm start -- Nino
```

**YOU SEE** `Hello, Nino!` and a line with the Node version, platform, and architecture.

**WALK THROUGH THE CODE**

*Npm start runs the start script from package dot json, which runs node info dot js.*

*Notice the two dashes, and then Nino. Without the two dashes, npm would try to use the argument Nino itself. With them, npm passes everything after them to my script. So it runs node info dot js Nino.*

**RUN**

```
node --watch info.js Nino
```

**DO:** Open `greet.js`, change `"Hello"` to `"Hi"`, save.

**YOU SEE** the program restarts and prints `Hi, Nino!`.

*That is watch mode. Node watches the files. Every time one changes, it restarts the program. It is very useful while developing. Press Control and C to stop.*

## SLIDE 20 · What's in package.json

*Let us look at what is in this file.*

**CLICK** *Type. Which module style. Module means import.*

**CLICK** *Scripts. Named commands. Npm start runs the start one.*

**CLICK** *Dependencies. Code your program needs to run.*

**CLICK** *Dev dependencies. Code you only need while building and testing. We will use this from session five.*

**DEEP DIVE · CORE** *Two details about scripts.*

*Some script names are special. Start, and test, can be run with just npm start and npm test. For any other name, like dev or build, you must write npm run, then the name: npm run dev.*

*And about the version numbers you will see in dependencies, like caret one point two point three. The caret means: I accept this version, and any newer version that does not change the first number. So caret one point two point three accepts one point nine point zero, but not two point zero point zero. That is because, by the convention, a change in the first number may break things.*

## SLIDE 21 · Two module errors

*Now two errors you will definitely see.*

**VS CODE** In `package.json`, change `"type": "module"` to `"type": "commonjs"`.

**RUN**

```
npm start -- Nino
```

**YOU SEE** `SyntaxError: Cannot use import statement outside a module`.

*Read it: cannot use import statement outside a module. The project says commonjs, but my code says import. They disagree.*

**DO:** Put `"type": "module"` back.

*Now the opposite mistake, which is the one students really make.*

**VS CODE** Create a scratch file `cjs.js`.

**TYPE**

```js
const { greet } = require("./greet.js");
```

**RUN**

```
node cjs.js
```

**YOU SEE** `ReferenceError: require is not defined in ES module scope`.

**WALK THROUGH THE CODE**

*This line uses require, the CommonJS way. But our project is an import project. In an import project, require does not exist. So Node says: require is not defined in ES module scope.*

*The fix: use import. Thirty seconds, now I delete it.*

**DO:** Delete `cjs.js`.

**CLICK** (on the slide, the note) *One more detail. If there is no type field at all, newer Node only prints a warning. Older Node fails. So always set the field.*

## SLIDE 22 · What goes into Git

*What is in this folder, and what goes into Git?*

**CLICK** *Your code and package dot json, yes.*

**CLICK** *Node modules: never. npm can rebuild it. It is huge.*

**CLICK** *Package lock dot json: always commit it. It pins exact versions.*

**CLICK** *And the dot env file, which holds your secrets: never. We commit dot env dot example, with names and no values. A dot gitignore lists what stays out.*

**DEEP DIVE · CORE** *Why exactly?*

*Node modules contains the code of every package you installed, and every package they need. It can have thousands of files and hundreds of megabytes. It is not your work. Anybody can recreate it from package dot json, by running npm install. Committing it only makes the repository slow and noisy.*

*Package lock dot json records the exact version of every package that was installed, and a checksum for each. If you commit it, everyone who installs gets exactly the same code. If you do not, two people can get different versions, and a bug appears for one and not the other. Always commit the lock file.*

*Dot env holds real values: passwords, keys, tokens. Once something is committed to Git, it stays in the history, even if you delete the file later. So if a real secret is ever committed, treat it as leaked, and change it. Even in a private repository.*

## SLIDE 23 · A package, and what appears

*Let us install a package and see what appears.*

**RUN**

```
npm install chalk
```

**WALK THROUGH THE CODE**

*Npm install, and a package name, downloads that package from the npm registry. The registry is a giant public store of JavaScript packages. Chalk is a small package for coloring terminal text.*

*Three things happen. The package goes into a folder called node modules. Its name and version are added to package dot json, under dependencies. And package lock dot json is created or updated.*

**DO:** Open `node_modules`, scroll a little. Open `package-lock.json` for ten seconds. Point at the new `dependencies` line in `package.json`.

*Look how big node modules is. For one small package. A package can depend on other packages, and those on others. The whole family is installed, and we call them transitive dependencies. You asked for one, and you got many.*

*The lock file records exact versions, so everyone installs the same thing. And package dot json has a new line under dependencies.*

**CLICK** *Dependencies are needed to run. Dev dependencies only while building. Commit the lock file. Never commit node modules.*

**RUN**

```
npm uninstall chalk
```

*Now I remove it. I only needed it to show you.*

## SLIDE 24 · Settings live in the environment

*Where do settings live? Not in the code.*

**CLICK** *Here is a line that reads a variable called GREETING. If it is missing, I use Hello.*

**CLICK** *Let me show the variable is missing.*

**RUN**

```
node -p "process.env.GREETING"
```

**YOU SEE** `undefined`.

**DEEP DIVE · CORE** *What is the environment?*

*Every program runs with a set of named values from the operating system, called environment variables. Things like the path to your home folder, your username, and the language of the system. Any program can read them. In Node, they live in process dot env, which is an object. Each variable is a property, and the value is always a string.*

*Why use them for settings? Because a setting like a port number, a database address, or a secret key changes from one computer to another. Your laptop uses one database. The real server uses another. If the value is written inside the code, you have to edit the code for each place, and secrets end up in Git. If the code reads it from the environment, the same code works everywhere, and each place supplies its own values.*

*That is a rule you will follow all series. Settings and secrets in the environment. Never in the code.*

**CLICK** *And now with a dot env file.*

## SLIDE 25 · Settings, and what stays out of Git

**VS CODE** In `info.js`, change the greeting line.

**TYPE**

```js
console.log(greet(name, process.env.GREETING));
```

**WALK THROUGH THE CODE**

*I pass a second argument to greet: the value of process dot env dot GREETING. If the variable exists, greet uses it as the word. If it does not exist, the value is undefined, and the default Hello takes over. Remember: a default only applies when the argument is undefined.*

**RUN**

```
node info.js Nino
```

**YOU SEE** `Hello, Nino!` (the variable is missing, so the default is used).

**VS CODE** Create `.env`.

**TYPE**

```
GREETING=Hi
```

**WALK THROUGH THE CODE**

*A dot env file is a plain text file. One variable per line. The name, an equals sign, and the value. No quotes needed, no spaces around the equals sign.*

**RUN**

```
node --env-file=.env info.js Nino
```

**YOU SEE** `Hi, Nino!`

*Node dash dash env dash file reads the file and puts its variables into process dot env before the program starts. Now the file supplies the value. I change my start script so I do not have to type that every time.*

**VS CODE** In `package.json`, change the start script.

**TYPE**

```json
"start": "node --env-file=.env info.js"
```

**RUN**

```
npm start -- Nino
```

**YOU SEE** `Hi, Nino!`

*Now, what stays out of Git.*

**VS CODE** Create `.gitignore`.

**TYPE**

```
node_modules
.env
```

**WALK THROUGH THE CODE**

*A dot gitignore file lists names that Git must ignore. One per line. Node modules, so Git never tracks the packages. Dot env, so Git never tracks my secrets.*

**VS CODE** Create `.env.example`.

**TYPE**

```
GREETING=
```

*This is the template. It lists the names of the variables the program needs, but no real values. Someone who clones the project copies it to dot env, and fills in their own values. It is documentation that is safe to share.*

**RUN**

```
git init
git status
```

**YOU SEE** `node_modules` and `.env` are **not** listed. `.env.example` and `package-lock.json` are.

*Git init starts a repository in this folder. Git status shows what Git sees. Dot env and node modules are not in the list: they are ignored. Dot env dot example and the lock file are.*

*Dot env holds real values and stays out. Dot env dot example holds only the names, and goes in. This is a habit you will use all series, for the port, the database address, and the token secret.*

**CLICK** (on the slide) *One detail: if the file is missing, dash dash env dash file stops with not found. Newer Node also has env file if exists. I mention it once.*

*At this point your folder has info dot js, greet dot js, package dot json, the lock file, dot gitignore, dot env dot example, and your own dot env. That is exactly the homework project.*

## SLIDE 26 · Is a package for three lines a good trade?

*A question. Is a package for a three-line function a good trade?*

**CLICK** *Nope.*

**CLICK** *Installed code runs with your permissions. Every dependency is a decision, not a convenience.*

## SLIDE 27 · Every package is a decision

*Here is the point. Installed code runs with your permissions. A package for three lines is a bad trade.*

*Once, in two thousand sixteen, a tiny package called left-pad was removed from the internet by its author. It was eleven lines that added spaces to the start of a text. Thousands of projects, including very famous ones, suddenly could not build, because they all depended on it.*

*That story has two lessons. A small dependency is still a dependency, and it can disappear. And you can often replace it with three lines of your own.*

*There is a second danger: security. A package can run code on your machine when you install it, and again whenever you run your program. If someone takes over a package, or publishes a package with a name that looks like a popular one, your machine and your users are at risk.*

*Before you install, ask three things: how much will I use, who maintains it, and what else does it pull in.*

**CLICK** *A dependency you can replace with three lines of your own is a liability, not a convenience.*

---

# 63 to 65 minutes · Set the classwork

## SLIDE 28 · The usual mistakes

*Here are the mistakes I see every time. You do not need to read them now. They are here for you to look at later.*

*Two I will say aloud. One: never commit node modules or dot env. If a real secret went into a dot env that got committed, treat it as leaked, even in a private repository. Two: do not forget the two dashes in npm start.*

## SLIDE 29 · Classwork

*Now you work. Twenty minutes. Two exercises.*

*One: extend info dot js. Print process dot cwd and process dot pid as well. Done when it prints four facts about the process, not three.*

*Two: move the greeting into its own module. Greet dot js exports a function, info dot js imports it, and npm start still works.*

**CLICK** *I will now go quiet in the voice channel, and watch the text channel. Ask there if you are stuck.*

**IF A STUDENT ASKS** *"What are cwd and pid?"*

*Process dot cwd is a function that returns the current working directory: the folder the program was started from, as a full path. It is not necessarily the folder where the script lives. It is where you were standing in the terminal when you typed the command. We will use that distinction in session three.*

*Process dot pid is a number: the process identifier. The operating system gives every running program a unique number. You can use it to find a program in the task manager, or to stop it from outside. It changes every time you run the program.*

---

# 65 to 85 minutes · Classwork

**STAY** on slide 30.

**DO:** Say nothing in the voice channel. Watch the text channel. Answer questions in text. Most finish in under fifteen minutes.

*If somebody asks for the answer, give a hint, not the code. For example: "look at what process has. Try typing process dot in the terminal and see what shows up."*

**HINTS** `process.cwd()` and `process.pid`.

---

# 85 to 90 minutes · Wrap-up

## SLIDE 30 · Homework

**STAY** here and read the checklist.

*Now your homework. About forty-five minutes.*

**CLICK** *Make an npm project. Type module, a start script, and a dot gitignore.*

**CLICK** *Print the Node version, platform, and CPU architecture.*

**CLICK** *Greet the name from the command line, using greet dot js. The greeting word comes from the environment, through a dot env file.*

**CLICK** *If no name is given, print an error on standard error and exit with code one.*

**CLICK** *Push it to a repository. No node modules. No dot env. Yes, dot env dot example.*

**CLICK** *This is what done looks like.*

## SLIDE 31 · What done looks like

*Here is the acceptance. Four checks.*

*One: npm start with Nino prints a greeting. Two: npm start with no name prints an error, and the exit code is one. Three: package dot json has type module and a start script. Four: node modules is not in the repository, dot env is not, and dot env dot example is.*

**CLICK** *Push it to a repository. That repository is used for the rest of the series.*

*Post the link in the homework channel, starting your message with S1.*

*And remember: if you have an exam or a deadline, that comes first. Message me and we will make it smaller.*

## SLIDE 32 · Six myths, busted (skip if short on time)

*If we have a minute, six myths.*

**CLICK** (six times) *Read each myth. Then click for the truth.*

*V8 is Node: no. Argv index zero is your first argument: no, it is the Node binary. Console dot log is fine for errors: use console dot error. Check document dot title: there is no page. Commit node modules and dot env: never. Npm start with a name passes it: not without the two dashes.*

## SLIDE 33 · Checkpoint

*You made it. Session one is done.*

*Post your info repository in the homework channel as S1. If you are stuck, tag Jessie, or ask in the text channel.*

*Next session, on Thursday: async, and where it actually runs. This is the session that justifies the whole series. See you then, and thank you.*

---

# After the session

**RUN** (in the shared repository, with the finished demo code)

```
git tag session-01
git push --tags
```

- [ ] Post the recording and the homework spec in the chat.
- [ ] Check student repositories for `node_modules` and `.env`. Message anyone who committed them (privately, kindly).
- [ ] Fix broken environments one by one.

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

## If it goes wrong

| Problem | What to do |
|---|---|
| Screen share fails | Say *"one second"*, stop and restart the share. Talk through the slide while it restarts. |
| `node` is not found | The version manager did not set the path. Close and reopen the terminal. If it still fails, carry on with slides only and fix it after. |
| Someone is lost | *"No problem. Watch this one, and we will fix your setup after the session."* |
| You blank | *"Let me read the next point from my notes."* Then read the next italic line. |
| You run out of time | Drop every IF TIME block first. Then the myths slide. Then the package install. |
