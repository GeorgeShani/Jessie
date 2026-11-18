# Session 1 script: What Node.js Actually Is, and How a Project Is Put Together

**Tuesday 17 November, 20:00 · up to 90 minutes · the deck: `presentations/sessions/01-what-nodejs-actually-is`**

**Pinned sentence:** *JavaScript is a language. The runtime decides what it can touch.*

---

## How to read this script

| You see | It means |
|---|---|
| *Text in italics* | **Say this out loud**, word for word. Everything else is an instruction to you. |
| **SLIDE 5** | Press the key to go to that slide. The slide number is in the bottom right of the deck. |
| **CLICK** | Press the right arrow once. The next item appears on the slide. |
| **VS CODE** | Switch to VS Code and do the thing described. |
| **TYPE** | Type this code. Type it, do not paste it. |
| **RUN** | Run this command in the terminal. |
| **YOU SEE** | What should appear. If it does not, see the "If it goes wrong" line. |
| **ASK** | Ask the room and wait. Count to five in your head before you speak again. |
| **IF YOU BLANK** | A sentence you can say to get going again. |

**Three rules for nerves.** Speak slowly: the script is written in short sentences on purpose, so each one is a breath. You may read it. Nobody minds. If you lose your place, say *"let me look at my notes for a second"* and look. That is allowed.

---

## Before the session (15 minutes before)

- [ ] Deck open: `cd presentations`, then `node scripts/run.mjs dev 1`, open the address it prints, press **F** for full screen.
- [ ] VS Code open on a new empty folder called `session-01`. Terminal open at the bottom. Font size large (Ctrl and plus, until the back row can read it).
- [ ] A browser tab open with the developer console ready (F12, Console).
- [ ] Discord: voice channel joined, screen share working, the text channel open on a second screen.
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

If you fall behind: drop slide 32 (the myths) and the package install first. **Never cut** the three-lines demo, `process.argv`, or the exit code.

---

# 0 to 10 minutes · Welcome

## SLIDE 1 · Cover

**DO:** Wait until people are in the channel. Look at the cover slide.

*Hello everyone, and welcome. I am glad you are here.*

*This is session one of ten. Today is about what Node.js actually is, and how a project is put together.*

*Before we start, there is one sentence I want you to remember all series. I will put it in the text channel too.*

**CLICK** is not needed on the cover.

*JavaScript is a language. The runtime decides what it can touch.*

*By the end of today you will understand that sentence, and you will have your first real project.*

## SLIDE 2 · What we'll do

**CLICK** once for each row. Read the row, then click.

*Here is today. Five parts.*

**CLICK** *One: engine versus runtime. What V8 is, and what Node adds.*

**CLICK** *Two: what disappears and what appears when JavaScript leaves the browser.*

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

*Type these three commands. Put a thumbs up in the chat when all three print a version.*

**ASK** *Is anyone stuck?* Wait. Pair anyone who is broken with someone who is fine, in the Collab Room, or fix them after the session.

*If you are broken, do not worry. We will fix it after. Just follow along by watching.*

---

# 10 to 20 minutes · Engine versus runtime

## SLIDE 4 · "Is JavaScript a browser feature?"

*Here is a question. Is JavaScript a browser feature?*

**ASK** Wait for answers.

**CLICK** *Nope.*

**CLICK** *It never was. Node gives the same language a different set of powers.*

## SLIDE 5 · Same language, different powers

*Look at these two boxes.*

*In the browser, your code is a guest on a stranger's machine. It is sandboxed. It gets a page, a window, and the document.*

*On a server, with Node, your code owns the machine. It gets a file system, arguments, environment variables, and a socket it can listen on.*

**CLICK** *So: same language, different standard library, different threat model. That is the sentence from the beginning. The runtime decides what the language can touch.*

## SLIDE 6 · What's inside Node?

*Let us build Node up, one layer at a time.*

**CLICK** *First, V8. V8 is an engine. It parses and runs JavaScript. That is all it does.*

**CLICK** *Next, libuv. This is the part that handles the event loop, the thread pool, and sockets. We come back to it on Thursday.*

**CLICK** *Then the Node APIs: fs, http, process, path. These are what give JavaScript the outside world.*

*Together, V8 plus libuv plus the APIs is what we call the runtime. Node dot js is an engine plus the outside world.*

**CLICK** *And your code, like console dot log hi, runs down through all of it.*

## SLIDE 7 · V8 only runs JavaScript

*Let me be exact about this.*

*An engine parses and executes JavaScript. That is all.*

*It cannot open a file. It cannot listen on a port. It does not even know such things exist.*

*A runtime wraps an engine and hands it the outside world.*

*Node is V8, plus libuv, plus the Node APIs.*

**CLICK** *One thing to remember: people say "V8 is Node". That is wrong. They are different things, and one contains the other. I will correct this every time I hear it.*

## SLIDE 8 · Engines and runtimes

**CLICK** *First engine: V8. It runs Chrome, Node, and Deno.*

**CLICK** *Second: SpiderMonkey. That is Firefox.*

**CLICK** *Third: JavaScriptCore. That is Safari, and also Bun.*

*Deno and Bun are newer runtimes. They are not better just because they are newer. They are different trade-offs. We use Node because it is the incumbent, and the ecosystem is enormous.*

## SLIDE 9 · What changes on a server

**CLICK** *In the browser you have document, window, the DOM, alert, and local storage. On a server, all of these are gone.*

*Every browser habit that assumed a page is now a runtime error.*

**CLICK** *And what do you gain? A file system. The process object. A socket you can listen on, instead of only calling out.*

*Same language. Different powers. In the browser you are a guest in a sandbox. On the server you own the machine.*

*That means you are also responsible. A server can delete files. We will keep that in mind all series.*

---

# 20 to 30 minutes · The same code in two places

## SLIDE 10 · Predict the output

*Now we try it. Three lines.*

**ASK** *Before I run it, predict. In the browser, what does type of window print? Type of document? Type of process?* Wait. Take a few answers in the chat.

*Remember: type of an undefined name gives the word undefined, it does not crash.*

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

**RUN**

```
node oops.js
```

**CLICK** *(on the slide, this is the same error)*

**YOU SEE** `ReferenceError: document is not defined`

*Read it with me. Reference error: document is not defined.*

**CLICK** *This error is the whole lesson. There is no page here. If you ever see this error, you wrote browser code that is running on a server.*

**DO:** Delete `oops.js` if you like.

## SLIDE 13 · The whole stack, the REPL

*Now let us look at the whole stack in one command.*

**RUN**

```
node -p "process.versions"
```

**YOU SEE** a list of versions.

*Look for two lines. V8, and uv. That is libuv. They are both inside this one program.*

*Now the REPL. REPL means read, evaluate, print, loop.*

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

*Press Control and C twice to leave.*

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

*A file, not a page. That is the difference.*

*One more thing. Node came to my machine from a version manager, with a command called fnm install dash dash lts, not from the system package manager. That way you choose the version, and updates do not break other projects.*

---

# 30 to 43 minutes · Meet process

## SLIDE 14 · Arguments live in argv

**VS CODE** Create `info.js`.

**TYPE**

```js
console.log(process.argv);
```

*Let me show you how a program receives arguments.*

**CLICK** *I type node, info dot js, Nino.*

**CLICK** *Node splits that into pieces. The first piece, index zero, is the Node binary.*

**CLICK** *Index one is your script.*

**CLICK** *And index two, finally, is your first argument. Your arguments start at two. Everyone gets this wrong once.*

**RUN**

```
node info.js Nino
```

**YOU SEE** an array of three strings, ending in `Nino`.

## SLIDE 15 · process.argv in practice

*This is the same thing on a slide, for reference. The array has three entries. The user's argument is the third one.*

## SLIDE 16 · Two pipes, one screen

*Now two pipes. A program has two ways to talk to you.*

**CLICK** *One: console dot log goes to standard output. Stdout.*

**CLICK** *Two: console dot error goes to standard error. Stderr.*

*On your screen they look the same. But they are different pipes, and that matters later.*

**CLICK** *Finally, the exit code. Zero means success. Anything else means failure. Process dot exit one means: I failed.*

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

*If there is no name, I print an error and exit with one. Otherwise I greet.*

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

*One, which means failure. I say both versions because some of you are on Windows and some are not.*

*Now the two pipes. Let me send the normal output into a file.*

**RUN**

```
node info.js Nino > out.txt
```

**YOU SEE** nothing on the screen.

*Nothing printed. It went into the file.*

**DO:** Open `out.txt`. It holds `Hello, Nino!`.

**RUN**

```
node info.js > out.txt
```

**YOU SEE** the error on the screen. `out.txt` is now empty.

*Look: the error still appears on the screen, and the file is empty. The error went down the other pipe. That is why we use console dot error for errors.*

*Use only the greater-than sign. The version with a two in front behaves differently in PowerShell.*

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

## SLIDE 19 · Make it a project

*Let us make our script a real project.*

**RUN**

```
npm init -y
```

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

*Type module, so we can use import. And a start script, so I can say npm start.*

**VS CODE** Create `greet.js`.

**TYPE**

```js
export function greet(name, word = "Hello") {
  return `${word}, ${name}!`;
}
```

*This is a function in its own file. I export it.*

**VS CODE** In `info.js`, add this at the top.

**TYPE**

```js
import { greet } from "./greet.js";
```

*Now replace the last line.*

**TYPE**

```js
console.log(greet(name));
console.log(`Node ${process.version} · ${process.platform} · ${process.arch}`);
```

**RUN**

```
npm start -- Nino
```

**YOU SEE** `Hello, Nino!` and a line with the Node version, platform, and architecture.

*Notice the two dashes. Without them, npm keeps the argument for itself. With them, it passes Nino to my script.*

**RUN**

```
node --watch info.js Nino
```

**DO:** Open `greet.js`, change `"Hello"` to `"Hi"`, save.

**YOU SEE** the program restarts and prints `Hi, Nino!`.

*That is watch mode. Save, and it restarts. Press Control and C to stop.*

## SLIDE 20 · What's in package.json

*Let us look at what is in this file.*

**CLICK** *Type. Which module style. Module means import.*

**CLICK** *Scripts. Named commands. Npm start runs the start one.*

**CLICK** *Dependencies. Code your program needs to run.*

**CLICK** *Dev dependencies. Code you only need while building and testing. We will use this from session five.*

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

*Require does not exist in an import project. Thirty seconds, now I delete it.*

**DO:** Delete `cjs.js`.

**CLICK** (on the slide, the note) *One more detail. If there is no type field at all, newer Node only prints a warning. Older Node fails. So always set the field.*

## SLIDE 22 · What goes into Git

*What is in this folder, and what goes into Git?*

**CLICK** *Your code and package dot json, yes.*

**CLICK** *Node modules: never. npm can rebuild it. It is huge.*

**CLICK** *Package lock dot json: always commit it. It pins exact versions.*

**CLICK** *And the dot env file, which holds your secrets: never. We commit dot env dot example, with names and no values. A dot gitignore lists what stays out.*

## SLIDE 23 · A package, and what appears

*Let us install a package and see what appears.*

**RUN**

```
npm install chalk
```

**DO:** Open `node_modules`, scroll a little. Open `package-lock.json` for ten seconds. Point at the new `dependencies` line in `package.json`.

*Look how big node modules is. For one small package. The lock file records exact versions, so everyone installs the same thing. And package dot json has a new line under dependencies.*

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

**CLICK** *And now with a dot env file.*

## SLIDE 25 · Settings, and what stays out of Git

**VS CODE** In `info.js`, change the greeting line.

**TYPE**

```js
console.log(greet(name, process.env.GREETING));
```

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

**RUN**

```
node --env-file=.env info.js Nino
```

**YOU SEE** `Hi, Nino!`

*Now the file supplies the value. I change my start script so I do not have to type that every time.*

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

**VS CODE** Create `.env.example`.

**TYPE**

```
GREETING=
```

**RUN**

```
git init
git status
```

**YOU SEE** `node_modules` and `.env` are **not** listed. `.env.example` and `package-lock.json` are.

*Dot env holds real values and stays out. Dot env dot example holds only the names, and goes in. This is a habit you will use all series, for the port, the database address, and the token secret.*

**CLICK** (on the slide) *One detail: if the file is missing, dash dash env dash file stops with not found. Newer Node also has env file if exists. I mention it once.*

*At this point your folder has info dot js, greet dot js, package dot json, the lock file, dot gitignore, dot env dot example, and your own dot env. That is exactly the homework project.*

## SLIDE 26 · Is a package for three lines a good trade?

*A question. Is a package for a three-line function a good trade?*

**CLICK** *Nope.*

**CLICK** *Installed code runs with your permissions. Every dependency is a decision, not a convenience.*

## SLIDE 27 · Every package is a decision

*Here is the point. Installed code runs with your permissions. A package for three lines is a bad trade.*

*Once, a tiny package called left-pad was removed from the internet, and thousands of projects broke. It was a handful of lines.*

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

---

# 65 to 85 minutes · Classwork

**STAY** on slide 30 (or 29).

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

## If it goes wrong

| Problem | What to do |
|---|---|
| Screen share fails | Say *"one second"*, stop and restart the share. Talk through the slide while it restarts. |
| `node` is not found | The version manager did not set the path. Close and reopen the terminal. If it still fails, carry on with slides only and fix it after. |
| Someone is lost | *"No problem. Watch this one, and we will fix your setup after the session."* |
| You blank | *"Let me read the next point from my notes."* Then read the next italic line. |
