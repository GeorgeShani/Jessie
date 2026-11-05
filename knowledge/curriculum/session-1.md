# Session 1 (week 8) — What Node.js Actually Is

**Pinned idea:** JavaScript is a language; the runtime decides what it can touch.

**Objective:** JavaScript was never a browser feature; Node gives the same language a different set of powers.

**Concepts**
- Engine vs runtime. V8 parses and executes JavaScript — that's all. It can't open a file or listen on a port. A *runtime* wraps an engine and hands it the outside world.
- Engines: V8 (Chrome, Node), SpiderMonkey (Firefox), JavaScriptCore (Safari, Bun). Runtimes: Node.js (V8 + libuv, the incumbent, huge ecosystem), Deno and Bun (newer, differently compromised, not better just for being newer).
- On a server these disappear: `document`, `window`, the DOM, `alert`, `localStorage`. These appear: a filesystem, `process` (arguments, environment variables, exit codes), a network socket you can *listen on*.
- Same language, different standard library, different threat model: in the browser your code is a guest in a sandbox; on the server it owns the machine.

**Live build:** the same three-line script (`typeof window`, `typeof document`, `typeof process`) in the browser console and in `node`; `node -p "process.versions"` (V8 and libuv versions); installing Node through a version manager (fnm/nvm), not the system package manager; the REPL vs a script file; `console.log(document)` throws `ReferenceError` — "this error is the whole lesson".

**Classwork:** extend `info.js` to also print `process.cwd()` and `process.pid` (four facts, not three).

**Homework — `info.js`:** print Node version, platform and CPU architecture from `process`; take a name as a command-line argument and greet it; exit with code 1 and a message on stderr if no name was given. Push it to the repository.
**Acceptance:** `node info.js Nino` prints a greeting; `node info.js` prints an error and `echo $?` shows 1.

**Common mistakes**
- "V8 is Node." They're different things; one contains the other.
- `process.argv[0]` is the Node binary, `[1]` the script path, your arguments start at `[2]`.
- Using `console.log` for errors — use `console.error`; stdout and stderr are different pipes.
- Reaching for `document` / `window` out of browser habit — there's no page.
