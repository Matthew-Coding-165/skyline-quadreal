#!/bin/zsh
# Skyline — local 24/7 server (Mac/Linux). Builds once if needed, then serves http://localhost:3100
set -e
export PATH="/opt/homebrew/bin:$HOME/.nvm/versions/node/v26.13.1/bin:$HOME/.volta/bin:$PATH"
cd "$(dirname "$0")/.."
export PORT="${SKYLINE_PORT:-3100}"
export APP_URL="${APP_URL:-http://localhost:$PORT}"
if ! command -v npm >/dev/null 2>&1; then
  echo "Node 22+ not found on PATH. Install from https://nodejs.org then re-run." >&2
  exit 1
fi
if [ ! -f .next/BUILD_ID ]; then
  npm install
  npm run build
fi
echo "Skyline running at http://localhost:$PORT (Ctrl+C to stop)"
exec npm run start -- -p "$PORT"
