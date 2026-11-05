# Jessie

Discord assistant for the **Node.js Fundamentals and Basics of Back-End Development** workshop series (CS534, weeks 8–15). It builds and runs the workshop server described in Part VII of the instructor playbook, and adds an AI tutor.

**Hosting and setup:** see [`setup.md`](setup.md).

## What she does

| | |
|---|---|
| **Server setup** | `bun run setup` builds coloured roles, emoji-named categories and channels, permissions and the welcome message from `config/server-config.json`. Public server: everyone can read everything except `#instructor-notes`. Dry run by default, idempotent; changing an emoji or colour in the config renames/recolours in place. It never deletes. |
| **Student role** | Everyone who joins through the invite link is given the **Student** role automatically (and anyone missed while Jessie was offline, at startup). It's what lets people post and join voice; remove it to mute someone. |
| **Student invite** | One permanent invite link whose channel is `#general-chat`, so everyone who joins lands there. `bun run setup --apply` creates it, `bun run invite` prints it (reusing it if it exists). |
| **Teardown** | `bun run teardown` (dry run) / `--apply --confirm=<server id>` deletes what setup created so you can rebuild; anything made by hand is kept. |
| **Badges** | The Instructor's ✅ on a student's message in a `#homework` post awards that session's badge role. `/badge` is the manual fallback. `/progress` shows a student their own badges (privately). Badges are roles, so the server itself is the database. |
| **`/faq session`** | Common mistakes per session, from `config/faq.json`. |
| **`/ask`** | AI tutor in English or Georgian, grounded in the student-safe curriculum in `knowledge/`. Hints and explanations, not finished homework. |
| **@mention** | Same tutor in `#general-chat`, `#session-N` and `#homework` posts. A GitHub link in a `#homework` post triggers a pre-check. |
| **`/precheck`** | Reads a student's **public** GitHub repo and replies privately with one thing right, one thing to fix, and a non-binding acceptance guess. Never runs their code. Never awards badges. |
| **`/recap`, `/faq-draft`** | Instructor-only. Summarize a session's text channel into `#instructor-notes` and draft FAQ entries to copy into `config/faq.json`. |
| **Reminders** | Posts "session N is tomorrow" in `#announcements` once, at 09:00 Tbilisi time the day before (needs session dates in the config). |

## Design rules

- **The AI is read-only.** Its only tools list and read files of one public GitHub repository. Roles change only from the Instructor's ✅ or `/badge`.
- **Cost guard.** Per-student daily cap and cooldown (`AI_DAILY_LIMIT`, `AI_COOLDOWN_SECONDS`); the Instructor is exempt.
- **No Administrator.** `bun run setup` prints an invite link with exactly the permissions her channel layout needs.
- **Application emojis.** Her five faces are application emojis (the app owns them; they work anywhere, no permission needed). Resolved by name at startup; any missing one falls back to Unicode.
- **Instructor-only playbook material never reaches the AI.** `knowledge/curriculum/` holds only the student-facing parts; a test guards that.

## Commands

```bash
bun install
bun run setup                # dry run: what would change in the server
bun run setup --apply        # make the changes
bun run emojis:list          # how the config resolves against the portal's emojis
bun run start                # run Jessie
bun run dev                  # run with auto-reload
bun run typecheck && bun test
```

## Layout

```text
config/       server-config.json (roles, channels, sessions, emojis), faq.json
knowledge/    persona.md and curriculum/session-1..8.md (what the AI knows)
src/          index.ts (bot) · setup.ts (server builder) · discord/ · ai/ · server/ · github.ts
scripts/      emojis.ts
test/         bun test
deploy/       jessie.service · update.sh (gated, rolls back) · install-auto-deploy.sh
```

Environment variables are listed in `.env.example`.
