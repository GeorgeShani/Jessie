#!/usr/bin/env bash
# Installs the timer that runs deploy/update.sh every few minutes, so pushing to GitHub is all it
# takes to update Jessie. Run it once, on the server, with sudo:
#
#   sudo bash deploy/install-auto-deploy.sh            install and start
#   sudo bash deploy/install-auto-deploy.sh --remove   stop and remove
#
# It runs as the user who ran sudo (the one with the git checkout, deploy key and Bun), not as root.
# DEPLOY_INTERVAL changes how often it checks (default 5min), for example:
#   sudo DEPLOY_INTERVAL=10min bash deploy/install-auto-deploy.sh
set -euo pipefail

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
RUN_AS="${SUDO_USER:-$(id -un)}"
UNIT_DIR="${UNIT_DIR:-/etc/systemd/system}"
INTERVAL="${DEPLOY_INTERVAL:-5min}"
NAME=jessie-deploy

if [ "$(id -u)" -ne 0 ]; then
  echo "Run this with sudo." >&2
  exit 1
fi

if [ "${1:-}" = "--remove" ]; then
  systemctl disable --now "$NAME.timer" 2>/dev/null || true
  rm -f "$UNIT_DIR/$NAME.service" "$UNIT_DIR/$NAME.timer"
  systemctl daemon-reload
  echo "Automatic deploys removed. Update by hand with: bash deploy/update.sh"
  exit 0
fi

if [ "$RUN_AS" = "root" ]; then
  echo "Run it as the normal user that owns the checkout, with sudo (not from a root shell), so it knows who to run as." >&2
  exit 1
fi

# Check everything an unattended deploy needs now, rather than letting the timer fail every few minutes.
RUN_AS_HOME="$(getent passwd "$RUN_AS" | cut -d: -f6)"
if [ ! -f "$UNIT_DIR/jessie.service" ]; then
  echo "The bot service isn't installed yet. Do the 'systemd' step of setup.md first." >&2
  exit 1
fi
if [ ! -x "$RUN_AS_HOME/.bun/bin/bun" ]; then
  echo "Bun isn't installed for $RUN_AS ($RUN_AS_HOME/.bun/bin/bun). Do the 'Install Bun' step of setup.md first." >&2
  exit 1
fi
if ! sudo -u "$RUN_AS" sudo -n -l /usr/bin/systemctl restart jessie >/dev/null 2>&1; then
  echo "$RUN_AS needs passwordless sudo to restart Jessie from the timer (the default for 'ubuntu' on EC2)." >&2
  exit 1
fi
if ! sudo -u "$RUN_AS" -H env GIT_SSH_COMMAND="ssh -o BatchMode=yes" \
    git -C "$PROJECT_DIR" ls-remote --exit-code origin HEAD >/dev/null 2>&1; then
  echo "$RUN_AS can't read the repository from GitHub without a prompt. Check the deploy key: sudo -u $RUN_AS ssh -T git@github.com" >&2
  exit 1
fi

cat > "$UNIT_DIR/$NAME.service" <<UNIT
[Unit]
Description=Bring Jessie up to date with GitHub
After=network-online.target
Wants=network-online.target

[Service]
Type=oneshot
User=$RUN_AS
WorkingDirectory=$PROJECT_DIR
# Run through bash, so the script needs no executable bit (git would see that as a local edit).
ExecStart=/bin/bash "$PROJECT_DIR/deploy/update.sh"
TimeoutStartSec=10min
UNIT

cat > "$UNIT_DIR/$NAME.timer" <<UNIT
[Unit]
Description=Check GitHub for a new Jessie version

[Timer]
OnActiveSec=30s
OnBootSec=3min
OnUnitInactiveSec=$INTERVAL
AccuracySec=15s

[Install]
WantedBy=timers.target
UNIT

systemctl daemon-reload
systemctl enable --now "$NAME.timer"
echo "Installed. Checking GitHub every $INTERVAL as $RUN_AS."
echo "Watch it:   journalctl -u $NAME -f"
echo "Next runs:  systemctl list-timers $NAME.timer"
echo "Run now:    bash deploy/update.sh --force"
