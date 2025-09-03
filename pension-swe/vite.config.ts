import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Support GitHub Pages by allowing a BASE_PATH env (e.g., "/repo-name/")
  base: process.env.BASE_PATH ?? '/',
  server: {
    host: true,
    port: 5173,
  },
  preview: {
    host: true,
    port: 4173,
  },
})
