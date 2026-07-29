import { ModuleSheet, Notice, Tag, type Tone } from '@erp/ui'

// ponytail: datos de ejemplo — sustituir por la llamada al backend.
const ALERTS = [
  {
    id: 'ALT-2026-0312',
    level: 'Urgente',
    title: 'Deuda pendiente bloquea la matrícula',
    detail: 'Tesorería retuvo la matrícula del periodo. Regulariza antes del cierre.',
    student: '20239841',
    deadline: 'Vence en 2 días',
  },
  {
    id: 'ALT-2026-0311',
    level: 'Urgente',
    title: 'Riesgo académico: tercera matrícula en Cálculo II',
    detail: 'Una desaprobación más causa separación temporal. Requiere tutoría obligatoria.',
    student: '20251102',
    deadline: 'Vence en 5 días',
  },
  {
    id: 'ALT-2026-0309',
    level: 'Aviso',
    title: 'Cierra el plazo de retiro de curso',
    detail: 'Después de la fecha, el curso se califica como desaprobado.',
    student: '20261234',
    deadline: 'Vence en 9 días',
  },
  {
    id: 'ALT-2026-0305',
    level: 'Informativa',
    title: 'Constancia de estudios lista',
    detail: 'Recójala en Secretaría Académica con su documento de identidad.',
    student: '20240917',
    deadline: 'Sin plazo',
  },
]

// Nivel de la alerta → tono del sistema visual.
const TONE: Record<string, Tone> = {
  Urgente: 'seal',
  Aviso: 'ochre',
  Informativa: 'quiet',
}

export default function App() {
  const urgent = ALERTS.filter((a) => a.level === 'Urgente').length

  return (
    <ModuleSheet title="Alertas" route="/alertas" meta="Tutoría y seguimiento">
      <p style={{ color: 'var(--ink-soft)' }}>
        {urgent} urgentes de {ALERTS.length} activas. Ordenadas por plazo.
      </p>

      <ul className="mt-5 space-y-3">
        {ALERTS.map((a) => (
          <li key={a.id}>
            <Notice tone={TONE[a.level]}>
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <Tag tone={TONE[a.level]}>{a.level}</Tag>
                <span style={{ fontWeight: 500 }}>{a.title}</span>
                <span className="code" style={{ marginLeft: 'auto', color: 'var(--ink-soft)' }}>
                  {a.deadline}
                </span>
              </div>
              <p className="mt-1 text-sm" style={{ color: 'var(--ink-soft)' }}>
                {a.detail}
              </p>
              <p className="eyebrow mt-2">
                <span className="code">{a.id}</span> · Estudiante{' '}
                <span className="code">{a.student}</span>
              </p>
            </Notice>
          </li>
        ))}
      </ul>
    </ModuleSheet>
  )
}
