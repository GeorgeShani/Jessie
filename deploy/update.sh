#!/usr/bin/env bash
# Brings Jessie up to date with GitHub, safely. If the branch has new commits it:
#   1. fast-forwards the checkout,
#   2. installs dependencies, typechecks and runs the tests — BEFORE touching the running bot,
#   3. restarts the service and waits for "Logged in as" in the log,
# and if ANY step fails it rolls the checkout back to the previous commit (and restarts the
# old code if it had already been stopped), then exits non-zero so the timer shows "failed".
#
#   bash deploy/update.sh           deploy only if GitHub has something new
#   bash deploy/update.sh --force   run the whole pipeline even if nothing changed
set -euo pipefail
cd "$(dirname "$0")/.."

SERVICE=jessie
BUN="$HOME/.bun/bin/bun"

# One deploy at a time, so a manual run and the timer can't overlap.
exec 9>/tmp/jessie-deploy.lock
if ! flock -n 9; then
  echo "Another deploy is already running; skipping."
  exit 0
fi

# Fail instead of waiting for a password or host-key prompt, so the timer can never hang.
export GIT_SSH_COMMAND="ssh -o BatchMode=yes"

branch=$(git rev-parse --abbrev-ref HEAD)
git fetch --quiet origin "$branch"
before=$(git rev-parse HEAD)

if [ "$before" = "$(git rev-parse "origin/$branch")" ] && [ "${1:-}" != "--force" ]; then
  echo "Up to date at ${before:0:7}."
  exit 0
fi

# Code is changed on a PC and pushed, never edited here; don't deploy over local edits.
if ! git diff --quiet || ! git diff --cached --quiet; then
  echo "Files were edited on the server, so nothing was deployed. See: git status" >&2
  exit 1
fi

restarted=0
rollback() {
  echo "✗ $1 — rolling back to ${before:0:7}" >&2
  git reset --hard --quiet "$before"
  "$BUN" install --frozen-lockfile >/dev/null 2>&1 || true
  # Only restart if we had already stopped the old process; otherwise it is still running untouched.
  if [ "$restarted" = 1 ]; then sudo -n /usr/bin/systemctl restart "$SERVICE" || true; fi
  exit 1
}

git merge --ff-only --quiet "origin/$branch" || rollback "could not fast-forward"
echo "Deploying ${before:0:7} → $(git rev-parse --short HEAD)"
git log --oneline "$before..HEAD"

# Gate: nothing is restarted unless the new code installs, typechecks and passes its tests.
"$BUN" install --frozen-lockfile || rollback "bun install failed"
"$BUN" run typecheck || rollback "typecheck failed"
"$BUN" test || rollback "tests failed"

# journald is readable by the ubuntu user (adm group); fall back to sudo if it isn't.
journal() { journalctl -u "$SERVICE" "$@" 2>/dev/null || sudo -n /usr/bin/journalctl -u "$SERVICE" "$@"; }

started=$(date '+%Y-%m-%d %H:%M:%S')
restarted=1
sudo -n /usr/bin/systemctl restart "$SERVICE" || rollback "restart failed"

echo "Restarted. Waiting for the bot to log in..."
for _ in $(seq 1 30); do
  sleep 2
  # A crash loop shows as "activating (auto-restart)", which is not "active".
  if ! systemctl is-active --quiet "$SERVICE"; then break; fi
  if journal --since "$started" --no-pager | grep -q "Logged in as"; then
    echo "✓ Healthy at $(git rev-parse --short HEAD)."
    journal --since "$started" --no-pager | tail -n 8
    exit 0
  fi
done

journal --since "$started" --no-pager | tail -n 20 >&2 || true
rollback "the bot did not log in within 60 seconds"
