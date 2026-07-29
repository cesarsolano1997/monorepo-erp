# ERP Académico — Microfrontends

Shell (host) + microfrontends (remotes) con **React + Vite + TypeScript + TailwindCSS**.
El acoplamiento entre apps usa **Module Federation** (`@originjs/vite-plugin-federation`).

> **Cómo levantar el proyecto y cada microfrontend → [`docs/comandos.md`](docs/comandos.md).**
> **Sistema visual (tokens, piezas, reglas) → [`docs/diseno.md`](docs/diseno.md).**

## Estructura

```
microFrontend/
├── package.json            # workspaces + scripts raíz
├── packages/
│   └── ui/                 # @erp/ui — DESIGN SYSTEM (atomic design)
│       └── src/
│           ├── theme.css   # tokens y clases
│           ├── tokens/     # tono (seal / ochre / quiet)
│           ├── atoms/      # Tag
│           ├── molecules/  # Field, Notice
│           └── organisms/  # ModuleSheet
├── docs/
│   ├── comandos.md         # cómo levantar shell y microfrontends
│   └── diseno.md           # tokens, piezas y reglas de diseño
├── scripts/
│   ├── dev.sh              # levanta shell + solo los módulos que pases
│   ├── new-mfe.sh          # crea un microfrontend y lo acopla a la shell
│   └── build-all.sh        # compila remotes y luego la shell
├── shell/                  # HOST — login, layout, router, monta remotes
│   ├── vite.config.ts      # define los remotes (URLs por env)
│   └── src/
│       ├── main.tsx        # BrowserRouter + AuthProvider
│       ├── App.tsx         # layout, nav y rutas (públicas vs protegidas)
│       ├── remotes.ts      # REGISTRO de microfrontends (lo llena new-mfe.sh)
│       ├── auth/           # AuthContext (login base) + ProtectedRoute (guard)
│       ├── pages/Login.tsx
│       └── components/RemoteBoundary.tsx  # aísla fallos de un remote
└── microfrontends/         # REMOTES (créalos con scripts/new-mfe.sh)
    └── solicitudes/        # ejemplo ya generado
```

## Lineamientos

**Arquitectura**
- La shell es el único **host**; cada microfrontend es un **remote** independiente que expone un módulo `./App` (export default) vía Module Federation.
- La shell carga cada remote de forma **perezosa** (`lazy` + `import()`): descarga su `remoteEntry.js` solo al entrar a su ruta. Basta levantar el módulo que se va a usar; los demás, apagados, no afectan a la shell.
- Todo fallo de carga/render de un remote lo aísla `RemoteBoundary` (Suspense + ErrorBoundary): un módulo caído nunca tumba la shell.

**Acoplamiento**
- No se edita el registro a mano: se usa `scripts/new-mfe.sh`, que crea el remote e inserta su config en 4 anclas `// mfe:*` de la shell (`vite.config.ts`, `vite-env.d.ts`, `remotes.ts`, `.env.example`).
- **No borrar** los comentarios `// mfe:...` — son las anclas de inserción del script.
- **Diseño:** todo módulo consume `@erp/ui` (`packages/ui`) — paquete de workspace enlazado por símlink, sin build ni publicación. Ver [`docs/diseno.md`](docs/diseno.md).
- **CSS:** federation no inyecta el CSS de un remote en la shell. Por eso la shell escanea las fuentes de los remotes con `@source "../../microfrontends"` en `shell/src/index.css`.
- Dependencias compartidas (singleton): `react`, `react-dom`, `wouter`. Mantener la misma versión mayor en shell y remotes.
- **Rutas anidadas:** la shell monta cada remote con `nest` (wouter), así el remote define sus propias `<Route>` **relativas** a su ruta (`/solicitudes/nueva`, etc.) sin conocer al host. En aislamiento (`npm run dev`) esas mismas rutas cuelgan de `/`.

**Modos de ejecución**
- Remote: solo expone `remoteEntry.js` tras `build` + `preview`. En `vite dev` NO. La shell sí corre en `dev`.
- Puertos: shell `5173` (dev) / `4173` (preview); remotes `5001`, `5002`, … Ver tabla en `docs/comandos.md`.

**Convenciones**
- **Código en inglés, contenido en español.** Componentes, props, funciones, variables, tipos y nombres de archivo en inglés; los textos de la interfaz y los comentarios en español.
- TypeScript `strict` en shell y remotes.
- Nombre de microfrontend: minúsculas, `a-z 0-9 -`, empieza por letra.
- URLs de remotes por entorno vía variables `VITE_REMOTE_*` (ver `shell/.env.example`); en producción se apuntan a los hosts reales al compilar la shell.

**Autenticación**
- El login (`shell/src/auth/`) protege todas las rutas salvo `/login`; sin sesión, redirige a `/login`.
- Es una base — reemplazar `login()` en `AuthContext.tsx` por la llamada real al backend.

## Crear y acoplar un microfrontend

```bash
bash scripts/new-mfe.sh              # pide el nombre
bash scripts/new-mfe.sh matriculas   # o directo
```

Crea `microfrontends/<nombre>/` (remote Vite completo: federation, Tailwind, TS)
y lo enchufa a la shell en las 4 anclas `mfe:*`. Aparece solo en el menú y el
router. Nombre inválido/duplicado → aborta sin tocar nada.

## Reglas del proyecto (cumplidas)

| # | Regla | Dónde |
|---|-------|-------|
| 1 | React + Vite | `shell/` y remotes (Vite 5) |
| 2 | TypeScript | `tsconfig.json` (strict), todo `src/*.tsx` |
| 3 | Login que limita rutas | `auth/AuthContext.tsx`, `auth/ProtectedRoute.tsx` |
| 4 | Acoplar múltiples frontends | Module Federation + `remotes.ts` + `scripts/new-mfe.sh` |
| 5 | TailwindCSS | `@tailwindcss/vite`, `src/index.css` |
| 6 | Scripts de build | `scripts/build-all.sh`, `dev.sh`, `new-mfe.sh` |
| 7 | Documentación | este README + [`docs/comandos.md`](docs/comandos.md) |
