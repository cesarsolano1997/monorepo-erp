import { useEffect, useState } from 'react'
import { Link } from 'wouter'
import { Notice, Tag, TextField } from '@erp/ui'
import {
  ACTION_LABEL,
  FLOWS,
  FORMS,
  applyAction,
  currentStage,
  daysSince,
  shortHash,
  sign,
  statusTone,
  verify,
  type Action,
  type Request,
  type Step,
} from './requests'

// ponytail: quien resuelve sale de la sesión del host; el remote no la conoce
// todavía, así que firma con el área. Cuando la shell exponga el usuario, pásalo.
const OFFICER = 'Secretaría Académica'

type Props = { request: Request; onStep: (request: Request) => void }

export default function RequestDetail({ request, onStep }: Props) {
  const [note, setNote] = useState('')
  const [working, setWorking] = useState(false)
  const [valid, setValid] = useState<boolean | null>(null)

  const stages = FLOWS[request.type]
  const closed = request.status === 'Resuelta' || request.status === 'Rechazada'
  const signature = request.signature

  // Verifica la firma contra el contenido que se está mostrando: si alguien
  // alteró los datos después de firmar, deja de coincidir.
  useEffect(() => {
    if (!signature) return
    let alive = true
    verify({ type: request.type, student: request.student, data: request.data }, signature).then(
      (ok) => alive && setValid(ok),
    )
    return () => {
      alive = false
    }
  }, [request, signature])

  async function decide(action: Action) {
    setWorking(true)
    const step: Step = {
      stage: currentStage(request),
      action,
      actor: OFFICER,
      at: new Date().toISOString().slice(0, 10),
      note: note.trim() || undefined,
    }
    step.signature = await sign(
      { folio: request.folio, stage: step.stage, action, note: step.note },
      OFFICER,
    )
    onStep(applyAction(request, step))
    setNote('')
    setWorking(false)
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-baseline gap-x-4 gap-y-2">
        <span className="code" style={{ fontSize: 'var(--t-lg)' }}>
          {request.folio}
        </span>
        <span>{request.type}</span>
        <Tag tone={statusTone(request.status)}>{request.status}</Tag>
        <span className="text-sm ml-auto" style={{ color: 'var(--ink-soft)' }}>
          Estudiante <span className="code">{request.student}</span> · {daysSince(request.createdAt)}{' '}
          días en trámite
        </span>
      </div>

      <section>
        <h2 className="eyebrow">Datos de la solicitud</h2>
        <dl className="mt-2 grid gap-x-8 gap-y-2" style={{ gridTemplateColumns: 'auto 1fr' }}>
          {FORMS[request.type].map((spec) => (
            <div key={spec.name} className="contents">
              <dt className="text-sm" style={{ color: 'var(--ink-soft)' }}>
                {spec.label}
              </dt>
              <dd className="text-sm">{request.data[spec.name] || '—'}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section>
        <h2 className="eyebrow">Firma digital del solicitante</h2>
        {signature ? (
          <div className="mt-2 text-sm">
            <p>
              {signature.signer} · <span className="code">{signature.at.slice(0, 10)}</span>
            </p>
            <p className="code mt-1" style={{ color: 'var(--ink-soft)' }}>
              SHA-256 {shortHash(signature.hash)}
            </p>
            <p className="mt-2">
              {valid === null ? (
                <Tag>Verificando…</Tag>
              ) : valid ? (
                <Tag>Firma verificada · el contenido no cambió</Tag>
              ) : (
                <Tag tone="seal">Firma no coincide con los datos</Tag>
              )}
            </p>
          </div>
        ) : (
          <p className="mt-2 text-sm" style={{ color: 'var(--ink-soft)' }}>
            Registrada en mesa de partes antes de la firma digital.
          </p>
        )}
      </section>

      <section>
        <h2 className="eyebrow">Flujo de aprobación</h2>
        <ol className="mt-2 space-y-1">
          {stages.map((stage, i) => {
            const done = i < request.stageIndex
            const active = i === request.stageIndex
            return (
              <li key={stage} className="flex flex-wrap items-baseline gap-3">
                <span className="code" style={{ color: 'var(--ink-soft)' }}>
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span
                  style={{
                    fontWeight: active ? 500 : 400,
                    color: done || active ? 'var(--ink)' : 'var(--ink-soft)',
                  }}
                >
                  {stage}
                </span>
                {done && <Tag>Cumplida</Tag>}
                {active && (
                  <Tag tone={statusTone(request.status)}>
                    {closed ? request.status : request.status === 'Observada' ? 'Observada' : 'En curso'}
                  </Tag>
                )}
              </li>
            )
          })}
        </ol>
      </section>

      <section>
        <h2 className="eyebrow">Seguimiento</h2>
        <div className="mt-2 overflow-x-auto">
          <table className="ledger">
            <caption className="sr-only">Historial de la solicitud {request.folio}</caption>
            <thead>
              <tr>
                <th scope="col">Fecha</th>
                <th scope="col">Etapa</th>
                <th scope="col">Decisión</th>
                <th scope="col">Responsable</th>
                <th scope="col">Observación</th>
                <th scope="col">Firma</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="code">{request.createdAt}</td>
                <td>—</td>
                <td>Registró</td>
                <td>{signature?.signer ?? 'Mesa de partes'}</td>
                <td>Solicitud presentada</td>
                <td className="code">{signature ? shortHash(signature.hash) : '—'}</td>
              </tr>
              {request.history.map((step, i) => (
                <tr key={`${step.at}-${i}`}>
                  <td className="code">{step.at}</td>
                  <td>{step.stage}</td>
                  <td>{ACTION_LABEL[step.action]}</td>
                  <td>{step.actor}</td>
                  <td>{step.note ?? '—'}</td>
                  <td className="code">{step.signature ? shortHash(step.signature.hash) : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {closed ? (
        <Notice tone="quiet">
          Trámite cerrado como <strong>{request.status.toLowerCase()}</strong>. No admite más pasos.
        </Notice>
      ) : (
        <section>
          <h2 className="eyebrow">Resolver etapa «{currentStage(request)}»</h2>
          <div className="mt-2 max-w-xl space-y-4">
            <TextField
              label="Observación"
              maxLength={120}
              placeholder="Obligatoria para observar o rechazar"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
            <div className="flex flex-wrap items-center gap-3">
              <button className="btn btn-seal" disabled={working} onClick={() => decide('approve')}>
                Aprobar y firmar
              </button>
              <button
                className="btn"
                disabled={working || note.trim() === ''}
                onClick={() => decide('observe')}
              >
                Observar
              </button>
              <button
                className="btn"
                disabled={working || note.trim() === ''}
                onClick={() => decide('reject')}
              >
                Rechazar
              </button>
            </div>
          </div>
        </section>
      )}

      <p>
        <Link href="/" className="link">
          Volver al listado
        </Link>
      </p>
    </div>
  )
}
