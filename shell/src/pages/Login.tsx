import { useState, type FormEvent } from 'react'
import { useLocation } from 'wouter'
import { TextField, Notice } from '@erp/ui'
import { useAuth } from '../auth/AuthContext'

// El formulario es .sheet a mano (no ModuleSheet): no es un módulo, es el acceso.
export default function Login() {
  const { login } = useAuth()
  const [, navigate] = useLocation()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(false)

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (login(username, password)) {
      navigate('/')
    } else {
      setError(true)
    }
  }

  return (
    <div className="grid min-h-screen place-items-center px-4">
      <form onSubmit={onSubmit} className="sheet w-full max-w-sm p-8 space-y-6">
        <div className="space-y-3">
          <span className="stamp">Periodo 2026-I</span>
          <h1 style={{ fontSize: 'var(--t-xl)' }}>ERP Académico</h1>
        </div>

        <TextField
          label="Usuario"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
        />
        <TextField
          label="Clave"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        {error && (
          <Notice tone="seal" role="alert">
            Usuario y clave no pueden estar vacíos.
          </Notice>
        )}

        <button className="btn btn-seal" style={{ width: '100%' }}>
          Ingresar
        </button>
      </form>
    </div>
  )
}
