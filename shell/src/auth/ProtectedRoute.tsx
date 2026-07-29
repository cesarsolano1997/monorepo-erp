import type { ReactNode } from 'react'
import { Redirect } from 'wouter'
import { useAuth } from './AuthContext'

// Protege todas las rutas salvo /login: sin sesión, redirige a /login.
export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  if (!user) return <Redirect to="/login" />
  return <>{children}</>
}
