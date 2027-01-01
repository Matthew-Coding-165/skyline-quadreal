#!/bin/zsh
# Install Skyline as a 24/7 login service on this Mac (launchd, KeepAlive).
# After this: open http://localhost:3100 in Chrome/Edge/Safari -> Install app / Add to Dock
# to pin it in the Dock/taskbar area. No employer/IT approval is involved: it runs
# locally and connects to Microsoft with his own account (personal account recommended).
set -e
REPO="$(cd "$(dirname "$0")/.." && pwd)"
NODE_BIN="$(command -v node || true)"
if [ -z "$NODE_BIN" ]; then echo "Node not found. Install Node 22+ from https://nodejs.org first." >&2; exit 1; fi
PATH_VALUE="$(dirname "$NODE_BIN"):/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin"
PLIST="$HOME/Library/LaunchAgents/com.skyline.quadreal.plist"
mkdir -p "$HOME/Library/LaunchAgents"
sed -e "s|__REPO__|$REPO|g" -e "s|__PATH__|$PATH_VALUE|g" "$REPO/scripts/com.skyline.quadreal.plist" > "$PLIST"
# Build production bundle if missing (server script also does this, faster to fail early)
(cd "$REPO" && [ -f .next/BUILD_ID ] || npm run build)
launchctl bootout "gui/$(id -u)" "$PLIST" 2>/dev/null || true
launchctl bootstrap "gui/$(id -u)" "$PLIST" || launchctl load "$PLIST"
sleep 3
if curl -s -m 5 http://localhost:3100/api/health >/dev/null; then
  echo "Skyline is running 24/7 at http://localhost:3100"
  echo "Pin it: open that address in Chrome/Edge -> Install app. On Safari: File -> Add to Dock."
else
  echo "Installed, but not answering yet. Logs: /tmp/skyline.log and /tmp/skyline.err.log"
fi
echo "Stop anytime: launchctl bootout gui/\$(id -u) $PLIST"
