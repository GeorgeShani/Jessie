# Graduate Role Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A student who holds all ten session badge roles automatically receives a **Graduate** role, announced in their homework thread.

**Architecture:** A new `src/graduate.ts` owns the "does this member hold every badge → grant Graduate" rule. `awardBadge` (the single place badges are granted, reached from the Instructor's ✅ and `/badge`) calls it on both the `awarded` and `already` paths and returns the outcome. Reaction and `/badge` handlers report it. The role itself is plain config, created by `setup`, removed by `teardown`.

**Tech Stack:** Bun, TypeScript, discord.js 14, zod, `bun test` (in-memory `fakeGuild` in `test/fakeGuild.ts`).

**Spec:** `docs/superpowers/specs/2026-11-19-graduate-role-design.md`

## Global Constraints

- Role: name `Graduate`, colour `#68A063`, `hoist: true`. No icon, no Boost dependency.
- Only the existing award path may grant it (Instructor ✅ or `/badge`). AI code never does.
- "All badges" means every entry in `config.roles.badges` (currently ten), judged by the member's actual roles.
- Do not commit anything; the user has not asked for commits. Run `bun run typecheck && bun test` at the end of each task.

## Review Focus

1. Student holds 9 of 10 badges → no Graduate, no announcement.
2. Last badge was added by hand in Discord, then ✅ or `/badge` is re-run → status stays `already` but Graduate is granted.
3. Graduate role doesn't exist yet (server not re-setup) → badge still awarded, no crash, Instructor told to run setup.
4. Jessie's role is below Graduate (Discord error 50013) → badge still awarded, Instructor told to move her role.
5. Student already holds Graduate → no second 🎓 line.

---

### Task 1: Graduate role in config, setup and teardown

**Files:**
- Modify: `config/server-config.json` (`roles`), `src/config.ts:119-125`, `src/server/ensure.ts:89-92,119`, `src/server/teardown.ts:33-39`
- Test: `test/ensure.test.ts`, `test/teardown.test.ts`, `test/names.test.ts`

**Interfaces:**
- Produces: `config.roles.graduate: RoleSpec` (same shape as `instructor`).

- [ ] **Step 1: Write failing tests**
  - `test/ensure.test.ts`: add `config.roles.graduate` to the `specs` list at line 37 and assert the created `Graduate` role has `hoist === true`.
  - `test/names.test.ts`, "role colours": `config.roles.graduate.color` matches `/^#[0-9a-f]{6}$/i` and is not among the badge colours.
  - `test/teardown.test.ts`: `plan.roles` length 13 → 14 (comment: "+ Graduate"), `roles.size` 15 → 16.
  - `test/ensure.test.ts`: with the fake Jessie role position set below `Graduate`'s, the setup report contains the existing "can't assign them" warning naming `Graduate`.
- [ ] **Step 2:** Run `bun test test/ensure.test.ts test/teardown.test.ts test/names.test.ts`. Expected: FAIL (`roles.graduate` undefined).
- [ ] **Step 3:** Add `graduate: roleSchema` to the `roles` object in `serverConfigSchema` and `"graduate": { "name": "Graduate", "color": "#68A063", "hoist": true }` to the config JSON. In `ensureServer` call `ensureRole(config.roles.graduate)` after the badges and add its name to `assignable`. Add its name to teardown's `roleNames`.
- [ ] **Step 4:** Run `bun run typecheck && bun test`. Expected: all PASS.

### Task 2: Grant Graduate from `awardBadge`

**Files:**
- Create: `src/graduate.ts`
- Modify: `src/badges.ts`
- Test: `test/graduate.test.ts` (new; build the guild with `fakeGuild()` + `ensureServer(guild, config, true)`, members with `fakeMember`, and set `guild.members.fetch = async () => member` since the fake guild has none)

**Interfaces:**
- Produces in `src/graduate.ts`:
  - `type GraduateOutcome = "granted" | "already" | "not-yet" | "no-role" | "forbidden"`
  - `async function grantGraduateIfComplete(guild: Guild, config: ServerConfig, member: GuildMember): Promise<GraduateOutcome>` — `not-yet` when any configured badge role is missing from the member or doesn't exist in the guild; `no-role` when all badges are held but the Graduate role doesn't exist; `forbidden` on `DiscordAPIError` code 50013 (same pattern as `awardBadge`); reason string `"All session badges earned"`.
- Produces in `src/badges.ts`: `AwardResult` variants `awarded` and `already` gain `graduate: GraduateOutcome`; `awardBadge` calls `grantGraduateIfComplete` after adding the badge and also when the member already held it.

- [ ] **Step 1: Write failing tests** in `test/graduate.test.ts`, one per Review Focus item 1–5 plus the happy path:
  - 9 badges held → `grantGraduateIfComplete` returns `not-yet` and the member lacks Graduate.
  - 10 held → `granted`, member now has `Graduate`; calling again → `already`.
  - A guild missing one badge role → `not-yet`.
  - Ten badges held, no Graduate role in the guild → `no-role`.
  - `member.roles.add` throwing `new DiscordAPIError(...)` with code 50013 → `forbidden`.
  - `awardBadge` for session 10 on a member holding S1–S9 → `{ status: "awarded", graduate: "granted" }`; for session 10 again → `{ status: "already", graduate: "already" }`; member holding S1–S10 added by hand with no Graduate → `{ status: "already", graduate: "granted" }`.
- [ ] **Step 2:** Run `bun test test/graduate.test.ts`. Expected: FAIL (module not found).
- [ ] **Step 3:** Implement `src/graduate.ts` and wire it into `awardBadge`. Role lookup by name, same as `awardBadge` does (`guild.roles.cache.find`).
- [ ] **Step 4:** Run `bun run typecheck && bun test`. Expected: PASS. (`typecheck` will flag the two callers of `awardBadge` only if they exhaustively match; fix any such error here.)

### Task 3: Report it, show it in `/progress`, document it

**Files:**
- Modify: `src/graduate.ts`, `src/discord/reactions.ts:61-95`, `src/discord/interactions.ts:46-83`, `README.md` (Badges row), `setup.md` (§ role order lines 202, 272, 751, 836)
- Test: `test/handlers.test.ts`

**Interfaces:**
- Consumes: `GraduateOutcome`, `AwardResult.graduate` (Task 2); `notifyInstructor(guild, config, text)` from `src/context.ts`; `e("trophy")` from `src/discord/emojis.ts`.
- Produces: `async function announceGraduation(opts: { guild: Guild; config: ServerConfig; outcome: GraduateOutcome; studentId: string; thread?: { send(p: unknown): Promise<unknown> } }): Promise<void>` in `src/graduate.ts` — `granted` + `thread` → posts a 🎓 line mentioning only that student; `no-role` → `notifyInstructor` "run `bun run setup --apply`"; `forbidden` → `notifyInstructor` "drag my role above Graduate"; others do nothing. Also export `handleProgress` and `handleBadge` from `interactions.ts` for testing.

- [ ] **Step 1: Write failing tests** in `test/handlers.test.ts` using `server()`, `interaction()` and `teacher()`:
  - `announceGraduation` with `granted` and a fake thread posts one message containing `🎓` and `<@nino>` with `allowedMentions.users` = `["nino"]`; with `already` or `not-yet` posts nothing; with `forbidden` a message lands in `#instructor-notes` (`sent`).
  - `/progress` for a member holding Graduate lists `Graduate`; for one without it does not.
  - `/badge` for session 10 on a student holding S1–S9 replies with text containing both the badge name and `Graduate`.
- [ ] **Step 2:** Run `bun test test/handlers.test.ts`. Expected: FAIL.
- [ ] **Step 3:** Implement `announceGraduation`; call it from the `awarded`/`already` cases of `reactions.ts` (passing `channel` as `thread`) and from `handleBadge` (no `thread`; append a "and Graduate 🎓" sentence to the ephemeral reply when `granted`). In `handleProgress` list `Graduate` first when held. Add the `forbidden`/`no-role` wording for Graduate alongside the badge wording in `handleBadge`'s message map only if its type requires it.
- [ ] **Step 4:** Update README (Badges row: all ten badges → Graduate role, automatic) and setup.md (role list at line 202, and Jessie's role above `Graduate` at lines 272, 751, 836).
- [ ] **Step 5:** Run `bun run typecheck && bun test`. Expected: all PASS.

---

**Existing servers:** after deploying, the Instructor runs `bun run setup --apply` once to create the role (dry run shows `+ role "Graduate"`), and checks Jessie's role sits above it.
