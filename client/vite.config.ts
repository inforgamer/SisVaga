import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { '@': path.resolve(import.meta.dirname, './src') } },
  // host: true so phones on the same Wi-Fi can open the driver app
  server: { host: true, proxy: { '/api': 'http://localhost:3001' } },
})
