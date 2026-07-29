#!/usr/bin/env bash
# Crea un microfrontend (remote) y lo acopla automáticamente a la shell.
# Uso:  bash scripts/new-mfe.sh [nombre]
# Si no se pasa nombre, lo pide de forma interactiva.
set -euo pipefail
cd "$(dirname "$0")/.."

# --- 1. Nombre --------------------------------------------------------------
NAME="${1:-}"
if [ -z "$NAME" ]; then
  read -rp "Nombre del microfrontend (ej. solicitudes): " NAME
fi
# normaliza: minúsculas, solo letras/números/guiones
NAME=$(echo "$NAME" | tr '[:upper:]' '[:lower:]' | tr -cs 'a-z0-9-' '-' | sed 's/^-*//; s/-*$//')
if [ -z "$NAME" ]; then echo "Nombre inválido." >&2; exit 1; fi
if ! echo "$NAME" | grep -qE '^[a-z][a-z0-9-]*$'; then
  echo "El nombre debe empezar por letra y usar solo a-z 0-9 -." >&2; exit 1
fi

DIR="microfrontends/$NAME"
if [ -d "$DIR" ]; then echo "Ya existe $DIR." >&2; exit 1; fi
if grep -q "'$NAME/App'" shell/src/remotes.ts 2>/dev/null; then
  echo "'$NAME' ya está acoplado en la shell." >&2; exit 1
fi

# etiqueta con primera letra mayúscula, variable de entorno en MAYÚSCULAS
LABEL="$(echo "${NAME:0:1}" | tr '[:lower:]' '[:upper:]')${NAME:1}"
ENVVAR="VITE_REMOTE_$(echo "$NAME" | tr '[:lower:]-' '[:upper:]_')"

# puerto: 5001 + nº de microfrontends existentes
# ponytail: cuenta directorios; si borras uno puede colisionar — ajusta el puerto a mano si pasa.
mkdir -p microfrontends
EXISTING=$(find microfrontends -maxdepth 1 -mindepth 1 -type d | wc -l | tr -d ' ')
PORT=$((5001 + EXISTING))

echo "==> Creando $DIR  (puerto $PORT, label '$LABEL')"

# --- 2. Archivos del remote -------------------------------------------------
mkdir -p "$DIR/src"

cat > "$DIR/package.json" <<JSON
{
  "name": "$NAME",
  "private": true,
  "version": "0.1.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "@erp/ui": "*",
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "wouter": "^3.3.5"
  },
  "devDependencies": {
    "@originjs/vite-plugin-federation": "^1.3.6",
    "@tailwindcss/vite": "^4.0.0",
    "@types/react": "^18.3.11",
    "@types/react-dom": "^18.3.0",
    "@vitejs/plugin-react": "^4.3.2",
    "tailwindcss": "^4.0.0",
    "typescript": "^5.6.2",
    "vite": "^5.4.8"
  }
}
JSON

cat > "$DIR/vite.config.ts" <<TS
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import federation from '@originjs/vite-plugin-federation'

// Remote federado. Expone \`./App\` para que la shell lo monte.
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    federation({
      name: '$NAME',
      filename: 'remoteEntry.js',
      exposes: { './App': './src/App.tsx' },
      shared: {
        react: {},
        'react-dom': {},
        wouter: { requiredVersion: '^3', version: '3.10.0' },
      },
    }),
  ],
  server: { port: $PORT, strictPort: true },
  preview: { port: $PORT, strictPort: true },
  build: { target: 'esnext' },
})
TS

cat > "$DIR/tsconfig.json" <<'JSON'
{
  "compilerOptions": {
    "target": "ES2022",
    "useDefineForClassFields": true,
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "moduleDetection": "force",
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true
  },
  "include": ["src"]
}
JSON

cat > "$DIR/src/vite-env.d.ts" <<'TS'
/// <reference types="vite/client" />
TS

cat > "$DIR/index.html" <<HTML
<!doctype html>
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>$LABEL — MFE</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=Archivo+Narrow:wght@500;600;700&family=IBM+Plex+Mono:wght@400;500&family=IBM+Plex+Sans:wght@400;500;600&display=swap"
      rel="stylesheet"
    />
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
HTML

cat > "$DIR/src/index.css" <<'CSS'
@import "tailwindcss";
/* Sistema visual compartido: @erp/ui (packages/ui). */
@import "@erp/ui/theme.css";
CSS

# main.tsx: monta el remote en aislamiento para desarrollarlo solo.
cat > "$DIR/src/main.tsx" <<'TSX'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
TSX

cat > "$DIR/src/App.tsx" <<TSX
import { Switch, Route, Link } from 'wouter'
import { ModuleSheet, Notice } from '@erp/ui'

// Rutas propias del microfrontend. Son relativas:
// - montado en la shell → cuelgan de /$NAME (por el \`nest\` del host)
// - en aislamiento (npm run dev) → cuelgan de /
//
// \`ModuleSheet\` es la firma del sistema (ver docs/diseno.md): mantenla para que
// el módulo se lea igual dentro de la shell y en aislamiento.
export default function App() {
  return (
    <ModuleSheet title="$LABEL" route="/$NAME" meta="Área responsable">
      <Switch>
        <Route path="/">
          <div className="space-y-4">
            <p style={{ color: 'var(--ink-soft)' }}>
              Microfrontend "$NAME" — reemplaza este contenido.
            </p>
            <Link href="/detalle" className="link">Ver detalle</Link>
          </div>
        </Route>
        <Route path="/detalle">
          <div className="space-y-4">
            <p style={{ color: 'var(--ink-soft)' }}>Ruta interna de ejemplo.</p>
            <Link href="/" className="link">Volver</Link>
          </div>
        </Route>
        <Route>
          <Notice>
            Esa sección no existe en $LABEL. <Link href="/" className="link">Volver al inicio</Link>.
          </Notice>
        </Route>
      </Switch>
    </ModuleSheet>
  )
}
TSX

# --- 3. Acople en la shell (inserción antes de cada marcador) ---------------
insert_before() { # <archivo> <marcador> <texto>
  local file="$1" marker="$2" tmp
  export SNIPPET="$3" # vía ENVIRON: awk de macOS no acepta saltos de línea en -v
  tmp=$(mktemp)
  awk -v mk="$marker" 'index($0, mk){printf "%s", ENVIRON["SNIPPET"]} {print}' "$file" > "$tmp"
  mv "$tmp" "$file"
  unset SNIPPET
}

insert_before shell/vite.config.ts 'mfe:remotes' \
"          $NAME: env.$ENVVAR || 'http://localhost:$PORT/assets/remoteEntry.js',
"

insert_before shell/src/vite-env.d.ts 'mfe:declarations' \
"declare module '$NAME/App' {
  import type { ComponentType } from 'react'
  const App: ComponentType
  export default App
}

"

insert_before shell/src/remotes.ts 'mfe:registry' \
"  {
    path: '/$NAME',
    label: '$LABEL',
    Component: lazy(() => import('$NAME/App')),
  },
"

insert_before shell/.env.example 'mfe:env' \
"$ENVVAR=http://localhost:$PORT/assets/remoteEntry.js
"

# --- 4. Instalar y avisar ---------------------------------------------------
echo "==> Instalando dependencias (npm install)"
npm install >/dev/null 2>&1 || npm install

cat <<DONE

✔ Microfrontend "$NAME" creado y acoplado.
  Carpeta:  $DIR
  Ruta:     /$NAME   ·  Puerto: $PORT

Siguiente:
  1) Desarrollar el remote solo:   npm run dev  --workspace $DIR
  2) Servirlo para la shell:       npm run build --workspace $DIR && npm run preview --workspace $DIR
  3) Levantar la shell:            npm run dev
  4) Producción (todo):            npm run build
DONE
