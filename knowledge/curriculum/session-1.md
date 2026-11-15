# Session 1 — What Node.js Actually Is, and How a Project Is Put Together

**Pinned idea:** JavaScript is a language; the runtime decides what it can touch.

**Objective:** JavaScript was never a browser feature; Node gives the same language a different set of powers, and a Node project has a layout: modules, `package.json`, npm.

**Concepts**
- Engine vs runtime. V8 parses and executes JavaScript — that's all. It can't open a file or listen on a port. A *runtime* wraps an engine and hands it the outside world.
- Engines: V8 (Chrome, Node), SpiderMonkey (Firefox), JavaScriptCore (Safari, Bun). Runtimes: Node.js (V8 + libuv, the incumbent, huge ecosystem), Deno and Bun (newer, differently compromised, not better just for being newer).
- On a server these disappear: `document`, `window`, the DOM, `alert`, `localStorage`. These appear: a filesystem, `process` (arguments, environment variables, exit codes), a network socket you can *listen on*.
- Same language, different standard library, different threat model: in the browser your code is a guest in a sandbox; on the server it owns the machine.
- ES Modules (`import`/`export`, switched on with `"type": "module"` in `package.json`) and CommonJS (`require`), which half the ecosystem still uses.
- `package.json`: what each field does; `dependencies` vs `devDependencies`; scripts. What lands in `node_modules`, and why `package-lock.json` is committed and `node_modules` is not.
- Configuration lives in the environment: `process.env` holds values the program is started with; a `.env` file keeps them in one place, `node --env-file=.env` loads it, and the file never enters Git: a `.env.example` with the names and no values is committed instead. Sessions 5, 7 and 8 read the port, the database address and the token secret this way.
- Dependencies are a decision: installed code runs with your permissions. A package for a three-line function is a bad trade.

**Live build:** the same three-line script (`typeof window`, `typeof document`, `typeof process`) in the browser console and in `node`; `node -p "process.versions"` (V8 and libuv versions); installing Node through a version manager (fnm/nvm), not the system package manager; the REPL vs a script file; `process.argv`, `process.exit(1)` and `console.error`; `process.env.GREETING` (`undefined` when missing, then set in a `.env` file and run with `node --env-file=.env`); turning the script into an npm project (`npm init -y`, `"type": "module"`, a `start` script, `greet` in its own file); `npm start -- Nino` and `node --watch`; setting `"type": "commonjs"` to read `Cannot use import statement outside a module` (a missing `"type"` field only prints a warning on Node 24 and 26), then `require` inside a `"type": "module"` project to read `require is not defined in ES module scope`; installing one small package and looking at `node_modules`, the lock file and `package.json`; a `.gitignore` with `node_modules` and `.env`, and a committed `.env.example`; `console.log(document)` throws `ReferenceError` — "this error is the whole lesson".

**Classwork:** extend `info.js` to also print `process.cwd()` and `process.pid` (four facts, not three); move the greeting into its own module `greet.js` so `npm start -- Nino` still works.

**Homework — an npm project `info`:** with `"type": "module"`, a `start` script and a `.gitignore`; `info.js` prints the Node version, platform and CPU architecture from `process`, takes a name from the command line and greets it using `greet.js` (the greeting word, `GREETING`, default `Hello`, read from the environment through `.env`), and exits with code 1 and a message on stderr if no name was given. Push it to a repository, which you will use for the rest of the series. (about 45 minutes)
**Acceptance:** `npm start -- Nino` prints a greeting; `npm start` prints an error and `echo $?` shows 1; `package.json` has `"type": "module"` and a `start` script; `node_modules` is not in the repository; `.env` is not in the repository and `.env.example` is.

**Common mistakes**
- "V8 is Node." They're different things; one contains the other.
- `process.argv[0]` is the Node binary, `[1]` the script path, your arguments start at `[2]`.
- Using `console.log` for errors — use `console.error`; stdout and stderr are different pipes.
- Reaching for `document` / `window` out of browser habit — there's no page.
- Committing `node_modules` or `.env` (never; a secret that was committed counts as leaked), or not committing `package-lock.json` (always commit it).
- Mixing the module styles: `require` in a `"type": "module"` project gives `require is not defined in ES module scope`, and `import` in a project that says `"commonjs"` gives `Cannot use import statement outside a module`. A missing `"type"` field only prints a warning on Node 24 and 26, but set it anyway.
- Forgetting the `--` in `npm start -- Nino`: npm swallows the argument.

**Optional reading:** Introduction to Node.js; Differences between Node.js and the Browser; An introduction to the npm package manager; Run Node.js scripts from the command line (all on nodejs.org/learn).
