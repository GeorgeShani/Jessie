# Jessie

Discord assistant for the **Node.js Fundamentals and Basics of Back-End Development** workshop series (ten sessions of up to 90 minutes, Tuesdays and Thursdays, 17 November – 17 December 2026). It builds and runs the workshop server described in Part VII of the instructor playbook, and adds an AI tutor.

**Hosting and setup:** see [`setup.md`](setup.md).

## What she does

| | |
|---|---|
| **Server setup** | `bun run setup` builds coloured roles, emoji-named categories and channels, permissions and the welcome message from `config/server-config.json`. Public server: everyone can read everything except `#instructor-notes`. Dry run by default, idempotent; changing an emoji or colour in the config renames/recolours in place. It never deletes. It also builds the **Collab Room** voice channel (students only, the instructor is not in it) and the Collab Room rules in `#start-here`. |
| **Upgrading a server** | When the session list changes (the 14 Nov 2026 revision: ten sessions, `S3 · File Handler`, `S10 · Shipped`, and the new `S8 · Gatekeeper` and `S9 · Safety Net`), `bun run migrate` renames the existing badge roles **in place**, so students keep the badges they earned. Dry run by default, `--apply` to write; then `bun run setup --apply`, then restart the bot. See `setup.md` §6.2c. |
| **Student role** | Everyone who joins through the invite link is given the **Student** role automatically (and anyone missed while Jessie was offline, at startup). It's what lets people post and join voice; remove it to mute someone. |
| **Student invite** | One permanent invite link whose channel is `#general-chat`, so everyone who joins lands there. `bun run setup --apply` creates it, `bun run invite` prints it (reusing it if it exists). |
| **Teardown** | `bun run teardown` (dry run) / `--apply --confirm=<server id>` deletes what setup created so you can rebuild; anything made by hand is kept. |
| **Badges** | The Instructor's ✅ on a student's message in a `#homework` post awards that session's badge role. `/badge` is the manual fallback. `/progress` shows a student their own badges (privately). Badges are roles, so the server itself is the database. A student who holds all ten badges is given the **Graduate** role automatically (Jessie congratulates them in their homework thread when your ✅ triggers it; with `/badge` she tells you privately); on an existing server run `bun run setup --apply` once to create it. |
| **`/faq session`** | Common mistakes per session, from `config/faq.json`. |
| **`/ask`** | AI tutor in English or Georgian, grounded in the student-safe curriculum in `knowledge/`. Hints and explanations, not finished homework. |
| **Talking to Jessie** | Same tutor, in any channel where people can talk (text channels, the voice room's text chat, every thread); not in the read-only ones (`#announcements`, `#faq`, `#start-here`). Tag her with `@Jessie` (the bot, the "Jessie" role, or just typed text all work). **Reply to any message and tag her**, and the question is about *that* message: she reads the whole reply chain (up to 4 deep: code, attachment names, her own embeds). **Reply to one of her answers, including a public `/ask` answer, and you don't need to tag her** to carry on. Replies to her reminders, kits and announcements are ignored. A GitHub link in a `#homework` post, or in the message you reply to, triggers a pre-check. Private (`private:true`) `/ask` answers can't be replied to: Discord doesn't allow replies to private messages. |
| **`/precheck`** | Reads a student's **public** GitHub repo and replies privately with one thing right, one thing to fix, and a non-binding acceptance guess. Never runs their code. Never awards badges. |
| **`/recap`, `/faq-draft`** | Instructor-only. Summarize a session's text channel into `#instructor-notes` and draft FAQ entries to copy into `config/faq.json`. |
| **Session kit** | After each session Jessie posts, and pins, a kit in `#session-N`: the one idea to remember, the homework, and the "you're done when" line (all taken from `knowledge/curriculum/`). It posts `kitDelayMinutes` after the session's start `time`, or at `kitHour` if there's no time; once only. `/homework session` shows any kit privately; `/kit session` (Instructor) posts one now. |
| **`/pending`** | Instructor-only. Lists homework submissions still waiting for your ✅, grouped by session. Only messages that name a session ("S2 — ...") or carry a GitHub link count, so "thanks!" never shows up. |
| **`/draft-feedback`** | Instructor-only, run inside a student's `#homework` post. Reads their latest GitHub link and drafts the "one thing right, one thing to fix" comment into `#instructor-notes`, in the student's language, plus a private note on the acceptance line. You edit and post it yourself. |
| **`/usage`** | Instructor-only. AI requests and tokens today, per day, per feature and per person; an optional cost estimate if you set `AI_PRICE_INPUT_PER_M` / `AI_PRICE_OUTPUT_PER_M`. |
| **Session recordings** | `bun run recording` (on your PC) picks a recording from your OBS folder, uploads it to a Google Drive folder via rclone, and adds a "🎥 Recording" line to the session's kit message plus one post in `#announcements`. Re-running updates the link. See `setup.md` §16b. |
| **Reminders** | Posts in `#announcements` at 20:00 Tbilisi time the day before each session and four hours before its configured start time. |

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
bun run migrate              # dry run: badge roles to rename on an existing server
bun run migrate --apply      # rename them in place (run before setup --apply)
bun run emojis:list          # how the config resolves against the portal's emojis
bun run start                # run Jessie
bun run dev                  # run with auto-reload
bun run typecheck && bun test
```

## Layout

```text
docs/         nodejs-syllabus-EN.md and nodejs-workshops-EN.md: the course texts the config, FAQ and curriculum follow; demo/ is tested reference code for the live builds
config/       server-config.json (roles, channels, sessions, emojis), faq.json
knowledge/    persona.md and curriculum/session-1..10.md (what the AI knows)
src/          index.ts (the bot) and:
  core/         config, database, shared context, constants
  workshop/     the course's rules: sessions, badges, graduation, kits, FAQ, homework review, recordings, AI usage
  discord/      everything that talks to Discord:
    shared/       the client, start-up self-check, emojis, long replies, the AI gate
    commands/     slash-command definitions and their handlers
    events/       new members, @mentions, ✅ reactions
    scheduled/    session kits and reminders
  ai/           the agent, prompts, tools, cost guard, GitHub reader for the pre-check
  server/       building the Discord server: roles, channels, permissions, invites, teardown
scripts/      command-line tools: setup.ts (server builder) · migrate.ts (badge-role renames) · teardown.ts · invite.ts · recording.ts · emojis.ts
test/         bun test, in the same folders as src/ (helpers/ holds the fake guild)
deploy/       jessie.service · update.sh (gated, rolls back) · install-auto-deploy.sh
```

Environment variables are listed in `.env.example`.
