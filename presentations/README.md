# Jessie's presentations

The ten Node.js workshop decks, built with [Slidev](https://sli.dev). One shared theme, one install, one command per job. This folder is separate from the bot: nothing here is installed or deployed on the EC2 server.

```
presentations/
  theme/                 Jessie's look, shared by every deck (a Slidev theme)
    layouts/jessie.vue     slide layout: content + Jessie's column and speech bubble
    components/            Cover, Stack, Predict, Pipes, FlipCards, Finale, Mascot ...
    styles/                colours, fonts, pixel-art boxes, animations
    assets/                mascot poses, TSU seal, favicon
    global-bottom.vue      drifting-pixel backdrop        global-top.vue   progress rail + slide dissolve
  sessions/
    01-what-nodejs-actually-is/slides.md  ...  08-.../slides.md
  scripts/run.mjs        the commands below
  dist/                  build output (git-ignored): dist/1/ ... dist/8/
```

## Commands

Run them from this folder. Install once with `bun install`.

| Command | What it does |
|---|---|
| `bun run list` | Lists the sessions and their folders |
| `bun run dev 3` | Opens session 3 for editing at `http://localhost:3032` (session N → port 3029+N) |
| `bun run build` | Builds all ten into `dist/1 ... dist/10`, each with its own base path, so they can sit under one URL |
| `bun run build 3` | Builds only session 3 |
| `bun run export 3 pptx` | Exports session 3 as a PowerPoint file in `exports/` (also `pdf`, `png`). Run `bunx playwright install chromium` once first |
| `bun run new 5` | Creates session 5's deck from `config/server-config.json` and `knowledge/curriculum/session-5.md` (date, time, title, pinned idea, objective). Add `--force` to overwrite |

The sessions' titles, dates and times come from `config/server-config.json`, the same file the Discord bot reads. After you change a date there, `bun run new <n> --force` would rewrite a deck, so only use `--force` on a deck you haven't edited.

## One URL, locked until each session starts

`bun run build` also writes the pieces that turn the ten decks into one site: a landing page, a `sessions.json` with each session's opening time (from `config/server-config.json`), and Cloudflare Pages routing. A small Function, `functions/_middleware.js`, runs in front of every deck request:

- Before session N starts, **anything** under `/N/` (the page, its scripts, its images) gets a friendly "not yet" page with a countdown (HTTP 403, never cached). Guessing a file path doesn't help.
- From the start time on, the deck is served. It stays open afterwards.
- A session with no date in the config stays locked.
- The landing page (`/`), `/sessions.json` and `/_site/...` are always public. Titles and times aren't secret; the decks are what's locked.
- If the session list can't be read, nothing opens (fail closed).

**Your own preview.** Open `https://nodejs-workshop-presentations.pages.dev/3/?key=<PREVIEW_KEY>` once. A signed cookie, good for 12 hours, then lets you see any deck early. The key is a Cloudflare environment variable and a secret: never put it in the repo. Locally it lives in `.dev.vars` (git-ignored).

**Unlock a bit early.** `UNLOCK_LEAD_MINUTES=10 bun run build` opens each deck 10 minutes before its start (handy for sharing the link). The default is 0: exactly at the start time.

To change a session's date or time, edit `config/server-config.json` (the bot reads the same file), push, and let the site rebuild.

| Command | What it does |
|---|---|
| `bun run site` | Rewrites only the site files in `dist/` (times, landing page, routing) without rebuilding the decks |
| `bun run preview` | Runs the whole site locally at `http://127.0.0.1:8788` with the real lock, using `bunx wrangler pages dev` and `.dev.vars` |
| `bun run create` | Creates the Cloudflare Pages project `nodejs-workshop-presentations` (once; needs a Cloudflare login). That name is the address: **https://nodejs-workshop-presentations.pages.dev** |
| `bun run deploy` | Uploads `dist/` to Cloudflare Pages with `bunx wrangler pages deploy` (needs a Cloudflare login) |
| `bun test` | The lock's tests (inside this folder). The bot's own tests are separate and live in `../test/` |

### Putting it on Cloudflare

You need a free Cloudflare account; Jessie can't create one for you. Then either:

1. **Connect the repo (recommended).** Cloudflare dashboard → Workers & Pages → Create → Pages → Connect to Git → pick this repository. Set **Root directory** `presentations`, **Build command** `bun install && bun run build`, **Build output directory** `dist`. Under Settings → Variables and Secrets add `PREVIEW_KEY` (type: Secret). Every push to `main` rebuilds the site. Name the project `nodejs-workshop-presentations`: that gives **https://nodejs-workshop-presentations.pages.dev**. Project names are shared across all of Cloudflare, so if someone else already took it Cloudflare adds a random suffix to the address; check the URL it shows you. A custom domain is optional.
2. **Upload from your computer.** `bunx wrangler login` once, then `bun run create` (once), `bun run build`, `bun run deploy`. Add `PREVIEW_KEY` in the dashboard (Settings → Variables and Secrets), or with `bunx wrangler pages secret put PREVIEW_KEY --project-name nodejs-workshop-presentations`.

The site's clock is Cloudflare's, so the lock doesn't depend on anyone's computer or time zone.

## Writing a slide

A deck is Markdown. Each slide starts with a small header; `clicks` is how many times you press → before moving on, and `mascot` / `say` are what Jessie looks like and says after 0, 1, 2... clicks (the last one sticks):

```md
---
layout: jessie
mascot: "thinking|startled|waving"
say: "Hmm...|Whoa!|Got it."
clicks: 2
---

<div class="s-head"><div class="j-kicker">02 · Try it</div><h1 class="j-title">A title</h1></div>

<Predict />
```

Poses: `waving` (also `happy`), `thinking`, `coding`, `startled`, `laughing`, `celebrating`, `js`. Use `mascot: none` for a full-width slide.

Components that step with the clicks read the click number, so give the slide the `clicks` it needs. Session 1 (`sessions/01-.../slides.md`) is the reference deck: look there for every component in use.

## The look

Everything is built from tokens in `theme/styles/jessie.css`: dark forest `#102019`, cream `#FFF3C4`, JavaScript yellow `#F7DF1E`, Node green `#689F63`. Headings are Pixelify Sans, body is Nunito, code is JetBrains Mono, all bundled (no network needed). Pixelify Sans has no Georgian letters, so Georgian text falls back to Noto Sans Georgian. Check Georgian slides by eye before presenting.

New art goes in `theme/assets/mascot/` as `jessie-<name>.png` (transparent background) and is then available as `pose="<name>"`.
