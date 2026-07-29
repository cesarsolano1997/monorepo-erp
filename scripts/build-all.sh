#!/usr/bin/env bash
# Build every microfrontend (remotes) first, then the shell (host).
# The shell loads remotes at runtime, so remotes must exist before previewing.
set -euo pipefail
cd "$(dirname "$0")/.."

echo "==> Building microfrontends (remotes)"
if compgen -G "microfrontends/*/package.json" > /dev/null; then
  for pkg in microfrontends/*/; do
    [ -f "$pkg/package.json" ] || continue
    echo "--> $pkg"
    npm run build --workspace "$pkg"
  done
else
  echo "    (none yet — skipping)"
fi

echo "==> Building shell (host)"
npm run build --workspace shell

echo "==> Done. Output in shell/dist and microfrontends/*/dist"
