# Comandos — levantar el proyecto

Requisitos: Node ≥ 20. Instala una vez con `npm install` en la raíz (registra
todos los workspaces).

## Regla que hay que entender

Los microfrontends (remotes) usan **Module Federation**. Un remote **solo**
expone su `remoteEntry.js` después de `build` + `preview`. En `vite dev` NO lo
expone. La **shell** sí puede correr en `dev`.

La shell carga cada remote de forma perezosa (`lazy`): descarga su
`remoteEntry.js` solo al entrar a esa ruta. Por eso **basta con levantar el
módulo que vas a usar** — los demás, apagados, solo muestran un aviso amarillo
si entras a su ruta. No rompen nada.

## Desarrollo — recomendado

Un solo comando: shell + los módulos que necesites.

```bash
bash scripts/dev.sh solicitudes            # shell + solicitudes
bash scripts/dev.sh solicitudes alertas    # shell + varios módulos
bash scripts/dev.sh all                     # shell + TODOS los módulos
bash scripts/dev.sh                         # solo la shell
```

Compila cada remote, lo sirve en su puerto y levanta la shell en dev
(`http://localhost:5173`). Ctrl-C apaga todo (mata los preview también).

Cada vez que cambies código de un remote, vuelve a correr `scripts/dev.sh`
(recompila). El código de la shell recarga solo (dev).

## Desarrollo — manual (equivalente)

**Terminal 1 — remote:**
```bash
npm run build   --workspace microfrontends/solicitudes
npm run preview --workspace microfrontends/solicitudes   # sirve en :5001
```

**Terminal 2 — shell:**
```bash
npm run dev      # :5173
```

## Trabajar un remote en aislamiento

Sin la shell, con hot-reload, para desarrollar el módulo solo:

```bash
npm run dev --workspace microfrontends/solicitudes   # :5001, monta su propio App
```

## Build de producción (todo)

```bash
npm run build            # scripts/build-all.sh: compila remotes y luego la shell
```

Salida: `shell/dist` y `microfrontends/*/dist` (cada uno con
`assets/remoteEntry.js`). Servir en producción:

```bash
npm run preview --workspace microfrontends/solicitudes &   # :5001
npm run preview --workspace shell                          # :4173
```

En producción, apunta las URLs reales con las variables `VITE_REMOTE_*` al
compilar la shell (ver `shell/.env.example`).

## Crear un microfrontend nuevo

```bash
bash scripts/new-mfe.sh              # pide el nombre
bash scripts/new-mfe.sh matriculas   # o directo
```

Crea el remote y lo acopla a la shell (menú + router + config). Detalle en el
README raíz.

## Puertos

| App | Puerto | Modo |
|-----|--------|------|
| shell | 5173 | dev |
| shell (preview) | 4173 | preview |
| 1er microfrontend | 5001 | preview |
| 2º microfrontend | 5002 | preview |
| … | 5001 + n | preview |

## Errores comunes

| Síntoma | Causa | Solución |
|---------|-------|----------|
| Aviso amarillo "No se pudo cargar X" | el remote X no está levantado o corre en `dev` | `build` + `preview` del remote (usa `scripts/dev.sh X`) |
| 404 en `/assets/remoteEntry.js` | remote en `dev` en vez de `preview` | `preview`, no `dev` |
| Pantalla en blanco / shell no carga | error de sintaxis en la shell (revisar `index.html`, consola) | corregir y reiniciar `npm run dev` |
| Redirige a `/login` siempre | sin sesión | inicia sesión (login base: cualquier usuario/clave no vacíos) |
