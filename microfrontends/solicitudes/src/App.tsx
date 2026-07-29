import { useState, type FormEvent } from 'react'
import { Switch, Route, Link } from 'wouter'
import { ModuleSheet, Field, TextField, SearchField, Tag, Notice } from '@erp/ui'

// Rutas propias del microfrontend. Son relativas:
// - montado en la shell → cuelgan de /solicitudes (por el `nest` del host)
// - en aislamiento (npm run dev) → cuelgan de /

// ponytail: datos de ejemplo — sustituir por la llamada al backend.
const REQUESTS = [
  { folio: 'SOL-2026-0148', type: 'Retiro de curso', student: '20261234', days: 2, status: 'En revisión' },
  { folio: 'SOL-2026-0147', type: 'Constancia de estudios', student: '20240917', days: 2, status: 'Resuelta' },
  { folio: 'SOL-2026-0146', type: 'Convalidación', student: '20251102', days: 5, status: 'En revisión' },
  { folio: 'SOL-2026-0145', type: 'Reserva de matrícula', student: '20239841', days: 6, status: 'Recibida' },
  { folio: 'SOL-2026-0144', type: 'Rectificación de nota', student: '20261234', days: 9, status: 'Resuelta' },
]

const REQUEST_TYPES = [
  'Retiro de curso',
  'Constancia de estudios',
  'Convalidación',
  'Reserva de matrícula',
  'Rectificación de nota',
]

function List() {
  const [query, setQuery] = useState('')
  const [maxDays, setMaxDays] = useState('')

  const text = query.trim().toLowerCase()
  const cap = maxDays === '' ? Infinity : Number(maxDays)
  const visible = REQUESTS.filter(
    (r) =>
      r.days <= cap &&
      (text === '' || `${r.folio} ${r.type} ${r.student}`.toLowerCase().includes(text)),
  )
  const pending = visible.filter((r) => r.status !== 'Resuelta').length

  return (
    <>
      <div className="flex flex-wrap items-baseline gap-4">
        <p style={{ color: 'var(--ink-soft)' }}>
          {pending} sin resolver de {visible.length} en el periodo.
        </p>
        <Link href="/nueva" className="btn btn-seal ml-auto">
          Registrar solicitud
        </Link>
      </div>

      <div className="mt-5 flex flex-wrap gap-6">
        <div style={{ flex: '1 1 20rem' }}>
          <SearchField
            label="Buscar"
            placeholder="Folio, tipo o código"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <div style={{ flex: '0 1 11rem' }}>
          <TextField
            label="Tope de días"
            mode="numeric"
            maxLength={2}
            suffix="días"
            placeholder="00"
            value={maxDays}
            onChange={(e) => setMaxDays(e.target.value)}
          />
        </div>
      </div>

      <div className="mt-5 overflow-x-auto">
        <table className="ledger">
          <caption className="sr-only">Solicitudes del periodo</caption>
          <thead>
            <tr>
              <th scope="col">Folio</th>
              <th scope="col">Tipo</th>
              <th scope="col">Estudiante</th>
              <th scope="col" className="num">
                Días en trámite
              </th>
              <th scope="col">Estado</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((r) => (
              <tr key={r.folio}>
                <td className="code">{r.folio}</td>
                <td>{r.type}</td>
                <td className="code">{r.student}</td>
                <td className="code num">{r.days}</td>
                <td>
                  <Tag
                    tone={
                      r.status === 'Resuelta' ? 'quiet' : r.status === 'En revisión' ? 'ochre' : 'seal'
                    }
                  >
                    {r.status}
                  </Tag>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {visible.length === 0 && (
        <div className="mt-5">
          <Notice tone="quiet">Ninguna solicitud coincide. Amplía el tope o borra la búsqueda.</Notice>
        </div>
      )}
    </>
  )
}

function New() {
  const [folio, setFolio] = useState('')

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    // ponytail: folio local para cerrar el flujo; lo emite el backend cuando exista.
    setFolio(`SOL-2026-0${149 + Math.floor(Math.random() * 50)}`)
  }

  if (folio) {
    return (
      <div className="max-w-xl">
        <Notice tone="seal" role="status">
          <p style={{ fontWeight: 500 }}>Solicitud registrada.</p>
          <p className="text-sm" style={{ color: 'var(--ink-soft)' }}>
            Folio <span className="code">{folio}</span>. Secretaría responde en un máximo de 10 días
            hábiles.
          </p>
          <p className="mt-3">
            <Link href="/" className="link">
              Volver al listado
            </Link>
          </p>
        </Notice>
      </div>
    )
  }

  return (
    <form onSubmit={onSubmit} className="max-w-xl space-y-6">
      <Field label="Tipo de solicitud">
        <select required defaultValue="">
          <option value="" disabled>
            Elige una
          </option>
          {REQUEST_TYPES.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </Field>

      <TextField
        label="Código del estudiante"
        mode="numeric"
        maxLength={8}
        prefix="N.º"
        placeholder="20261234"
        required
      />

      <TextField
        label="Motivo"
        maxLength={80}
        placeholder="Describe el motivo en una línea"
        required
      />

      <div className="flex items-center gap-4">
        <button className="btn btn-seal">Registrar solicitud</button>
        <Link href="/" className="link">
          Cancelar
        </Link>
      </div>
    </form>
  )
}

export default function App() {
  return (
    <ModuleSheet title="Solicitudes" route="/solicitudes" meta="Secretaría Académica">
      <Switch>
        <Route path="/" component={List} />
        <Route path="/nueva" component={New} />
        <Route>
          <Notice>
            Esa sección no existe en Solicitudes.{' '}
            <Link href="/" className="link">
              Ir al listado
            </Link>
            .
          </Notice>
        </Route>
      </Switch>
    </ModuleSheet>
  )
}
