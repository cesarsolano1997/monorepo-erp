import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import federation from '@originjs/vite-plugin-federation'

// Remote federado. Expone `./App` para que la shell lo monte.
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    federation({
      name: 'solicitudes',
      filename: 'remoteEntry.js',
      exposes: { './App': './src/App.tsx' },
      shared: {
        react: {},
        'react-dom': {},
        wouter: { requiredVersion: '^3', version: '3.10.0' },
      },
    }),
  ],
  server: { port: 5001, strictPort: true },
  preview: { port: 5001, strictPort: true },
  build: { target: 'esnext' },
})
