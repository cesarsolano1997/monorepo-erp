import type { ReactNode } from 'react'

type Props = {
  title: string
  route?: string
  meta?: ReactNode
  children: ReactNode
}

export function ModuleSheet({ title, route, meta, children }: Props) {
  return (
    <div className="sheet">
      <div className="masthead">
        <h1>{title}</h1>
        {route && <span className="code">{route}</span>}
        {meta && <span className="masthead-meta">{meta}</span>}
      </div>
      <div className="module-body">{children}</div>
    </div>
  )
}
