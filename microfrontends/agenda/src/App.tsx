import { useState } from 'react'
import { ModuleSheet, Field, Tag, Notice } from '@erp/ui'
import { daysUntil, deadlineLabel, formatDate, urgency, type ClassSlot } from './agenda'
import Timetable from './Timetable'

// ponytail: datos de ejemplo — sustituir por la llamada al backend.
const SCHEDULE: ClassSlot[] = [
  { day: 1, start: '07:00', end: '08:40', course: 'Cálculo II', section: 'A', room: 'P-204' },
  { day: 1, start: '10:00', end: '11:40', course: 'Álgebra Lineal', section: 'C', room: 'P-108' },
  { day: 2, start: '08:00', end: '09:40', course: 'Cálculo II', section: 'B', room: 'P-204' },
  { day: 2, start: '16:00', end: '17:40', course: 'Métodos Numéricos', section: 'A', room: 'LAB-3' },
  { day: 3, start: '10:00', end: '11:40', course: 'Álgebra Lineal', section: 'C', room: 'P-108' },
  { day: 3, start: '15:00', end: '16:40', course: 'Seminario de Tesis', section: 'U', room: 'P-301' },
  { day: 4, start: '08:00', end: '09:40', course: 'Cálculo II', section: 'B', room: 'P-204' },
  { day: 4, start: '16:00', end: '17:40', course: 'Métodos Numéricos', section: 'A', room: 'LAB-3' },
  { day: 5, start: '07:00', end: '08:40', course: 'Seminario de Tesis', section: 'U', room: 'P-301' },
  { day: 5, start: '11:00', end: '12:40', course: 'Álgebra Lineal', section: 'C', room: 'P-108' },
]

const EVENTS = [
  { id: 'AGD-2026-0410', kind: 'Examen', date: '2026-08-12', time: '08:00', title: 'Examen parcial · Cálculo II B', place: 'P-204' },
  { id: 'AGD-2026-0411', kind: 'Tutoría', date: '2026-08-12', time: '13:00', title: 'Tutoría obligatoria · estudiante 20251102', place: 'Cubículo 12' },
  { id: 'AGD-2026-0412', kind: 'Reunión', date: '2026-08-13', time: '15:00', title: 'Comité de currículo — revisión de sílabos', place: 'Sala de docentes' },
  { id: 'AGD-2026-0413', kind: 'Entrega de notas', date: '2026-08-14', time: '23:59', title: 'Notas del parcial · Álgebra Lineal C', place: 'Registro académico' },
  { id: 'AGD-2026-0414', kind: 'Fecha límite', date: '2026-08-18', time: '23:59', title: 'Cierre de actas del primer parcial', place: 'Secretaría Académica' },
  { id: 'AGD-2026-0415', kind: 'Examen', date: '2026-08-19', time: '10:00', title: 'Examen parcial · Álgebra Lineal C', place: 'P-108' },
  { id: 'AGD-2026-0416', kind: 'Reunión', date: '2026-08-20', time: '09:00', title: 'Reunión de departamento — carga del próximo ciclo', place: 'Sala 2' },
  { id: 'AGD-2026-0417', kind: 'Tutoría', date: '2026-08-21', time: '11:00', title: 'Asesoría de tesis · estudiante 20239841', place: 'Cubículo 12' },
  { id: 'AGD-2026-0418', kind: 'Entrega de notas', date: '2026-08-26', time: '23:59', title: 'Notas de laboratorio · Métodos Numéricos A', place: 'Registro académico' },
  { id: 'AGD-2026-0419', kind: 'Fecha límite', date: '2026-09-04', time: '23:59', title: 'Envío del informe de tutoría del periodo', place: 'Tutoría y seguimiento' },
]

const KINDS = ['Examen', 'Entrega de notas', 'Tutoría', 'Reunión', 'Fecha límite']

export default function App() {
  const [kind, setKind] = useState('')

  const weekday = new Date().getDay()
  const todayClasses = SCHEDULE.filter((c) => c.day === weekday)

  const agenda = EVENTS.map((e) => ({ ...e, days: daysUntil(e.date) }))
    .filter((e) => kind === '' || e.kind === kind)
    .sort((a, b) => a.days - b.days)

  const week = agenda.filter((e) => e.days >= 0 && e.days <= 7).length

  return (
    <ModuleSheet title="Agenda" route="/agenda" meta="Docente">
      <p style={{ color: 'var(--ink-soft)' }}>
        {todayClasses.length} clases hoy · {week} compromisos en los próximos 7 días de{' '}
        {agenda.length} en el periodo.
      </p>

      <h2 className="eyebrow mt-6">Cursos inscritos — horario semanal</h2>
      <div className="mt-2">
        <Timetable classes={SCHEDULE} today={weekday} />
      </div>

      <h2 className="eyebrow mt-8">Exámenes, notas, tutorías, reuniones y plazos</h2>
      <div className="mt-2" style={{ maxWidth: '18rem' }}>
        <Field label="Tipo">
          <select value={kind} onChange={(e) => setKind(e.target.value)}>
            <option value="">Todos</option>
            {KINDS.map((k) => (
              <option key={k}>{k}</option>
            ))}
          </select>
        </Field>
      </div>

      <div className="mt-5 overflow-x-auto">
        <table className="ledger">
          <caption className="sr-only">Compromisos del periodo</caption>
          <thead>
            <tr>
              <th scope="col">Fecha</th>
              <th scope="col">Hora</th>
              <th scope="col">Tipo</th>
              <th scope="col">Asunto</th>
              <th scope="col">Lugar</th>
              <th scope="col">Plazo</th>
            </tr>
          </thead>
          <tbody>
            {agenda.map((e) => (
              <tr key={e.id}>
                <td className="code">{formatDate(e.date)}</td>
                <td className="code">{e.time}</td>
                <td>{e.kind}</td>
                <td>{e.title}</td>
                <td>{e.place}</td>
                <td>
                  <Tag tone={urgency(e.days)}>{deadlineLabel(e.days)}</Tag>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {agenda.length === 0 && (
        <div className="mt-5">
          <Notice tone="quiet">Nada de ese tipo en el periodo. Elige «Todos» para ver la agenda completa.</Notice>
        </div>
      )}
    </ModuleSheet>
  )
}
