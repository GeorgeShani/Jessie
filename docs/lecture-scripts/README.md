# Lecture scripts, sessions 1 to 10

Word-for-word scripts for each session, split into **two parts** so that explaining and typing are never mixed.

- **Part 1 · Presentation.** You only explain. You show the slides, and where a slide has code, you explain what the code does, line by line. You type nothing.
- **Part 2 · Coding session.** You do this after the presentation. It is **not** a retyping of the slides. It is a set of small **live demonstrations** (a timeline, a raw HTTP request, a rejected token, a test going red) that show the topic in action. You type, but **you never type in silence**: the code comes in small chunks, and every chunk has italic words to say while you type it.

Both parts follow the deck in `presentations/sessions/` and the playbook in `docs/nodejs-workshops-EN.md`, which stay the source of truth. If a slide changes, the script changes with it.

| Session | Part 1 · Presentation | Part 2 · Coding session |
|---|---|---|
| 1 · What Node.js actually is | [md](session-01-presentation.md) · [pdf](session-01-presentation.pdf) | [md](session-01-coding.md) · [pdf](session-01-coding.pdf) |
| 2 · Async, and where it actually runs | [md](session-02-presentation.md) · [pdf](session-02-presentation.pdf) | [md](session-02-coding.md) · [pdf](session-02-coding.pdf) |
| 3 · Files and streams | [md](session-03-presentation.md) · [pdf](session-03-presentation.pdf) | [md](session-03-coding.md) · [pdf](session-03-coding.pdf) |
| 4 · HTTP from scratch | [md](session-04-presentation.md) · [pdf](session-04-presentation.pdf) | [md](session-04-coding.md) · [pdf](session-04-coding.pdf) |
| 5 · Express, in TypeScript | [md](session-05-presentation.md) · [pdf](session-05-presentation.pdf) | [md](session-05-coding.md) · [pdf](session-05-coding.pdf) |
| 6 · REST, validation, errors, API safety | [md](session-06-presentation.md) · [pdf](session-06-presentation.pdf) | [md](session-06-coding.md) · [pdf](session-06-coding.pdf) |
| 7 · PostgreSQL and real persistence | [md](session-07-presentation.md) · [pdf](session-07-presentation.pdf) | [md](session-07-coding.md) · [pdf](session-07-coding.pdf) |
| 8 · Authentication and JWT | [md](session-08-presentation.md) · [pdf](session-08-presentation.pdf) | [md](session-08-coding.md) · [pdf](session-08-coding.pdf) |
| 9 · Testing with Vitest | [md](session-09-presentation.md) · [pdf](session-09-presentation.pdf) | [md](session-09-coding.md) · [pdf](session-09-coding.pdf) |
| 10 · Demonstrations | [md](session-10.md) · [pdf](session-10.pdf) | no coding: students demonstrate |

## The order of the day

1. **Present** the slides from 1 up to the classwork slides (Part 1).
2. **Demonstrate** (Part 2): live demos that show the topic working.
3. **Finish** with the classwork, homework and checkpoint slides. The words for them are at the end of Part 1.

## How to read a script

- ***Text in italics*** is what you **say out loud**, word for word. Everything else is an instruction to you.
- **SLIDE n** means go to that slide (the number is in the bottom right of the deck). **CLICK** means press the right arrow once.
- **EXPLAIN THE CODE** (Part 1) is the line-by-line explanation of code that is on a slide. The code is repeated in the script so you can read along.
- **DEEP DIVE · CORE** is a deeper explanation of a topic. Say it. **DEEP DIVE · IF TIME** is an even deeper layer: say it only if you are on schedule, and drop it when you are behind.
- **IF A STUDENT ASKS** is a ready answer to a common question. Read it only if somebody asks. Each Part 1 ends with a list of these.
- **VS CODE**, **TYPE chunk N**, **RUN**, **YOU SEE**, **DO** (Part 2) tell you what to do in the editor and the terminal, what to type, and what should appear.
- **SAY WHILE TYPING** (Part 2) is what to say *while the code of that chunk appears on the screen*. **EXPLAIN THE RESULT** is what to say after the output appears. **ASK THE ROOM** is a question that makes students predict before you run.

Spoken numbers and symbols are written as words (for example "dollar one" for `$1`) so you can read them aloud without tripping.

## Before every session

1. `cd presentations` and `node scripts/run.mjs dev N` (N is the session number). Open the address it prints and press **F** for full screen.
2. For the coding session: VS Code on the session folder, with a large font. The finished demo files are in `docs/lecture-scripts/labs/session-0N` if you get lost.
3. Join the voice channel, test the screen share, and keep the text channel open.

## Rules for nerves

- Short sentences, one breath each. The scripts are written that way on purpose.
- You may read everything. Nobody minds.
- If you lose your place, say *"let me look at my notes"* and look.
- University courses come first. CS534 has no homework, so the homework in this series is extra: say that early, and mean it.

## About the demo files

The files in `labs/` were run while the scripts were written, and the outputs in the scripts are what they printed (times and hashes differ on your computer). Exception: session 7 talks to your own PostgreSQL server, which was not available here. Its SQL and behaviours were checked with PGlite instead (`labs/session-07/checked-with-pglite`), so run those three files once before the session.
