import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss()],
  base: mode === 'production' ? '/admin/' : '/',
  server: {
    host: '127.0.0.1',
    port: 8081,
    strictPort: true,
    hmr: {
      host: '127.0.0.1',
      port: 8081,
      clientPort: 8081
    }
  }
}))
