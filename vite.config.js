import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    // «@/…» → src/… — так импортируют друг друга компоненты shadcn/ui.
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  // Юнит- и компонентные тесты (Vitest). Smoke-тесты Playwright лежат в e2e/ и сюда не входят.
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.js'],
    include: ['src/**/*.test.{js,jsx}'],
    css: false,
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{js,jsx}'],
      exclude: ['src/components/ui/**', 'src/test/**', 'src/**/*.test.{js,jsx}', 'src/main.jsx'],
      reporter: ['text', 'html'],
    },
  },
})
