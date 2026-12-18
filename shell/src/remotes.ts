import { lazy, type ComponentType } from 'react'

export type RemoteRoute = {
  path: string
  label: string
  Component: ComponentType
}

// REGISTRO de microfrontends — no editar a mano, usa scripts/new-mfe.sh.
export const remotes: RemoteRoute[] = [
  {
    path: '/solicitudes',
    label: 'Solicitudes',
    Component: lazy(() => import('solicitudes/App')),
  },
  {
    path: '/alertas',
    label: 'Alertas',
    Component: lazy(() => import('alertas/App')),
  },
  {
    path: '/agenda',
    label: 'Agenda',
    Component: lazy(() => import('agenda/App')),
  },
  // mfe:registry
]
