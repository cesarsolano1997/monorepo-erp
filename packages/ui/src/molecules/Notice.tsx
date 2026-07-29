import type { ReactNode } from 'react'
import type { Tone } from '../tokens/tone'

const CLASS: Record<Tone, string> = {
  seal: 'notice notice-seal',
  ochre: 'notice',
  quiet: 'notice notice-quiet',
}

type Props = {
  tone?: Tone
  role?: 'alert' | 'status'
  children: ReactNode
}

export function Notice({ tone = 'ochre', role, children }: Props) {
  return (
    <div className={CLASS[tone]} role={role}>
      {children}
    </div>
  )
}
