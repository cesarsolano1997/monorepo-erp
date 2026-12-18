// Correr (esm: la firma se comprueba con await de nivel superior):
//   npx esbuild microfrontends/solicitudes/src/requests.check.ts --bundle --platform=node --format=esm | node --input-type=module
import assert from 'node:assert'
import { FLOWS, applyAction, daysSince, nextFolio, sign, verify, type Request, type Step } from './requests'

const base: Request = {
  folio: 'SOL-2026-0200',
  type: 'Retiro de curso', // flujo: Recepción → Revisión académica → Aprobación de Decanato → Resuelta
  student: '20261234',
  createdAt: '2026-08-09',
  data: { course: 'Cálculo II', section: 'B', reason: 'Motivo' },
  stageIndex: 0,
  status: 'En trámite',
  history: [],
}

const step = (action: Step['action'], stage: string): Step => ({
  stage,
  action,
  actor: 'Secretaría Académica',
  at: '2026-08-11',
})

// Flujo de aprobación: avanza etapa a etapa y cierra en la última.
const a1 = applyAction(base, step('approve', 'Recepción'))
assert.equal(a1.stageIndex, 1)
assert.equal(a1.status, 'En trámite')
const a2 = applyAction(a1, step('approve', 'Revisión académica'))
const a3 = applyAction(a2, step('approve', 'Aprobación de Decanato'))
assert.equal(a3.stageIndex, FLOWS['Retiro de curso'].length - 1)
assert.equal(a3.status, 'Resuelta')
assert.equal(a3.history.length, 3)

// Cerrada no admite más pasos.
assert.deepEqual(applyAction(a3, step('approve', 'Resuelta')), a3)
const rejected = applyAction(base, step('reject', 'Recepción'))
assert.equal(rejected.status, 'Rechazada')
assert.deepEqual(applyAction(rejected, step('approve', 'Recepción')), rejected)

// Observar no mueve la etapa; deja la solicitud abierta.
const observed = applyAction(a1, step('observe', 'Revisión académica'))
assert.equal(observed.stageIndex, a1.stageIndex)
assert.equal(observed.status, 'Observada')
assert.equal(applyAction(observed, step('approve', 'Revisión académica')).status, 'En trámite')

// No muta el original.
assert.equal(base.stageIndex, 0)
assert.equal(base.history.length, 0)

assert.equal(daysSince('2026-08-09', new Date(2026, 7, 11)), 2)
assert.equal(daysSince('2026-08-11T15:00:00.000Z', new Date(2026, 7, 11)), 0)

assert.equal(nextFolio([base]), 'SOL-2026-0201')
assert.equal(nextFolio([]), 'SOL-2026-0001')

// Firma digital: verifica el contenido firmado y detecta cualquier cambio.
const payload = { folio: base.folio, data: base.data }
const signature = await sign(payload, 'Ada Quispe', new Date('2026-08-11T10:00:00.000Z'))
assert.equal(signature.hash.length, 64)
assert.equal(await verify(payload, signature), true)
assert.equal(await verify({ ...payload, data: { ...base.data, section: 'C' } }, signature), false)
assert.equal(await verify(payload, { ...signature, signer: 'Otro' }), false)
// Mismo contenido y mismo firmante en otro instante ⇒ otra firma.
const later = await sign(payload, 'Ada Quispe', new Date('2026-08-11T10:00:01.000Z'))
assert.notEqual(later.hash, signature.hash)

console.log('requests ok')
