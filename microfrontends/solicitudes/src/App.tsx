import { useState } from 'react'
import { Switch, Route, Link } from 'wouter'
import { ModuleSheet, Notice } from '@erp/ui'
import { SEED, createRequest, type Draft, type Request } from './requests'
import RequestList from './RequestList'
import RequestForm from './RequestForm'
import RequestDetail from './RequestDetail'

// Rutas propias del microfrontend. Son relativas:
// - montado en la shell → cuelgan de /solicitudes (por el `nest` del host)
// - en aislamiento (npm run dev) → cuelgan de /

export default function App() {
  // ponytail: estado en memoria — se pierde al recargar. Cuando exista el
  // backend, esto pasa a ser la caché de su respuesta.
  const [requests, setRequests] = useState<Request[]>(SEED)

  function create(draft: Draft): Request {
    const request = createRequest(draft, requests)
    setRequests((all) => [request, ...all])
    return request
  }

  function replace(next: Request) {
    setRequests((all) => all.map((r) => (r.folio === next.folio ? next : r)))
  }

  return (
    <ModuleSheet title="Solicitudes" route="/solicitudes" meta="Secretaría Académica">
      <Switch>
        <Route path="/">
          <RequestList requests={requests} />
        </Route>
        <Route path="/nueva">
          <RequestForm onCreate={create} />
        </Route>
        <Route path="/:folio">
          {(params) => {
            const request = requests.find((r) => r.folio === params.folio)
            return request ? (
              <RequestDetail request={request} onStep={replace} />
            ) : (
              <Notice>
                No existe la solicitud <span className="code">{params.folio}</span>.{' '}
                <Link href="/" className="link">
                  Ir al listado
                </Link>
                .
              </Notice>
            )
          }}
        </Route>
      </Switch>
    </ModuleSheet>
  )
}
