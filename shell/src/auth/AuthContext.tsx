import { createContext, useContext, useState, type ReactNode } from 'react'

type AuthContextValue = {
  user: string | null
  login: (username: string, password: string) => boolean
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)
const STORAGE_KEY = 'erp.auth.user'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<string | null>(() => sessionStorage.getItem(STORAGE_KEY))

  // Base — reemplazar por la llamada real al backend. Hoy: cualquier usuario/clave no vacíos.
  function login(username: string, password: string) {
    if (!username.trim() || !password.trim()) return false
    sessionStorage.setItem(STORAGE_KEY, username)
    setUser(username)
    return true
  }

  function logout() {
    sessionStorage.removeItem(STORAGE_KEY)
    setUser(null)
  }

  return <AuthContext.Provider value={{ user, login, logout }}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>')
  return ctx
}
