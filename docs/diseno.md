# Sistema visual

Todo vive en **`@erp/ui`** (`packages/ui`): los tokens y clases en
`src/theme.css`, los componentes en `src/*.tsx`. Lo consumen la shell y cada
microfrontend, así un módulo se ve igual montado en la shell que en aislamiento.

Es un **paquete de workspace, no publicado**: npm lo enlaza por símlink y Vite
compila su fuente TypeScript directamente. No hay build, ni versión que subir,
ni reinstalar tras cada cambio.

```jsonc
// <mfe>/package.json
"dependencies": { "@erp/ui": "*", ... }
```
```css
/* <mfe>/src/index.css */
@import "tailwindcss";
@import "@erp/ui/theme.css";
```
```tsx
import { ModuleSheet, Field, Tag, Notice } from '@erp/ui'
```

**Module Federation no inyecta el CSS de un remote en la shell** — solo trae su
JS. Por eso `shell/src/index.css` lleva `@source "../../microfrontends"`: Tailwind
escanea las fuentes de los remotes y sus utilidades quedan en la hoja de la
shell. Si un módulo se ve sin estilos dentro de la shell pero bien en aislamiento,
empieza por ahí.

## Dirección

Libro de registro académico: papel de ledger, reglas finas, tipografía de
formulario y **un solo acento** (el sello institucional). Nada de segundo color
decorativo — si algo necesita destacar, quítale peso a lo de al lado.

## Tokens

| Token | Uso |
|---|---|
| `--paper` | lienzo de la aplicación |
| `--surface` | hoja de contenido (`.sheet`) |
| `--band` | banda alterna del ledger, estado activo |
| `--ink` / `--ink-soft` | texto principal / secundario |
| `--rule` | reglas y bordes |
| `--seal` | acción primaria, módulo activo, urgente |
| `--ochre` | único estado extra: aviso |

Tipografía: **Archivo Narrow** (títulos, etiquetas, botones — siempre en caja
alta con tracking), **IBM Plex Sans** (cuerpo), **IBM Plex Mono** (`.code`: todo
dato que se dicta — folio, código de estudiante, ruta, periodo).

Escala: `--t-xs` 11px · `--t-sm` 13px · `--t-base` 15px · `--t-lg` 20px ·
`--t-xl` 28px · `--t-2xl` 40px.

## Componentes — atomic design

```
packages/ui/src/
├── tokens/      tone.ts                    vocabulario compartido
├── utils/       digitsOnly.ts              lógica pura, con su comprobación
├── atoms/       Tag  IconSearch            una sola cosa, no se puede partir
├── molecules/   Field  TextField           dos o tres átomos con un trabajo
│               SearchField  Notice
├── organisms/   ModuleSheet                sección completa y autónoma
└── theme.css                               tokens y clases
```

Los **templates** y **pages** de atomic design viven en las apps, no en el
paquete: la plantilla es el `Layout` de la shell y las páginas son los `App.tsx`
de cada microfrontend. El paquete no llega ahí porque no conoce el router ni la
sesión.

| Capa | Componente | Para qué |
|---|---|---|
| atom | `<Tag tone>` | Estado de un registro. |
| atom | `<IconSearch>` | Lupa. SVG inline, hereda `currentColor`. |
| molecule | `<Field label>` | Envuelve cualquier control (select, textarea, input a mano). |
| molecule | `<TextField label>` | El campo de texto del sistema. Ver abajo. |
| molecule | `<SearchField label>` | Búsqueda: `TextField` con lupa y `type="search"`. |
| molecule | `<Notice tone role>` | Aviso, error o informativo. |
| organism | `<ModuleSheet title route meta>` | **La firma del sistema.** Toda pantalla de módulo abre con ella. `new-mfe.sh` ya la genera. |

`tone` es el mismo vocabulario en todo el sistema: `seal` (urgente / acción /
error), `ochre` (aviso), `quiet` (informativo).

**Dónde va uno nuevo:** ¿se puede partir en piezas con sentido propio? Si no,
`atoms/`. ¿Agrupa dos o tres átomos para una tarea (etiqueta + control, icono +
texto)? `molecules/`. ¿Es una sección que se sostiene sola en la página?
`organisms/`. Añádelo al `index.ts` de su capa; la raíz ya reexporta todo, así
que el consumidor siempre importa igual:

```tsx
import { Tag, Field, ModuleSheet } from '@erp/ui'
```

No hay componente para `.btn`, `.ledger` ni `.stamp`: son clases. Un `<Button>`
que solo pone `className="btn"` añade una capa sin añadir nada.

## Campos de texto

```tsx
<TextField label="Código del estudiante" mode="numeric" maxLength={8} prefix="N.º" />
<TextField label="Tope de días" mode="numeric" maxLength={2} suffix="días" />
<SearchField label="Buscar" placeholder="Folio, tipo o código" />
```

| Prop | Por defecto | Qué hace |
|---|---|---|
| `label` | — | Obligatoria. Va **encima** del campo, en `.eyebrow`. Nunca un placeholder haciendo de etiqueta. |
| `type` | `"text"` | `text · search · password · tel · email`. |
| `mode` | `"text"` | `"numeric"` acepta solo dígitos: pone `inputMode="numeric"` y filtra lo que se escriba o se pegue. |
| `maxLength` | — | Límite de escritura. Es el atributo nativo: el navegador corta, no hay estado que sincronizar. |
| `prefix` / `suffix` | — | Afijos en la misma línea de base (`N.º ____`, `____ días`). Aceptan texto o un icono. |
| resto | — | Cualquier prop de `<input>`: `value`, `onChange`, `placeholder`, `required`, `name`, `disabled`. |

**Por qué `mode="numeric"` y no `type="number"`:** `type="number"` ignora
`maxLength`, añade spinners, cambia el valor al hacer scroll y devuelve `""`
ante cualquier texto intermedio. El campo se queda en `text` y se filtra con
`digitsOnly`, así `maxLength` sigue funcionando.

Controles que no son `<input>` de texto van dentro de `<Field>` con el elemento
nativo: `<select>`, `<input type="date">` y `<textarea>` (texto redactado — sale
en tipografía de cuerpo y solo se estira a lo alto). No hay componente para
ellos: `Field` ya pone la etiqueta, la regla y el foco.

El renglón (`.field-control`) lleva la regla y el foco; el prefijo, el control y
el sufijo comparten una sola línea de base. El foco engorda el subrayado con
`box-shadow` para no desplazar 1px el contenido, y `:has(:focus-visible)` deja
el anillo solo para quien navega con teclado.

Comprobación del filtro numérico:

```bash
npx esbuild packages/ui/src/utils/digitsOnly.check.ts --bundle --platform=node | node
```

**Los componentes no usan utilidades de Tailwind, solo clases de `theme.css`.**
Si empiezan a usarlas, cada consumidor tendría que añadir
`@source ".../packages/ui"` — la misma trampa que el CSS federado. No lo hagas.

## Clases

- `.sheet` — superficie de trabajo. Sin radio: es una hoja.
- `.masthead` + `.module-body` — los usa `ModuleSheet`; a mano solo si la hoja
  tiene que ser otro elemento (el `<form>` del login).
- `.ledger` — tabla con bandas alternas; `.num` para columnas de cifras. No hay
  componente: cada tabla tiene columnas distintas y un `<Ledger>` genérico sería
  configuración disfrazada de abstracción.
- `.btn` / `.btn-seal` — secundario / primario. Un `<Button>` no ganaría nada
  sobre la clase.
- `.stamp` — el periodo estampado. **Una vez por pantalla** (hoy: login).
- `.eyebrow`, `.code`, `.link`, `.rail-item`, `.skeleton`.

## Reglas

- **Todo identificador va en inglés**: componentes, props, funciones, variables,
  tipos, claves de datos y nombres de archivo (`tone`, `mode`, `digitsOnly`,
  `currentTerm`). Los textos de la interfaz y los comentarios van en español —
  son contenido, no código. Sin mezclas dentro de un mismo nombre.
- El foco visible (`:focus-visible`) no se quita nunca.
- `prefers-reduced-motion` ya está respetado globalmente en `theme.css`.
- Movimiento: solo la carga de un remote y las transiciones de hover. Nada más.
- Antes de añadir un color o una clase, mira si ya existe una pieza que sirva.
- `react` va en `peerDependencies` de `@erp/ui`, nunca en `dependencies`:
  duplicar React rompe los hooks. Ya es singleton en el `shared` de federation.
- Cada remote empaqueta su propia copia de los componentes (unos KB). Es a
  propósito: el arranque de un módulo no depende de que el design system esté
  arriba.

## Cuándo publicarlo a un registro

Cuando un remote se mude a otro repositorio. Entonces sí: `build` con `tsup`,
versión semántica y `peerDependencies` estrictas. La otra vía —federar `@erp/ui`
como un remote más— permite actualizar el diseño sin redesplegar los módulos,
pero añade un servidor y un modo de fallo nuevo (design system caído = todo sin
estilos). No la tomes hasta que coordinar versiones duela de verdad.
