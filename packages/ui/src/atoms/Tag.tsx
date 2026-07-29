import type { ReactNode } from 'react'
import type { Tone } from '../tokens/tone'

const CLASS: Record<Tone, string> = {
  seal: 'tag tag-seal',
  ochre: 'tag tag-ochre',
  quiet: 'tag',
}

type Props = {
  tone?: Tone
  children: ReactNode
}

export function Tag({ tone = 'quiet', children }: Props) {
  return <span className={CLASS[tone]}>{children}</span>
}
