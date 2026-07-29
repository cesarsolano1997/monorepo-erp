import { Switch, Route, Redirect, Link, useLocation } from 'wouter'
import { remotes } from './remotes'
import { RemoteBoundary } from './components/RemoteBoundary'
import { ProtectedRoute } from './auth/ProtectedRoute'
import { useAuth } from './auth/AuthContext'
import Login from './pages/Login'

// Layout, nav y rutas (públicas vs protegidas). Cada remote cuelga con `nest`
// (wouter): define sus propias rutas relativas sin conocer al host.
export default function App() {
  const { user, logout } = useAuth()
  const [location] = useLocation()

  return (
    <Switch>
      <Route path="/login" component={Login} />
      <Route>
        <ProtectedRoute>
          <div className="md:flex min-h-screen">
            <nav className="rail flex md:w-[var(--rail-w)] md:shrink-0 md:flex-col overflow-x-auto">
              <div className="hidden md:block px-4 py-5">
                <span className="eyebrow">ERP Académico</span>
              </div>
              {remotes.map((r) => (
                <Link
                  key={r.path}
                  href={r.path}
                  className="rail-item"
                  data-active={location.startsWith(r.path) || undefined}
                >
                  {r.label}
                </Link>
              ))}
              <button onClick={logout} className="rail-item md:mt-auto" style={{ marginLeft: 'auto' }}>
                Salir{user ? ` · ${user}` : ''}
              </button>
            </nav>

            <main className="flex-1">
              <Switch>
                {remotes.map((r) => (
                  <Route key={r.path} path={r.path} nest>
                    <RemoteBoundary name={r.label}>
                      <r.Component />
                    </RemoteBoundary>
                  </Route>
                ))}
                <Route path="/">
                  {remotes[0] ? (
                    <Redirect to={remotes[0].path} />
                  ) : (
                    <div className="notice">No hay microfrontends aún (usa scripts/new-mfe.sh).</div>
                  )}
                </Route>
              </Switch>
            </main>
          </div>
        </ProtectedRoute>
      </Route>
    </Switch>
  )
}
