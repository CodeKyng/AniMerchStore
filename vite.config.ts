import { api } from './server.mjs'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), ['VITE_FIREBASE_', 'GOOGLE_APPLICATION_CREDENTIALS', 'VITE_CLOUDINARY_', 'CLOUDINARY_'])
  if (env.GOOGLE_APPLICATION_CREDENTIALS) {
    process.env.GOOGLE_APPLICATION_CREDENTIALS = env.GOOGLE_APPLICATION_CREDENTIALS
  }
  return {
  plugins: [react(), {
    name: 'store-api',
    configureServer(server) { server.middlewares.use(api(env.VITE_FIREBASE_PROJECT_ID, env)) },
    configurePreviewServer(server) { server.middlewares.use(api(env.VITE_FIREBASE_PROJECT_ID, env)) },
  }],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  }
})
