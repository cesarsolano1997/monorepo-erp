import { Tag } from '@erp/ui'
import { SLOTS_PER_HOUR, WEEKDAYS, hourLabel, layoutWeek, type ClassSlot } from './agenda'

type Props = { classes: ClassSlot[]; today: number }

// Calendario semanal de los cursos inscritos. Es una tabla de verdad: cada fila
// es un tramo de 20 min y cada curso ocupa los suyos con `rowSpan`, así el
// horario se lee igual con lector de pantalla que a simple vista.
export default function Timetable({ classes, today }: Props) {
  const grid = layoutWeek(classes)

  return (
    <div className="overflow-x-auto">
      <table
        style={{ width: '100%', minWidth: '46rem', borderCollapse: 'collapse', tableLayout: 'fixed' }}
      >
        <caption className="sr-only">Horario semanal de cursos inscritos</caption>
        <colgroup>
          <col style={{ width: '4.5rem' }} />
          {WEEKDAYS.map((day) => (
            <col key={day} />
          ))}
        </colgroup>
        <thead>
          <tr>
            <th />
            {WEEKDAYS.map((day, i) => (
              <th
                key={day}
                scope="col"
                className="eyebrow"
                style={{
                  padding: '0.4rem 0.5rem',
                  textAlign: 'left',
                  borderBottom: '1px solid var(--ink-soft)',
                  borderLeft: '1px solid var(--rule)',
                }}
              >
                {day}
                {i + 1 === today && (
                  <>
                    {' '}
                    <Tag tone="seal">Hoy</Tag>
                  </>
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {grid.map((row, slot) => (
            <tr key={slot}>
              {slot % SLOTS_PER_HOUR === 0 && (
                <th
                  scope="row"
                  rowSpan={SLOTS_PER_HOUR}
                  className="code"
                  style={{
                    verticalAlign: 'top',
                    padding: '0.15rem 0.5rem 0 0',
                    textAlign: 'right',
                    fontSize: 'var(--t-xs)',
                    fontWeight: 400,
                    color: 'var(--ink-soft)',
                    borderTop: '1px solid var(--rule)',
                  }}
                >
                  {hourLabel(slot)}
                </th>
              )}

              {row.map((cell, day) => {
                if (cell === 'covered') return null

                const rule = slot % SLOTS_PER_HOUR === 0 ? '1px solid var(--rule)' : 'none'

                if (cell === 'empty') {
                  return (
                    <td
                      key={day}
                      style={{
                        height: '1.05rem',
                        borderTop: rule,
                        borderLeft: '1px solid var(--rule)',
                        background: day + 1 === today ? 'var(--band)' : 'transparent',
                      }}
                    />
                  )
                }

                return (
                  <td
                    key={day}
                    rowSpan={cell.span}
                    style={{
                      verticalAlign: 'top',
                      padding: '0.3rem 0.5rem',
                      borderTop: rule,
                      borderLeft: '2px solid var(--seal)',
                      background: 'var(--band)',
                    }}
                  >
                    <span style={{ display: 'block', fontSize: 'var(--t-sm)', fontWeight: 500 }}>
                      {cell.class.course}
                    </span>
                    <span
                      className="code"
                      style={{ display: 'block', fontSize: 'var(--t-xs)', color: 'var(--ink-soft)' }}
                    >
                      {cell.class.start}–{cell.class.end}
                    </span>
                    <span className="eyebrow" style={{ display: 'block' }}>
                      Sec. {cell.class.section} · {cell.class.room}
                    </span>
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
