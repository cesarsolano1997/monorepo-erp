import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import federation from '@originjs/vite-plugin-federation'

// Host. Monta los remotes declarados abajo — sus URLs vienen de env (ver .env.example).
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  return {
    plugins: [
      react(),
      tailwindcss(),
      federation({
        name: 'shell',
        remotes: {
          solicitudes: env.VITE_REMOTE_SOLICITUDES || 'http://localhost:5001/assets/remoteEntry.js',
          alertas: env.VITE_REMOTE_ALERTAS || 'http://localhost:5002/assets/remoteEntry.js',
          agenda: env.VITE_REMOTE_AGENDA || 'http://localhost:5003/assets/remoteEntry.js',
          // mfe:remotes
        },
        shared: {
          react: {},
          'react-dom': {},
          wouter: { requiredVersion: '^3', version: '3.10.0' },
        },
      }),
    ],
    server: { port: 5173, strictPort: true },
    preview: { port: 4173, strictPort: true },
    build: { target: 'esnext' },
  }
})
