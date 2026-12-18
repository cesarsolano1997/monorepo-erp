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
    ├── solicitudes/        # trámites de Secretaría Académica
    │   └── src/
    │       ├── App.tsx           # estado del módulo + rutas
    │       ├── requests.ts       # DOMINIO: tipos, FORMS, FLOWS, firma, estado
    │       ├── requests.check.ts # comprobación del dominio
    │       ├── RequestList.tsx   # listado con filtros
    │       ├── RequestForm.tsx   # formulario dinámico + firma
    │       └── RequestDetail.tsx # flujo, seguimiento y decisiones
    ├── alertas/            # avisos de tutoría y seguimiento
    └── agenda/             # agenda del docente
        └── src/
            ├── agenda.ts     # fechas, plazos, tono y rejilla del calendario
            └── Timetable.tsx # calendario semanal de cursos inscritos
```

## Módulos

| Módulo | Ruta | Puerto | Qué muestra |
|---|---|---|---|
| Solicitudes | `/solicitudes` | 5001 | Trámites de principio a fin: **formulario dinámico** por tipo, **firma digital**, **flujo de aprobación** y **seguimiento** del estado. |
| Alertas | `/alertas` | 5002 | Alertas académicas por nivel (urgente · aviso · informativa). |
| Agenda | `/agenda` | 5003 | Agenda del docente en **una sola pantalla**: **calendario semanal** de los cursos inscritos y compromisos —exámenes, entrega de notas, tutorías, reuniones y fechas límite— filtrables por tipo y ordenados por plazo. |

### Solicitudes

Rutas: `/` listado · `/nueva` alta · `/:folio` seguimiento.

Todo el dominio vive en `src/requests.ts` (lógica pura, con su comprobación al
lado); los componentes solo dibujan.

| Función | Cómo está resuelta |
|---|---|
| **Formularios dinámicos** | `FORMS` declara los campos de cada tipo (`FieldSpec`: control, opciones, límite, obligatorio). `RequestForm` los dibuja a partir de esa tabla — añadir un tipo es añadir una entrada, no escribir JSX. Los controles son los del sistema (`Field`, `TextField`) y los nativos (`<select>`, `<input type="date">`, `<textarea>`); la validación es la del navegador (`required`, `maxLength`). |
| **Flujo de aprobación** | `FLOWS` define las etapas por tipo (p. ej. Recepción → Revisión académica → Aprobación de Decanato → Resuelta). `applyAction` aplica la decisión: **aprobar** avanza de etapa y cierra en la última; **observar** deja la solicitud abierta sin mover la etapa; **rechazar** la cierra. Una solicitud cerrada no admite más pasos — el guard está en `applyAction`, no en los botones. |
| **Firma digital** | `sign` sella el contenido con SHA-256 (Web Crypto) y `verify` lo recomprueba: el detalle muestra «Firma verificada» solo si los datos siguen siendo los firmados. Firma el solicitante al registrar y quien resuelve en cada etapa. **Es acuse de integridad, no de identidad** — eso exige claves del backend (PKI); cuando existan, se sustituye `sign` por la llamada al servicio. |
| **Seguimiento** | El detalle muestra las etapas con su marca (cumplida · en curso · pendiente), el historial completo —fecha, etapa, decisión, responsable, observación y firma— y el listado trae columna de etapa y filtro por estado. |

El estado vive en memoria (`useState` en `App.tsx`, semilla en `SEED`): se
pierde al recargar hasta que haya backend.

**Cómo circula una solicitud**

```
/nueva          FORMS[tipo] dibuja los campos
                  ↓ firmar               sign(payload) → SHA-256
                createRequest()          folio, etapa 0, estado «En trámite»
/:folio         FLOWS[tipo] etapa a etapa
                  ↓ aprobar / observar / rechazar (cada paso se firma)
                applyAction()            avanza, deja abierta o cierra
                                         cerrada ⇒ no admite más pasos
```

**Añadir un tipo de solicitud** — dos entradas en `requests.ts`, nada de JSX:

```ts
REQUEST_TYPES  // 1. el nombre
FORMS['Nuevo tipo'] = [{ name: 'field', label: 'Campo', control: 'text', required: true }]
FLOWS['Nuevo tipo'] = ['Recepción', 'Revisión académica', 'Resuelta']
```

`control` acepta `text · numeric · select · date · textarea`; `select` necesita
`options`. TypeScript obliga a completar `FORMS` y `FLOWS` para cada tipo: si
falta uno, el build falla.

**Modelo** — `Request` (folio, tipo, estudiante, `data` del formulario,
`stageIndex`, `status`, `history`, `signature`) · `Step` (etapa, decisión,
responsable, fecha, observación, firma) · `Signature` (firmante, fecha, hash).
Estados: `En trámite · Observada · Resuelta · Rechazada`; el tono visual de cada
uno sale de `statusTone`.

### Agenda

No usa router: es una pantalla única, así que no define `<Route>` propias. La
lógica vive aparte en `src/agenda.ts` con su comprobación al lado.

**Calendario semanal** (`Timetable.tsx`) — rejilla de lunes a viernes, de 07:00
a 20:00 en tramos de 20 min. Es una `<table>` de verdad: cada curso ocupa sus
tramos con `rowSpan`, así el horario se lee igual con lector de pantalla que a
simple vista, y no hay posicionamiento absoluto ni cálculo de píxeles. La
columna del día actual va en `--band` y su cabecera lleva la etiqueta «Hoy».

`layoutWeek(classes)` arma la matriz `[tramo][día]` y decide qué celda se
dibuja: `{ class, span }` la que abre el curso, `'covered'` la que se comió el
`rowSpan`, `'empty'` el hueco. Descarta lo que no cabe en la rejilla y, ante un
solape, conserva el primer curso — dos clases a la misma hora el mismo día no
deberían existir; si el backend las permite, ahí es donde toca partir la
columna.

**Plazos** — el tono de cada compromiso sale de `urgency`: ≤2 días `seal`,
≤7 días `ochre`, el resto `quiet`. Los datos son de ejemplo (marcados
`// ponytail:`) hasta que exista el backend.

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
