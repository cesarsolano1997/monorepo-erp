import { Component, Suspense, type ReactNode } from 'react'

type Props = { name: string; children: ReactNode }
type State = { failed: boolean }

// Aísla el fallo de carga/render de un remote: un módulo caído nunca tumba la shell.
class Boundary extends Component<Props, State> {
  state: State = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidUpdate(prev: Props) {
    if (prev.name !== this.props.name && this.state.failed) {
      this.setState({ failed: false })
    }
  }

  render() {
    if (this.state.failed) {
      return (
        <div className="notice">
          No se pudo cargar <strong>{this.props.name}</strong>. Verifica que el remote esté
          levantado (<span className="code">build</span> + <span className="code">preview</span>).
        </div>
      )
    }
    return this.props.children
  }
}

export function RemoteBoundary({ name, children }: Props) {
  return (
    <Boundary name={name}>
      <Suspense fallback={<div className="skeleton" style={{ maxWidth: '20rem' }} />}>
        {children}
      </Suspense>
    </Boundary>
  )
}
