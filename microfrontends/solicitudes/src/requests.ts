import type { Tone } from '@erp/ui'

// Dominio del módulo: tipos de solicitud, formulario de cada uno, flujo de
// aprobación, firma digital y estado. Todo aquí es lógica pura — la interfaz
// vive en los componentes.

export const REQUEST_TYPES = [
  'Retiro de curso',
  'Constancia de estudios',
  'Convalidación',
  'Reserva de matrícula',
  'Rectificación de nota',
] as const

export type RequestType = (typeof REQUEST_TYPES)[number]

// --- Formularios dinámicos --------------------------------------------------
// Cada tipo declara sus campos; el formulario se dibuja a partir de esto, no de
// JSX escrito a mano por tipo.

export type FieldSpec = {
  name: string
  label: string
  control: 'text' | 'numeric' | 'select' | 'date' | 'textarea'
  options?: string[]
  maxLength?: number
  suffix?: string
  required?: boolean
}

const COURSES = ['Cálculo II', 'Álgebra Lineal', 'Métodos Numéricos', 'Seminario de Tesis']

export const FORMS: Record<RequestType, FieldSpec[]> = {
  'Retiro de curso': [
    { name: 'course', label: 'Curso', control: 'select', options: COURSES, required: true },
    { name: 'section', label: 'Sección', control: 'text', maxLength: 2, required: true },
    { name: 'reason', label: 'Motivo del retiro', control: 'textarea', maxLength: 240, required: true },
  ],
  'Constancia de estudios': [
    {
      name: 'purpose',
      label: 'Propósito',
      control: 'select',
      options: ['Trámite laboral', 'Beca', 'Visa', 'Uso personal'],
      required: true,
    },
    { name: 'copies', label: 'Copias', control: 'numeric', maxLength: 1, suffix: 'copias', required: true },
  ],
  Convalidación: [
    { name: 'institution', label: 'Institución de origen', control: 'text', maxLength: 60, required: true },
    { name: 'sourceCourse', label: 'Curso de origen', control: 'text', maxLength: 60, required: true },
    { name: 'targetCourse', label: 'Curso a convalidar', control: 'select', options: COURSES, required: true },
    { name: 'credits', label: 'Créditos', control: 'numeric', maxLength: 2, suffix: 'créditos', required: true },
  ],
  'Reserva de matrícula': [
    { name: 'terms', label: 'Periodos a reservar', control: 'numeric', maxLength: 1, suffix: 'periodos', required: true },
    { name: 'startDate', label: 'Desde', control: 'date', required: true },
    { name: 'reason', label: 'Motivo', control: 'textarea', maxLength: 240, required: true },
  ],
  'Rectificación de nota': [
    { name: 'course', label: 'Curso', control: 'select', options: COURSES, required: true },
    {
      name: 'evaluation',
      label: 'Evaluación',
      control: 'select',
      options: ['Parcial', 'Final', 'Práctica calificada', 'Trabajo final'],
      required: true,
    },
    { name: 'claimedGrade', label: 'Nota que reclama', control: 'numeric', maxLength: 2, required: true },
    { name: 'evidence', label: 'Sustento', control: 'textarea', maxLength: 240, required: true },
  ],
}

// --- Flujo de aprobación ----------------------------------------------------
// Etapas por tipo. La última es siempre el cierre.

export const FLOWS: Record<RequestType, string[]> = {
  'Retiro de curso': ['Recepción', 'Revisión académica', 'Aprobación de Decanato', 'Resuelta'],
  'Constancia de estudios': ['Recepción', 'Emisión', 'Resuelta'],
  Convalidación: [
    'Recepción',
    'Revisión académica',
    'Comisión de convalidaciones',
    'Aprobación de Decanato',
    'Resuelta',
  ],
  'Reserva de matrícula': ['Recepción', 'Revisión académica', 'Aprobación de Decanato', 'Resuelta'],
  'Rectificación de nota': ['Recepción', 'Descargo del docente', 'Revisión académica', 'Resuelta'],
}

export type Status = 'En trámite' | 'Resuelta' | 'Observada' | 'Rechazada'

export type Signature = { signer: string; at: string; hash: string }

export type Step = {
  stage: string
  action: Action
  actor: string
  at: string
  note?: string
  signature?: Signature
}

export type Request = {
  folio: string
  type: RequestType
  student: string
  createdAt: string
  data: Record<string, string>
  stageIndex: number
  status: Status
  history: Step[]
  signature?: Signature
}

export function currentStage(r: Request): string {
  return FLOWS[r.type][r.stageIndex]
}

// --- Firma digital ----------------------------------------------------------
// ponytail: acuse local con SHA-256 (Web Crypto). Prueba que el contenido no
// cambió después de firmar, no la identidad de quien firma — eso exige claves
// del backend (PKI); cuando existan, sustituye `sign` por la llamada al servicio.

function canonical(payload: unknown, signer: string, at: string) {
  return new TextEncoder().encode(`${signer}|${at}|${JSON.stringify(payload)}`)
}

async function digest(bytes: BufferSource): Promise<string> {
  const buffer = await crypto.subtle.digest('SHA-256', bytes)
  return [...new Uint8Array(buffer)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

export async function sign(payload: unknown, signer: string, when = new Date()): Promise<Signature> {
  const at = when.toISOString()
  return { signer, at, hash: await digest(canonical(payload, signer, at)) }
}

export async function verify(payload: unknown, signature: Signature): Promise<boolean> {
  return (await digest(canonical(payload, signature.signer, signature.at))) === signature.hash
}

// Lo que se muestra: el hash entero no cabe en una celda y no se dicta completo.
export function shortHash(hash: string): string {
  return hash.slice(0, 16).toUpperCase()
}

// --- Estado -----------------------------------------------------------------

export type Action = 'approve' | 'observe' | 'reject'

export const ACTION_LABEL: Record<Action, string> = {
  approve: 'Aprobó',
  observe: 'Observó',
  reject: 'Rechazó',
}

// Aplica una decisión del flujo. Una solicitud cerrada (resuelta o rechazada)
// no admite más pasos: el guard vive aquí para que valga por igual venga de
// donde venga la acción.
export function applyAction(request: Request, step: Step): Request {
  if (request.status === 'Resuelta' || request.status === 'Rechazada') return request

  const history = [...request.history, step]
  if (step.action !== 'approve') {
    return { ...request, status: step.action === 'observe' ? 'Observada' : 'Rechazada', history }
  }

  const last = FLOWS[request.type].length - 1
  const stageIndex = Math.min(request.stageIndex + 1, last)
  return { ...request, stageIndex, status: stageIndex === last ? 'Resuelta' : 'En trámite', history }
}

export function statusTone(status: Status): Tone {
  return status === 'Resuelta' ? 'quiet' : status === 'En trámite' ? 'ochre' : 'seal'
}

// Días transcurridos desde una fecha ISO.
export function daysSince(date: string, from = new Date()): number {
  const start = new Date(from.getFullYear(), from.getMonth(), from.getDate()).getTime()
  const [y, m, d] = date.slice(0, 10).split('-').map(Number)
  return Math.round((start - new Date(y, m - 1, d).getTime()) / 86_400_000)
}

// El folio lo emite el backend; hasta entonces, correlativo sobre lo que hay.
export function nextFolio(requests: Request[]): string {
  const max = requests.reduce((n, r) => Math.max(n, Number(r.folio.slice(-4)) || 0), 0)
  return `SOL-2026-${String(max + 1).padStart(4, '0')}`
}

// Lo que llena y firma el solicitante. El folio y la etapa no son suyos: los
// pone el registro al aceptar la solicitud.
export type Draft = {
  type: RequestType
  student: string
  data: Record<string, string>
  signature: Signature
}

export function createRequest(draft: Draft, requests: Request[], when = new Date()): Request {
  return {
    ...draft,
    folio: nextFolio(requests),
    createdAt: when.toISOString().slice(0, 10),
    stageIndex: 0,
    status: 'En trámite',
    history: [],
  }
}

// ponytail: datos de ejemplo — sustituir por la llamada al backend.
export const SEED: Request[] = [
  {
    folio: 'SOL-2026-0148',
    type: 'Retiro de curso',
    student: '20261234',
    createdAt: '2026-08-09',
    data: { course: 'Cálculo II', section: 'B', reason: 'Carga laboral incompatible con el horario.' },
    stageIndex: 1,
    status: 'En trámite',
    history: [{ stage: 'Recepción', action: 'approve', actor: 'Mesa de partes', at: '2026-08-09' }],
  },
  {
    folio: 'SOL-2026-0147',
    type: 'Constancia de estudios',
    student: '20240917',
    createdAt: '2026-08-09',
    data: { purpose: 'Trámite laboral', copies: '2' },
    stageIndex: 2,
    status: 'Resuelta',
    history: [
      { stage: 'Recepción', action: 'approve', actor: 'Mesa de partes', at: '2026-08-09' },
      { stage: 'Emisión', action: 'approve', actor: 'Secretaría Académica', at: '2026-08-10' },
    ],
  },
  {
    folio: 'SOL-2026-0146',
    type: 'Convalidación',
    student: '20251102',
    createdAt: '2026-08-06',
    data: {
      institution: 'Universidad Nacional de Ingeniería',
      sourceCourse: 'Análisis Matemático II',
      targetCourse: 'Cálculo II',
      credits: '4',
    },
    stageIndex: 2,
    status: 'Observada',
    history: [
      { stage: 'Recepción', action: 'approve', actor: 'Mesa de partes', at: '2026-08-06' },
      { stage: 'Revisión académica', action: 'approve', actor: 'Coordinación', at: '2026-08-07' },
      {
        stage: 'Comisión de convalidaciones',
        action: 'observe',
        actor: 'Comisión de convalidaciones',
        at: '2026-08-10',
        note: 'Falta el sílabo sellado del curso de origen.',
      },
    ],
  },
  {
    folio: 'SOL-2026-0145',
    type: 'Reserva de matrícula',
    student: '20239841',
    createdAt: '2026-08-05',
    data: { terms: '1', startDate: '2026-09-01', reason: 'Tratamiento médico prolongado.' },
    stageIndex: 1,
    status: 'En trámite',
    history: [{ stage: 'Recepción', action: 'approve', actor: 'Mesa de partes', at: '2026-08-05' }],
  },
  {
    folio: 'SOL-2026-0144',
    type: 'Rectificación de nota',
    student: '20261234',
    createdAt: '2026-08-02',
    data: { course: 'Álgebra Lineal', evaluation: 'Parcial', claimedGrade: '14', evidence: 'Pregunta 3 calificada sobre 0.' },
    stageIndex: 3,
    status: 'Resuelta',
    history: [
      { stage: 'Recepción', action: 'approve', actor: 'Mesa de partes', at: '2026-08-02' },
      { stage: 'Descargo del docente', action: 'approve', actor: 'Prof. responsable', at: '2026-08-04' },
      { stage: 'Revisión académica', action: 'approve', actor: 'Coordinación', at: '2026-08-06' },
    ],
  },
]
