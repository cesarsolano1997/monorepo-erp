import type { ReactNode } from 'react'

type Props = {
  label: string
  children: ReactNode
}

export function Field({ label, children }: Props) {
  return (
    <label className="field">
      <span className="eyebrow">{label}</span>
      <span className="field-control">{children}</span>
    </label>
  )
}
