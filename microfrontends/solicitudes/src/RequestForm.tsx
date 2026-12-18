import { useState, type FormEvent } from 'react'
import { Link } from 'wouter'
import { Field, TextField, Notice } from '@erp/ui'
import {
  FLOWS,
  FORMS,
  REQUEST_TYPES,
  shortHash,
  sign,
  type Draft,
  type FieldSpec,
  type Request,
  type RequestType,
} from './requests'

type Props = { onCreate: (draft: Draft) => Request }

// Un campo del formulario dinámico: lo que se dibuja sale de `FieldSpec`, no de
// JSX escrito a mano para cada tipo de solicitud.
function Control({
  spec,
  value,
  onChange,
}: {
  spec: FieldSpec
  value: string
  onChange: (name: string, value: string) => void
}) {
  switch (spec.control) {
    case 'select':
      return (
        <Field label={spec.label}>
          <select
            required={spec.required}
            value={value}
            onChange={(e) => onChange(spec.name, e.target.value)}
          >
            <option value="" disabled>
              Elige una
            </option>
            {spec.options?.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        </Field>
      )
    case 'date':
      return (
        <Field label={spec.label}>
          <input
            type="date"
            required={spec.required}
            value={value}
            onChange={(e) => onChange(spec.name, e.target.value)}
          />
        </Field>
      )
    case 'textarea':
      return (
        <Field label={spec.label}>
          <textarea
            rows={3}
            maxLength={spec.maxLength}
            required={spec.required}
            value={value}
            onChange={(e) => onChange(spec.name, e.target.value)}
          />
        </Field>
      )
    default:
      return (
        <TextField
          label={spec.label}
          mode={spec.control === 'numeric' ? 'numeric' : 'text'}
          maxLength={spec.maxLength}
          suffix={spec.suffix}
          required={spec.required}
          value={value}
          onChange={(e) => onChange(spec.name, e.target.value)}
        />
      )
  }
}

export default function RequestForm({ onCreate }: Props) {
  const [type, setType] = useState<RequestType | ''>('')
  const [student, setStudent] = useState('')
  const [values, setValues] = useState<Record<string, string>>({})
  const [signer, setSigner] = useState('')
  const [signing, setSigning] = useState(false)
  const [created, setCreated] = useState<Request | null>(null)

  function setValue(name: string, value: string) {
    setValues((v) => ({ ...v, [name]: value }))
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (type === '') return
    setSigning(true)
    // Se firma exactamente lo que se envía: tipo, estudiante y datos del
    // formulario. Cualquier cambio posterior rompe la verificación.
    const payload = { type, student, data: values }
    const signature = await sign(payload, signer.trim())
    setCreated(onCreate({ ...payload, signature }))
    setSigning(false)
  }

  if (created) {
    return (
      <div className="max-w-xl">
        <Notice tone="seal" role="status">
          <p style={{ fontWeight: 500 }}>Solicitud registrada y firmada.</p>
          <p className="mt-1 text-sm" style={{ color: 'var(--ink-soft)' }}>
            Folio <span className="code">{created.folio}</span> · etapa actual{' '}
            {FLOWS[created.type][0]}.
          </p>
          <p className="eyebrow mt-3">Firma digital</p>
          <p className="code text-sm">{shortHash(created.signature!.hash)}</p>
          <p className="mt-3 flex gap-4">
            <Link href={`/${created.folio}`} className="link">
              Ver seguimiento
            </Link>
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
        <select
          required
          value={type}
          onChange={(e) => {
            setType(e.target.value as RequestType)
            setValues({}) // otro tipo, otros campos: lo escrito antes ya no aplica
          }}
        >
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
        minLength={8}
        maxLength={8}
        prefix="N.º"
        placeholder="20261234"
        required
        value={student}
        onChange={(e) => setStudent(e.target.value)}
      />

      {type !== '' &&
        FORMS[type].map((spec) => (
          <Control
            key={spec.name}
            spec={spec}
            value={values[spec.name] ?? ''}
            onChange={setValue}
          />
        ))}

      {type !== '' && (
        <>
          <div className="pt-2" style={{ borderTop: '1px solid var(--rule)' }}>
            <p className="eyebrow mt-4">Firma digital</p>
            <p className="text-sm" style={{ color: 'var(--ink-soft)' }}>
              Al firmar se sella el contenido del formulario. El trámite avanzará por:{' '}
              {FLOWS[type].join(' → ')}.
            </p>
          </div>

          <TextField
            label="Nombre y apellidos de quien firma"
            maxLength={60}
            placeholder="Como figura en el registro"
            required
            value={signer}
            onChange={(e) => setSigner(e.target.value)}
          />

          <label className="flex items-start gap-3 text-sm" style={{ color: 'var(--ink-soft)' }}>
            <input type="checkbox" required style={{ accentColor: 'var(--seal)', marginTop: '0.2rem' }} />
            <span>
              Declaro que los datos consignados son ciertos y asumo responsabilidad por la
              información presentada.
            </span>
          </label>
        </>
      )}

      <div className="flex items-center gap-4">
        <button className="btn btn-seal" disabled={signing}>
          {signing ? 'Firmando…' : 'Firmar y registrar'}
        </button>
        <Link href="/" className="link">
          Cancelar
        </Link>
      </div>
    </form>
  )
}
