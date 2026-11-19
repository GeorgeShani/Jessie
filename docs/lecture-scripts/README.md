# Lecture scripts, sessions 1 to 10

Word-for-word scripts for presenting each session: the slides **and** the live code. Each one follows the deck in `presentations/sessions/` and the playbook in `docs/nodejs-workshops-EN.md`, which stay the source of truth. If a slide changes, the script changes with it.

| Session | Script | PDF |
|---|---|---|
| 1 · What Node.js actually is | [session-01.md](session-01.md) | [session-01.pdf](session-01.pdf) |
| 2 · Async, and where it actually runs | [session-02.md](session-02.md) | [session-02.pdf](session-02.pdf) |
| 3 · Files and streams | [session-03.md](session-03.md) | [session-03.pdf](session-03.pdf) |
| 4 · HTTP from scratch | [session-04.md](session-04.md) | [session-04.pdf](session-04.pdf) |
| 5 · Express, in TypeScript | [session-05.md](session-05.md) | [session-05.pdf](session-05.pdf) |
| 6 · REST, validation, errors, API safety | [session-06.md](session-06.md) | [session-06.pdf](session-06.pdf) |
| 7 · PostgreSQL and real persistence | [session-07.md](session-07.md) | [session-07.pdf](session-07.pdf) |
| 8 · Authentication and JWT | [session-08.md](session-08.md) | [session-08.pdf](session-08.pdf) |
| 9 · Testing with Vitest | [session-09.md](session-09.md) | [session-09.pdf](session-09.pdf) |
| 10 · Demonstrations | [session-10.md](session-10.md) | [session-10.pdf](session-10.pdf) |

## How to read a script

- ***Text in italics*** is what you **say out loud**, word for word. Everything else is an instruction to you.
- **SLIDE n** means go to that slide (the number is in the bottom right of the deck).
- **CLICK** means press the right arrow once.
- **VS CODE**, **TYPE**, **RUN**, **YOU SEE** tell you what to do in the editor and the terminal, what to type, and what should appear.
- **ASK** means ask the room and count to five in your head.

- **WALK THROUGH THE CODE** is the line-by-line explanation to give right after you type a block of code. Never skip it.
- **DEEP DIVE · CORE** is a deeper explanation of a topic. Say it. **DEEP DIVE · IF TIME** is an even deeper layer: say it only if you are on schedule, and drop it when you are behind.
- **IF A STUDENT ASKS** is a ready answer to a common question. Read it only if somebody asks. Each script ends with a list of these.

Code to type is in boxes. Spoken numbers and symbols are written as words (for example "dollar one" for `$1`) so you can read them aloud without tripping.

## Before every session

1. `cd presentations` and `node scripts/run.mjs dev N` (N is the session number). Open the address it prints and press **F** for full screen.
2. Open VS Code on the session folder, with a large font. Open the finished copy in `docs/demo/sN` to peek at if you get lost.
3. Join the voice channel, test the screen share, and keep the text channel open.

## Rules for nerves

- Short sentences, one breath each. The scripts are written that way on purpose.
- You may read everything. Nobody minds.
- If you lose your place, say *"let me look at my notes"* and look.
- University courses come first. CS534 has no homework, so the homework in this series is extra: say that early, and mean it.
