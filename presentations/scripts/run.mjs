#!/usr/bin/env node
/**
 * One entry point for the ten decks.
 *
 *   bun run list                     the sessions and where their slides are
 *   bun run dev 3                    open session 3 for editing (http://localhost:3032)
 *   bun run build                    build ALL decks into dist/<n>/ and the site around them (one URL, ten paths: /1/ ... /10/)
 *   bun run build 3                  build only session 3
 *   bun run site                     rewrite only the site files in dist/ (times, landing page, routing)
 *   bun run export 3 [pptx|pdf|png]  export session 3 (needs `bunx playwright install chromium` once)
 *   bun run new 5 [--force]          scaffold session 5's deck from config/server-config.json + its curriculum
 */
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildSite } from "./build-site.mjs";
import { config, curriculum, root, whenText } from "./sessions.mjs";

const sessionsDir = join(root, "sessions");
const slidev = join(root, "node_modules", "@slidev", "cli", "bin", "slidev.mjs");

const pad = (n) => String(n).padStart(2, "0");

function decks() {
  return readdirSync(sessionsDir)
    .filter((d) => /^\d{2}-/.test(d) && existsSync(join(sessionsDir, d, "slides.md")))
    .sort()
    .map((d) => ({ n: Number(d.slice(0, 2)), dir: d, entry: join(sessionsDir, d, "slides.md") }));
}

function deck(arg) {
  const n = Number(arg);
  const found = decks().find((d) => d.n === n);
  if (!found) {
    console.error(`No deck for session "${arg}". Try \`bun run list\`, or \`bun run new ${arg || "<n>"}\`.`);
    process.exit(1);
  }
  return found;
}

function runSlidev(args, { quiet = false } = {}) {
  if (!existsSync(slidev)) {
    console.error("Slidev isn't installed. Run `bun install` in presentations/ first.");
    process.exit(1);
  }
  return spawnSync(process.execPath, [slidev, ...args], { cwd: root, stdio: quiet ? "pipe" : "inherit" });
}

// ───────── config → deck text ─────────

const attr = (s) => String(s).replaceAll("&", "&amp;").replaceAll('"', "&quot;");
/** "Files, Configuration, and Unit Testing with Vitest" → "files-configuration-and-unit-testing" (cut at a whole word, 40 characters at most). */
const slug = (s) => {
  const full = s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return full.length <= 40 ? full : full.slice(0, 41).replace(/-[^-]*$/, "");
};

function scaffold(n, force) {
  const session = config().sessions.find((s) => s.number === n);
  if (!session) {
    console.error(`config/server-config.json has no session ${n}.`);
    process.exit(1);
  }
  const existing = readdirSync(sessionsDir).find((d) => d.startsWith(pad(n) + "-"));
  const dir = join(sessionsDir, existing ?? `${pad(n)}-${slug(session.title)}`);
  if (existsSync(join(dir, "slides.md")) && !force) {
    console.log(`Session ${n} already has a deck (${dir}). Use --force to overwrite it.`);
    return;
  }
  const { pinned, objective } = curriculum(n);
  const when = whenText(session);
  mkdirSync(dir, { recursive: true });
  writeFileSync(
    join(dir, "slides.md"),
    `---
theme: ../../theme
title: "Session ${n} · ${session.title.replaceAll('"', "'")}"
layout: jessie
mascot: none
clicks: 1
---

<Cover :n="${n}" title="${attr(session.title)}"${when ? ` when="${attr(when)}"` : ""}${pinned ? ` pinned="${attr(pinned)}"` : ""} />

---
layout: jessie
mascot: "thinking|waving"
say: "These slides are on their way.|See you in the session!"
clicks: 1
---

<div class="s-head"><div class="j-kicker">Session ${n}</div><h1 class="j-title">Coming soon</h1></div>
${objective ? `<p class="s-note"><b>Today:</b> ${objective}</p>\n` : ""}`,
  );
  console.log(`Created ${dir}`);
}

// ───────── commands ─────────

const [cmd, ...rest] = process.argv.slice(2);
const flags = rest.filter((a) => a.startsWith("--"));
const args = rest.filter((a) => !a.startsWith("--"));

if (cmd === "list") {
  for (const d of decks()) console.log(`${String(d.n).padStart(2)}  ${d.dir}`);
} else if (cmd === "dev") {
  const d = deck(args[0] ?? "1");
  const port = 3029 + d.n; // session 1 → 3030 ... session 10 → 3039
  const child = spawn(process.execPath, [slidev, d.entry, "--port", String(port)], { cwd: root, stdio: "inherit" });
  child.on("exit", (code) => process.exit(code ?? 0));
} else if (cmd === "build") {
  const list = args[0] ? [deck(args[0])] : decks();
  const dist = join(root, "dist");
  if (!args[0]) rmSync(dist, { recursive: true, force: true });
  let failed = 0;
  for (const d of list) {
    console.log(`\n▶ Session ${d.n}: ${d.dir}`);
    const r = runSlidev(["build", d.entry, "--base", `/${d.n}/`, "--out", join(dist, String(d.n))]);
    if (r.status !== 0) failed++;
  }
  // A full build also writes the site around the decks (times, landing page, routing). Without it there is nothing to lock with.
  if (!failed && !args[0]) {
    const { leadMinutes } = buildSite(dist);
    console.log(`\n🔒 Site files written (decks unlock ${leadMinutes ? `${leadMinutes} min before` : "at"} each session's start).`);
  }
  console.log(failed ? `\n❌ ${failed} deck(s) failed to build.` : `\n✅ Built ${list.length} deck(s) into ${dist}`);
  process.exit(failed ? 1 : 0);
} else if (cmd === "site") {
  const { sessions } = buildSite(join(root, "dist"));
  for (const x of sessions) console.log(`${String(x.n).padStart(2)}  opens ${x.opensAt ?? "(no date: stays locked)"}`);
} else if (cmd === "export") {
  const d = deck(args[0]);
  const format = args[1] ?? "pptx";
  const out = join(root, "exports");
  mkdirSync(out, { recursive: true });
  const r = runSlidev(["export", d.entry, "--format", format, "--output", join(out, `session-${d.n}.${format}`)]);
  process.exit(r.status ?? 1);
} else if (cmd === "new") {
  if (!args[0]) {
    console.error("Usage: bun run new <session number> [--force]");
    process.exit(1);
  }
  scaffold(Number(args[0]), flags.includes("--force"));
} else {
  console.log(readFileSync(fileURLToPath(import.meta.url), "utf-8").split("*/")[0].replace("#!/usr/bin/env node\n/**", "").replace(/^ \* ?/gm, ""));
}
