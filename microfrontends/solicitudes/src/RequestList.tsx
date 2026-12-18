import { useState } from 'react'
import { Link } from 'wouter'
import { SearchField, TextField, Field, Tag, Notice } from '@erp/ui'
import { currentStage, daysSince, statusTone, type Request } from './requests'

type Props = { requests: Request[] }

export default function RequestList({ requests }: Props) {
  const [query, setQuery] = useState('')
  const [maxDays, setMaxDays] = useState('')
  const [status, setStatus] = useState('')

  const text = query.trim().toLowerCase()
  const cap = maxDays === '' ? Infinity : Number(maxDays)
  const visible = requests
    .map((r) => ({ ...r, days: daysSince(r.createdAt) }))
    .filter(
      (r) =>
        r.days <= cap &&
        (status === '' || r.status === status) &&
        (text === '' || `${r.folio} ${r.type} ${r.student}`.toLowerCase().includes(text)),
    )
  const open = visible.filter((r) => r.status !== 'Resuelta' && r.status !== 'Rechazada').length

  return (
    <>
      <div className="flex flex-wrap items-baseline gap-4">
        <p style={{ color: 'var(--ink-soft)' }}>
          {open} sin resolver de {visible.length} en el periodo.
        </p>
        <Link href="/nueva" className="btn btn-seal ml-auto">
          Registrar solicitud
        </Link>
      </div>

      <div className="mt-5 flex flex-wrap gap-6">
        <div style={{ flex: '1 1 18rem' }}>
          <SearchField
            label="Buscar"
            placeholder="Folio, tipo o código"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <div style={{ flex: '0 1 12rem' }}>
          <Field label="Estado">
            <select value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="">Todos</option>
              <option>En trámite</option>
              <option>Observada</option>
              <option>Resuelta</option>
              <option>Rechazada</option>
            </select>
          </Field>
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
              <th scope="col">Etapa</th>
              <th scope="col" className="num">
                Días en trámite
              </th>
              <th scope="col">Estado</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((r) => (
              <tr key={r.folio}>
                <td>
                  <Link href={`/${r.folio}`} className="link code">
                    {r.folio}
                  </Link>
                </td>
                <td>{r.type}</td>
                <td className="code">{r.student}</td>
                <td>{currentStage(r)}</td>
                <td className="code num">{r.days}</td>
                <td>
                  <Tag tone={statusTone(r.status)}>{r.status}</Tag>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {visible.length === 0 && (
        <div className="mt-5">
          <Notice tone="quiet">
            Ninguna solicitud coincide. Amplía el tope, cambia el estado o borra la búsqueda.
          </Notice>
        </div>
      )}
    </>
  )
}
