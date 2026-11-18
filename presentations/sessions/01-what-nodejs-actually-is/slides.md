---
theme: ../../theme
title: "Session 1 · What Node.js Actually Is, and How a Project Is Put Together"
layout: jessie
mascot: none
clicks: 1
---

<Cover :n="1" title="What Node.js Actually Is, and How a Project Is Put Together" when="Tue 17 Nov · 20:00" pinned="JavaScript is a language. The runtime decides what it can touch." />

---
layout: jessie
mascot: "waving|coding|coding|thinking|happy"
say: "Hi! I am Jessie.|First: what is inside Node?|Then: what changes on a server.|Then: meet process.|Then: how a project is put together.|And your first npm project!"
clicks: 5
transition: jump
---

<div class="s-head"><div class="j-kicker">Today · up to 90 minutes</div><h1 class="j-title">What we'll do</h1></div>
<div class="s-agenda">
  <div v-click class="row"><div class="num">1</div><div class="txt">Engine vs runtime<small>what V8 is, and what Node adds</small></div></div>
  <div v-click class="row"><div class="num">2</div><div class="txt">What disappears, what appears<small>no window, but a filesystem</small></div></div>
  <div v-click class="row"><div class="num">3</div><div class="txt">Meet <code>process</code><small>argv, exit codes, stdout vs stderr</small></div></div>
  <div v-click class="row"><div class="num">4</div><div class="txt">How a project is put together<small>modules, <code>package.json</code>, <code>.env</code></small></div></div>
  <div v-click class="row"><div class="num">5</div><div class="txt">Homework: the <code>info</code> project<small>your first real npm project</small></div></div>
</div>

---
layout: jessie
mascot: none
clicks: 2
---

<div class="s-head"><div class="j-kicker">Welcome</div><h1 class="j-title">What this <span class="j-hl">is</span></h1></div>

<div class="pts">

- **Ten optional sessions** of up to ninety minutes. No grades, no attendance, no effect on CS534.
- By session 10 you will have **a working, tested API with login**, on GitHub, that you can explain.
- Two voice channels: this one for sessions, and **Collab Room** for working together any time. I am not in Collab Room.

</div>

<div v-click class="rule"><b>Your university courses come first.</b> CS534 has no homework, so the homework here is <b>extra</b> work on top. Your other subjects do have deadlines and exams: if you have to choose, choose them.</div>

<div v-click class="note">Environment check right now: <code>node -v</code>, <code>npm -v</code>, <code>git --version</code>. Anyone broken gets paired up.</div>


---
layout: jessie
mascot: "thinking|thinking|laughing"
say: "Hmm... is it?|Nope!|Told you so!"
clicks: 2
---

<div class="s-question">
  <h1 class="j-title">Is JavaScript a <span class="j-hl">browser</span> feature?</h1>
  <div v-click class="answer j-glitch">Nope.</div>
  <div v-click class="why">It never was. Node gives the same language a different set of powers.</div>
</div>

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">The framing</div><h1 class="j-title">Same language, <span class="j-hl">different powers</span></h1></div>

<div class="cols">
<div class="pn">

#### Browser

Your code is a **guest on a stranger's machine**, sandboxed accordingly. A page, a window, the DOM.

</div>
<div class="pn">

#### Server (Node)

Your code **owns the machine**. A filesystem, arguments, environment variables, a socket you listen on.

</div>
</div>

<div v-click class="rule">Same language, <b>different standard library, different threat model</b>. Pinned sentence: JavaScript is a language; the runtime decides what it can touch.</div>


---
layout: jessie
mascot: "coding|thinking|thinking|happy|celebrating"
say: "Let us build it up.|V8 first.|Then libuv.|Then the Node APIs.|Your code runs through all of it."
clicks: 4
---

<div class="s-head"><div class="j-kicker">01 · Engine vs runtime</div><h1 class="j-title">What's inside Node?</h1></div>

<Stack />

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">01 · Engine vs runtime</div><h1 class="j-title">V8 only <span class="j-hl">runs JavaScript</span></h1></div>

<div class="pts">

- An **engine** parses and executes JavaScript. That is **all** it does.
- It cannot open a file or listen on a port. It has no concept that such things exist.
- A **runtime** wraps an engine and hands it the outside world.
- Node is V8 plus **libuv** (the event loop and I/O), plus the Node APIs. We come back to libuv on Thursday.

</div>

<div v-click class="rule bad">"V8 is Node" is wrong: they are different things, and one contains the other. Worth correcting every time.</div>


---
layout: jessie
mascot: "thinking|happy|happy|startled"
say: "Engines first...|V8 runs Chrome, Node and Deno.|Firefox runs SpiderMonkey.|Bun uses JavaScriptCore!"
clicks: 3
---

<div class="s-head"><div class="j-kicker">01 · Engine vs runtime</div><h1 class="j-title">Engines and runtimes</h1></div>

<Engines />

---
layout: jessie
mascot: "thinking|startled|happy"
say: "What does a server lose?|Goodbye, window!|...and gains a filesystem."
clicks: 2
---

<div class="s-head"><div class="j-kicker">02 · The swap</div><h1 class="j-title">What changes on a server</h1></div>

<Swap />

---
layout: jessie
mascot: "thinking|happy|coding"
say: "Predict first!|A browser has a window, no process.|Node has a process, no window."
clicks: 2
transition: jump
---

<div class="s-head"><div class="j-kicker">02 · Try it</div><h1 class="j-title">Predict the output</h1></div>

<Predict />

---
layout: jessie
mascot: none
clicks: 2
---

<div class="s-head"><div class="j-kicker">Live build · 1 to 3</div><h1 class="j-title">The same <span class="j-hl">three lines</span>, two places</h1></div>

```js
// three.js
console.log(typeof window);
console.log(typeof document);
console.log(typeof process);
```

<div v-click class="tbl sm">

| Where | window | document | process |
|---|---|---|---|
| browser console | `object` | `object` | `undefined` |
| `node three.js` | `undefined` | `undefined` | `object` |

</div>

<div v-click class="rule">The output difference <b>is the entire session in one screen</b>. Ask for predictions before pressing Enter.</div>


---
layout: jessie
mascot: "coding|startled|thinking"
say: "Run it...|Whoa!|That is the lesson."
clicks: 2
---

<div class="s-head"><div class="j-kicker">02 · Try it</div><h1 class="j-title">Ask Node for a <span class="j-hl">document</span></h1></div>

<ErrorDemo />

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">Live build · 2 to 4</div><h1 class="j-title">The whole stack, the <span class="j-hl">REPL</span></h1></div>

```text
$ node -p "process.versions"        # point at v8 and uv
$ node                              # the REPL
> 2 + 2
4
> const add = (a, b) => a + b
> add(2, 3)
5
```

<div v-click class="pts sm">

- Move the same code into **`add.js`** and run `node add.js`: **a file, not a page**.
- Install Node with a **version manager** (`fnm install --lts`), not the system package manager: you choose the version, and updates do not break other projects.

</div>


---
layout: jessie
mascot: "coding|thinking|thinking|happy"
say: "node info.js Nino|argv[0] is the binary.|argv[1] is the script.|argv[2] is YOUR argument!"
clicks: 3
---

<div class="s-head"><div class="j-kicker">03 · Meet process</div><h1 class="j-title">Arguments live in <span class="j-hl">argv</span></h1></div>

<ArgvStepper />

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">Live build · 5</div><h1 class="j-title"><span class="j-hl">process.argv</span> in practice</h1></div>

```js
// info.js
console.log(process.argv);
```

<div class="j-term">

```text
$ node info.js Nino
[ '/usr/bin/node', '/home/you/session-01/info.js', 'Nino' ]
```

</div>

<div v-click class="rule">Index <b>0</b> is the Node binary, <b>1</b> is the script, <b>your arguments start at 2</b>. Everyone hits this once.</div>


---
layout: jessie
mascot: "thinking|happy|startled|coding"
say: "Two pipes out of a program.|console.log goes to stdout.|console.error goes to stderr.|Exit code 1 means it failed."
clicks: 3
transition: jump
---

<div class="s-head"><div class="j-kicker">03 · Meet process</div><h1 class="j-title">Two pipes, one screen</h1></div>

<Pipes />

---
layout: jessie
mascot: none
clicks: 2
---

<div class="s-head"><div class="j-kicker">Live build · 6</div><h1 class="j-title">Exit codes and <span class="j-hl">two pipes</span></h1></div>

```js
const name = process.argv[2];

if (!name) {
  console.error("error: name required");     // stderr
  process.exit(1);                            // a non-zero code means failure
}

console.log(`Hello, ${name}!`);               // stdout
```

<div v-click class="tbl sm">

| Command | Screen | `out.txt` |
|---|---|---|
| `node info.js Nino > out.txt` | nothing | `Hello, Nino!` |
| `node info.js > out.txt` | **the error** | empty |

</div>

<div v-click class="note">The error went down the <b>other pipe</b>. Exit code: <code>echo $?</code> on macOS and Linux, <code>$LASTEXITCODE</code> in PowerShell (say both once). Use <code>&gt;</code> only: <code>2&gt;</code> behaves differently in PowerShell.</div>


---
layout: jessie
mascot: "thinking|coding|thinking|happy"
say: "Two ways to split code into files.|import and export: the modern way.|require: the older way.|Pick one per project!"
clicks: 3
---

<div class="s-head"><div class="j-kicker">04 · A project</div><h1 class="j-title">Two module <span class="j-hl">styles</span></h1></div>

<Modules />

---
layout: jessie
mascot: none
clicks: 2
---

<div class="s-head"><div class="j-kicker">Live build · 7</div><h1 class="j-title">Make it a <span class="j-hl">project</span></h1></div>

<div class="cols">
<div class="pn">

#### package.json

```json
{
  "name": "session-01",
  "type": "module",
  "scripts": {
    "start": "node info.js"
  }
}
```

</div>
<div class="pn">

#### greet.js

```js
export function greet(name, word = "Hello") {
  return `${word}, ${name}!`;
}
```

</div>
</div>

<div v-click class="j-term">

```text
$ npm start -- Nino
$ node --watch info.js Nino      (edit greet.js, save: it restarts)
```

</div>

<div v-click class="note">The <code>--</code> matters: without it npm swallows the argument. In <code>info.js</code>: <code>import { greet } from "./greet.js";</code> and <code>console.log(greet(name));</code></div>


---
layout: jessie
mascot: "coding|thinking|thinking|happy|happy"
say: "Meet package.json.|type picks the module style.|scripts are named commands.|dependencies: needed to run.|Dev ones: only while building!"
clicks: 4
---

<div class="s-head"><div class="j-kicker">04 · A project</div><h1 class="j-title">What's in <code class="hwcode">package.json</code></h1></div>

<PackageJson />

---
layout: jessie
mascot: none
clicks: 2
---

<div class="s-head"><div class="j-kicker">Live build · 8</div><h1 class="j-title">Two module <span class="j-hl">errors</span></h1></div>

<div class="tbl sm">

| You do | You read |
|---|---|
| `"type": "commonjs"`, then `import` | `SyntaxError: Cannot use import statement outside a module` |
| `require(...)` in a `"type": "module"` project | `ReferenceError: require is not defined in ES module scope` |

</div>

<div v-click class="rule">The second one is the mistake students really make. Show it in a scratch file, thirty seconds, then delete it.</div>

<div v-click class="note">A <code>package.json</code> with <b>no</b> <code>"type"</code> field only prints a <code>MODULE_TYPELESS_PACKAGE_JSON</code> warning on Node 24 and 26, but older Node versions fail on it. Always set the field.</div>


---
layout: jessie
mascot: "thinking|startled|happy|coding"
say: "What goes into Git?|node_modules is huge. Keep it out!|The lock file pins exact versions.|Secrets stay out too. .gitignore keeps it tidy."
clicks: 3
---

<div class="s-head"><div class="j-kicker">04 · A project</div><h1 class="j-title">What goes into <span class="j-hl">Git</span></h1></div>

<ProjectFiles />

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">Live build · 9</div><h1 class="j-title">A package, and <span class="j-hl">what appears</span></h1></div>

```text
$ npm install chalk
```

<div class="pts sm">

- **`node_modules`**: look how big it is.
- **`package-lock.json`**: exact versions, so everyone installs the same tree.
- A new line in **`dependencies`**.

</div>

<div v-click class="rule"><code>dependencies</code> are needed to run. <code>devDependencies</code> only while building (this starts to matter in session 5). Commit the lock file; never commit <code>node_modules</code>. Then <code>npm uninstall chalk</code>: the project stays clean.</div>


---
layout: jessie
mascot: "thinking|startled|happy|coding"
say: "Where do settings live?|Not in the code!|A .env file keeps them in one place.|And it never goes into Git."
clicks: 3
transition: jump
---

<div class="s-head"><div class="j-kicker">04 · A project</div><h1 class="j-title">Settings live in the <span class="j-hl">environment</span></h1></div>

<EnvFile />

---
layout: jessie
mascot: none
clicks: 2
---

<div class="s-head"><div class="j-kicker">Live build · 10</div><h1 class="j-title">Settings, and what stays <span class="j-hl">out of Git</span></h1></div>

<div class="cols">
<div class="pn">

#### info.js

```js
console.log(greet(name, process.env.GREETING));
```

Missing: `GREETING` is `undefined`, so you still get `Hello`.

</div>
<div class="pn">

#### .env

```text
GREETING=Hi
```

```text
$ node --env-file=.env info.js Nino
Hi, Nino!
```

</div>
</div>

<div v-click class="tbl sm">

| File | Content | In Git? |
|---|---|---|
| `.gitignore` | `node_modules` and `.env` | yes |
| `.env.example` | `GREETING=` (names, no values) | yes |
| `.env` | the real values | **never** |

</div>

<div v-click class="note">A missing file stops <code>--env-file</code> with <code>not found</code>; newer Node versions also have <code>--env-file-if-exists</code>. Mention it once. Sessions 5, 7 and 8 read the port, the database address and the token secret this way.</div>


---
layout: jessie
mascot: "thinking|startled|laughing"
say: "A package for three lines of code?|Nope!|Every dependency is a decision."
clicks: 2
---

<div class="s-question">
  <h1 class="j-title">Is a package for a <span class="j-hl">three-line</span> function a good trade?</h1>
  <div v-click class="answer j-glitch">Nope.</div>
  <div v-click class="why">Installed code runs with your permissions. Every dependency is a decision, not a convenience.</div>
</div>

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">Dependencies</div><h1 class="j-title">Every package is a <span class="j-hl">decision</span></h1></div>

<div class="pts">

- Installed code **runs with your permissions**.
- A package for a three-line function is a bad trade. (Mention `left-pad`, briefly.)
- Ask: how much do I use, who maintains it, what else does it pull in?

</div>

<div v-click class="rule">A dependency you can replace with three lines of your own is a liability, not a convenience.</div>


---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">Watch out</div><h1 class="j-title">The usual <span class="j-hl">mistakes</span></h1></div>

<div class="tbl sm">

| Mistake | Why it hurts | Fix |
|---|---|---|
| "V8 is Node" | one contains the other | engine vs runtime |
| `process.argv[0]` as the first argument | it is the Node binary | read `[2]` |
| `console.log` for errors | stdout and stderr are different pipes | `console.error` |
| reaching for `document` | a browser habit | it fades by session 3 |
| committing `node_modules` | enormous, rebuildable | `.gitignore` |
| committing `.env` | a leaked secret, even in a private repo | ignore it; rotate anything real |
| not committing `package-lock.json` | different versions on different machines | commit it |
| `require` in a `"type": "module"` project | `require is not defined` | use `import` |
| forgetting `--` in `npm start -- Nino` | npm swallows the argument | add `--` |

</div>


---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">Classwork · 20 minutes</div><h1 class="j-title">Two <span class="j-hl">exercises</span></h1></div>

<div class="cols">
<div class="pn">

#### Extend info.js

Print `process.cwd()` and `process.pid` as well.

*Done when it prints four facts about the process, not three.*

</div>
<div class="pn">

#### Its own module

`greet.js` exports a function; `info.js` imports it; `npm start -- Nino` still works.

*Done when the greeting code is out of `info.js` and the `start` script is in `package.json`.*

</div>
</div>

<div v-click class="note">State the acceptance first, then go quiet in the voice channel and watch the text channel. Most finish both in under fifteen minutes.</div>


---
layout: jessie
mascot: "coding|coding|coding|coding|coding|coding|happy"
say: "Your homework!|An npm project.|Version, platform, arch.|Greet a name, from greet.js.|No name? Exit 1.|Push it, no node_modules!|That is what done looks like."
clicks: 6
---

<div class="s-head"><div class="j-kicker">Homework</div><h1 class="j-title">the <code class="hwcode">info</code> project</h1></div>

<Homework />

---
layout: jessie
mascot: none
clicks: 1
---

<div class="s-head"><div class="j-kicker">Homework · about 45 minutes</div><h1 class="j-title">What <span class="j-hl">done</span> looks like</h1></div>

<div class="tbl sm">

| Check | Passes when |
|---|---|
| greeting | `npm start -- Nino` prints a greeting, word from `GREETING` (default `Hello`) |
| failure | `npm start` prints an error on stderr and `echo $?` shows `1` |
| project | `package.json` has `"type": "module"` and a `start` script |
| Git | `node_modules` **not** in the repository; `.env` not in it; `.env.example` is |

</div>

<div v-click class="rule">Push it to a repository. <b>That repository is used for the rest of the series.</b></div>


---
layout: jessie
mascot: "thinking|laughing|laughing|laughing|laughing|laughing|celebrating"
say: "Think you know?|Myth one...|Myth two...|Myth three...|Myth four...|Myth five...|Six myths, busted!"
clicks: 6
transition: jump
---

<div class="s-head"><div class="j-kicker">Watch out</div><h1 class="j-title">Six myths, busted</h1></div>

<FlipCards />

---
layout: jessie
mascot: none
clicks: 1
---

<Finale>
  <div class="s-finale">
    <div>
      <div class="j-kicker">Checkpoint</div>
      <h1 class="j-title">You made it! <span class="j-hl">Session 1</span> ✓</h1>
      <ul>
        <li>Post your <code>info</code> repository in <b>#homework</b> as <code>S1</code></li>
        <li>Stuck? Tag me: <code>@Jessie</code></li>
        <li class="j-green">Next: Async, and where it actually runs</li>
      </ul>
    </div>
    <Mascot pose="celebrating" :size="440" />
  </div>
</Finale>
