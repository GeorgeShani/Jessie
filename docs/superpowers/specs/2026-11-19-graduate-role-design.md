# Graduate role: design

Approved by the instructor in conversation on 2026-11-19.

## Intent and why
Students who finish the course should get a visible mark of it. The instructor first asked for a Discord
server-tag-style badge (pixel green heart, two sparkles, text "JS"). Server tags can't be awarded by a bot
and role icons need Boost Level 2, so the decision was: a plain **Graduate** role is enough.

## Goals
- A student who holds all ten session badge roles automatically receives the **Graduate** role.
- Jessie announces it in the student's homework thread.

## Non-goals / anti-goals
- No custom icon, no server tag, no Boost dependency.
- The AI never grants it. Only the existing award path (Instructor's ✅ or `/badge`) can trigger it.
- No periodic sweep, no new commands.

## Approaches considered
1. **Check inside `awardBadge`** (chosen): both triggers already pass through it; no delay, little code.
2. Periodic sweep over all members: more code, delayed role. Rejected.
3. Instructor grants it by hand: contradicts "awarded automatically". Rejected.

## Design (calls made by Claude unless noted)
- Config: `roles.graduate` `{ name: "Graduate", color: "#68A063", hoist: true }`.
- `setup` creates the role; `teardown` removes it; it joins the roles Jessie may assign (permissions check in `server/ensure.ts`).
- `awardBadge` (src/badges.ts): after a badge is added **or** when the student already has it, if the member holds every configured badge role, add Graduate. Result gains `graduated: boolean` (true only when Graduate was newly granted).
- `reactions.ts` posts a 🎓 line in the homework thread when Graduate is newly granted; `/badge` has no thread, so it tells the Instructor privately (ruling after final review). A missing role, a too-low Jessie role, or a Discord error is reported to `#instructor-notes`. A Graduate failure never affects the badge.
- `/progress` shows "🎓 Graduate" when held.
- Role order: Jessie's role must be above Graduate (same message as for badges on a 50013 error).
- Docs: README and `setup.md`. Tests for the all-ten rule.

## Left to the builder
Exact wording of the 🎓 line, test fixtures, and the exact `Ctx`/role-lookup plumbing.
