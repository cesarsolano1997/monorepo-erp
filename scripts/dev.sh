#!/usr/bin/env bash
# Levanta la shell + SOLO los microfrontends que le pases.
# Cada remote se compila y se sirve (preview) en su puerto; la shell corre en dev.
# Un módulo que no levantes simplemente muestra un aviso al entrar a su ruta —
# no rompe la shell ni los demás módulos.
#
# Uso:
#   bash scripts/dev.sh solicitudes            # shell + solicitudes
#   bash scripts/dev.sh solicitudes alertas    # shell + dos módulos
#   bash scripts/dev.sh all                     # shell + TODOS los módulos
#   bash scripts/dev.sh                         # solo la shell
set -euo pipefail
cd "$(dirname "$0")/.."

# "all" → todos los microfrontends existentes
MFES=("$@")
if [ "${1:-}" = "all" ]; then
  MFES=()
  for dir in microfrontends/*/; do
    [ -f "$dir/package.json" ] && MFES+=("$(basename "$dir")")
  done
  [ ${#MFES[@]} -eq 0 ] && echo "No hay microfrontends aún (usa scripts/new-mfe.sh)." >&2
fi

PIDS=()
cleanup() { for p in "${PIDS[@]:-}"; do kill "$p" 2>/dev/null || true; done; }
trap cleanup EXIT INT TERM

for name in "${MFES[@]:-}"; do
  [ -z "$name" ] && continue
  dir="microfrontends/$name"
  [ -d "$dir" ] || { echo "No existe $dir (créalo con scripts/new-mfe.sh)" >&2; exit 1; }
  echo "==> $name: build + preview"
  npm run build --workspace "$dir" >/dev/null
  npm run preview --workspace "$dir" &
  PIDS+=($!)
done

echo "==> shell: dev (http://localhost:5173)"
npm run dev --workspace shell
