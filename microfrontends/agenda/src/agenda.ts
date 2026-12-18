import type { Tone } from '@erp/ui'

const DAY_MS = 86_400_000

// Días desde hoy hasta una fecha ISO (negativo = ya venció).
export function daysUntil(date: string, from = new Date()): number {
  const start = new Date(from.getFullYear(), from.getMonth(), from.getDate()).getTime()
  const [y, m, d] = date.split('-').map(Number)
  return Math.round((new Date(y, m - 1, d).getTime() - start) / DAY_MS)
}

export function deadlineLabel(days: number): string {
  if (days < 0) return 'Vencido'
  if (days === 0) return 'Hoy'
  if (days === 1) return 'Mañana'
  return `En ${days} días`
}

// Cercanía del plazo → intensidad del sistema visual.
export function urgency(days: number): Tone {
  if (days <= 2) return 'seal'
  if (days <= 7) return 'ochre'
  return 'quiet'
}

const FORMAT = new Intl.DateTimeFormat('es-PE', { day: '2-digit', month: 'short' })

export function formatDate(date: string): string {
  const [y, m, d] = date.split('-').map(Number)
  return FORMAT.format(new Date(y, m - 1, d))
}

// --- Calendario semanal -----------------------------------------------------
// La rejilla es una tabla: una fila por tramo de 20 min y una columna por día.
// Un curso ocupa varios tramos con `rowSpan` — el mismo mecanismo que usa un
// horario impreso, sin posicionamiento absoluto ni cálculo de píxeles.

export const WEEKDAYS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes']

export const DAY_START = 7 * 60 // 07:00
export const DAY_END = 20 * 60 // 20:00
export const SLOT_MIN = 20

export const SLOTS = (DAY_END - DAY_START) / SLOT_MIN
export const SLOTS_PER_HOUR = 60 / SLOT_MIN

// day: 1 = lunes … 5 = viernes (coincide con Date#getDay de lunes a viernes).
export type ClassSlot = {
  day: number
  start: string
  end: string
  course: string
  section: string
  room: string
}

export function toMinutes(time: string): number {
  const [h, m] = time.split(':').map(Number)
  return h * 60 + m
}

// Tramo de la rejilla donde cae una hora. Redondea hacia abajo: una clase que
// empieza a las 07:10 arranca en el tramo de las 07:00, no se pierde.
export function slotIndex(time: string): number {
  return Math.floor((toMinutes(time) - DAY_START) / SLOT_MIN)
}

export function hourLabel(slot: number): string {
  const minutes = DAY_START + slot * SLOT_MIN
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`
}

// 'covered' = tramo que se comió el `rowSpan` de arriba: no se dibuja celda.
export type Cell = { class: ClassSlot; span: number } | 'empty' | 'covered'

export function layoutWeek(classes: ClassSlot[], slots = SLOTS, days = WEEKDAYS.length): Cell[][] {
  const grid: Cell[][] = Array.from({ length: slots }, () => Array<Cell>(days).fill('empty'))

  for (const item of classes) {
    const col = item.day - 1
    const start = slotIndex(item.start)
    const span = Math.ceil((toMinutes(item.end) - DAY_START) / SLOT_MIN) - start
    // Fuera de la rejilla o solapado con otro curso: no se dibuja. ponytail:
    // dos clases a la misma hora el mismo día no deberían existir en el
    // horario; si el backend las permite, aquí es donde toca partir la columna.
    if (col < 0 || col >= days || start < 0 || span <= 0 || start + span > slots) continue
    if (grid.slice(start, start + span).some((row) => row[col] !== 'empty')) continue

    grid[start][col] = { class: item, span }
    for (let row = start + 1; row < start + span; row++) grid[row][col] = 'covered'
  }

  return grid
}
