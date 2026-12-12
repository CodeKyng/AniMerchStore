import { api } from './server.mjs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react(), {
    name: 'store-api',
    configureServer(server) { server.middlewares.use(api()) },
    configurePreviewServer(server) { server.middlewares.use(api()) },
  }],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})
