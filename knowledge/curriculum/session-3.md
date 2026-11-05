# Session 3 (week 10) — Modules, npm, and the File System

**Pinned idea:** Every dependency is code you didn't write, running with your permissions.

**Objective:** split a program across files, install and evaluate a package, and read and write real files safely.

**Concepts**
- ES Modules: `import`/`export` with `"type": "module"` in `package.json`. CommonJS (`require`) still matters because half the ecosystem uses it. (CS534 covers modules from another angle in lectures 14–15.)
- `package.json`: what each field does; `dependencies` vs `devDependencies`; scripts.
- npm and `node_modules`: what lands on disk, why the folder is enormous, why `package-lock.json` is committed and `node_modules` is not.
- Dependencies are a decision: installed code runs with your permissions; adding a package for a three-line function is a bad trade (remember `left-pad`).
- `fs/promises`: `readFile`, `writeFile`, `readdir`, `stat`, `mkdir({ recursive: true })`. The promise version is the default; `readFileSync` belongs only in startup scripts (session 2 explains why).
- `path`: `join`, `resolve`, `extname`. Concatenating path strings is both a Windows bug and a security hole.
- Environment variables: `process.env`, `.env` files, and why secrets never enter Git.

**Live build:** a ~20-line async directory scanner (names and sizes, sorted); a hardcoded `/` separator fixed by `path.join`; reading `process.env` with a fail-fast check at startup; writing `.gitignore` line by line.

**Classwork:** add the file's last-modified time as a fourth column, from the same `stat()` result.

**Homework:** extend the scanner into a utility that takes a folder path argument and reports total file count, total size and the largest file; a nonexistent folder gives a readable message, not a stack trace.
**Acceptance:** works on any folder, fails gracefully on a bad path, uses `path.join` throughout.

**Common mistakes**
- Committing `node_modules`. Not committing `package-lock.json` (the opposite error).
- `try`/`catch` around an async call with no `await` — the catch never fires.
- Assuming the current working directory is where the script lives; it's where you ran the command.
