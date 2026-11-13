# Jessie's presentations

The eight Node.js workshop decks, built with [Slidev](https://sli.dev). One shared theme, one install, one command per job. This folder is separate from the bot: nothing here is installed or deployed on the EC2 server.

```
presentations/
  theme/                 Jessie's look, shared by every deck (a Slidev theme)
    layouts/jessie.vue     slide layout: content + Jessie's column and speech bubble
    components/            Cover, Stack, Predict, Pipes, FlipCards, Finale, Mascot …
    styles/                colours, fonts, pixel-art boxes, animations
    assets/                mascot poses, TSU seal, favicon
    global-bottom.vue      drifting-pixel backdrop        global-top.vue   progress rail + slide dissolve
  sessions/
    01-what-nodejs-actually-is/slides.md  …  08-…/slides.md
  scripts/run.mjs        the commands below
  dist/                  build output (git-ignored): dist/1/ … dist/8/
```

## Commands

Run them from this folder. Install once with `bun install`.

| Command | What it does |
|---|---|
| `bun run list` | Lists the sessions and their folders |
| `bun run dev 3` | Opens session 3 for editing at `http://localhost:3032` (session N → port 3029+N) |
| `bun run build` | Builds all eight into `dist/1 … dist/8`, each with its own base path, so they can sit under one URL |
| `bun run build 3` | Builds only session 3 |
| `bun run export 3 pptx` | Exports session 3 as a PowerPoint file in `exports/` (also `pdf`, `png`). Run `bunx playwright install chromium` once first |
| `bun run new 5` | Creates session 5's deck from `config/server-config.json` and `knowledge/curriculum/session-5.md` (date, time, title, pinned idea, objective). Add `--force` to overwrite |

The sessions' titles, dates and times come from `config/server-config.json`, the same file the Discord bot reads. After you change a date there, `bun run new <n> --force` would rewrite a deck, so only use `--force` on a deck you haven't edited.

## Writing a slide

A deck is Markdown. Each slide starts with a small header; `clicks` is how many times you press → before moving on, and `mascot` / `say` are what Jessie looks like and says after 0, 1, 2… clicks (the last one sticks):

```md
---
layout: jessie
mascot: "thinking|startled|waving"
say: "Hmm…|Whoa!|Got it."
clicks: 2
---

<div class="s-head"><div class="j-kicker">02 · Try it</div><h1 class="j-title">A title</h1></div>

<Predict />
```

Poses: `waving` (also `happy`), `thinking`, `coding`, `startled`, `laughing`, `celebrating`, `js`. Use `mascot: none` for a full-width slide.

Components that step with the clicks read the click number, so give the slide the `clicks` it needs. Session 1 (`sessions/01-…/slides.md`) is the reference deck: look there for every component in use.

## The look

Everything is built from tokens in `theme/styles/jessie.css`: dark forest `#102019`, cream `#FFF3C4`, JavaScript yellow `#F7DF1E`, Node green `#689F63`. Headings are Pixelify Sans, body is Nunito, code is JetBrains Mono, all bundled (no network needed). Pixelify Sans has no Georgian letters, so Georgian text falls back to Noto Sans Georgian. Check Georgian slides by eye before presenting.

New art goes in `theme/assets/mascot/` as `jessie-<name>.png` (transparent background) and is then available as `pose="<name>"`.
