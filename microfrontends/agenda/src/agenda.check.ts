// Correr:  npx esbuild microfrontends/agenda/src/agenda.check.ts --bundle --platform=node | node
import assert from 'node:assert'
import {
  daysUntil,
  deadlineLabel,
  hourLabel,
  layoutWeek,
  slotIndex,
  toMinutes,
  urgency,
  type ClassSlot,
} from './agenda'

const today = new Date(2026, 7, 11)

assert.equal(daysUntil('2026-08-11', today), 0)
assert.equal(daysUntil('2026-08-12', today), 1)
assert.equal(daysUntil('2026-08-10', today), -1)
assert.equal(daysUntil('2026-09-10', today), 30)
// El cambio de hora no debe mover el conteo (redondeo a días completos).
assert.equal(daysUntil('2026-04-01', new Date(2026, 2, 30, 23, 30)), 2)

assert.equal(deadlineLabel(-3), 'Vencido')
assert.equal(deadlineLabel(0), 'Hoy')
assert.equal(deadlineLabel(1), 'Mañana')
assert.equal(deadlineLabel(9), 'En 9 días')

assert.equal(urgency(-1), 'seal')
assert.equal(urgency(2), 'seal')
assert.equal(urgency(3), 'ochre')
assert.equal(urgency(7), 'ochre')
assert.equal(urgency(8), 'quiet')

// --- Calendario -------------------------------------------------------------
assert.equal(toMinutes('07:00'), 420)
assert.equal(toMinutes('16:40'), 1000)
assert.equal(slotIndex('07:00'), 0)
assert.equal(slotIndex('08:00'), 3)
assert.equal(slotIndex('07:10'), 0) // hora suelta: cae en el tramo que la contiene
assert.equal(hourLabel(0), '07:00')
assert.equal(hourLabel(3), '08:00')

const clase = (day: number, start: string, end: string, course = 'Cálculo II'): ClassSlot => ({
  day,
  start,
  end,
  course,
  section: 'A',
  room: 'P-204',
})

const week = layoutWeek([clase(1, '07:00', '08:40'), clase(2, '08:00', '09:40')])
const first = week[0][0]
assert.notEqual(first, 'empty')
assert.equal(typeof first === 'object' && first.span, 5) // 100 min = 5 tramos de 20
// Los tramos siguientes los cubre el rowSpan; el último ya vuelve a estar libre.
assert.deepEqual(week.slice(1, 5).map((row) => row[0]), ['covered', 'covered', 'covered', 'covered'])
assert.equal(week[5][0], 'empty')
// Cada clase en su columna; el resto de la semana, vacío.
assert.equal(week[0][1], 'empty')
assert.notEqual(week[3][1], 'empty')
assert.equal(week.every((row) => row[4] === 'empty'), true)

// Solape: gana la primera, la segunda no se dibuja (no puede pisar la rejilla).
const overlap = layoutWeek([clase(1, '07:00', '08:40'), clase(1, '08:00', '09:40', 'Otro')])
const kept = overlap[0][0]
assert.equal(typeof kept === 'object' && kept.class.course, 'Cálculo II')
assert.equal(overlap[3][0], 'covered')

// Fuera de la rejilla: no rompe ni desborda.
assert.equal(layoutWeek([clase(1, '05:00', '06:00')])[0][0], 'empty')
assert.equal(layoutWeek([clase(1, '19:00', '21:00')]).every((row) => row[0] === 'empty'), true)
assert.equal(layoutWeek([clase(9, '08:00', '09:00')]).every((row) => row.every((c) => c === 'empty')), true)

console.log('agenda ok')
