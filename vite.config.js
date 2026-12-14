import { copyFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Политика безопасности содержимого (ИДЗ2, аудит): скрипты, стили, шрифты и картинки — только с этого сайта,
// без внешних запросов, без <object> и чужих <base>/<form action>. Встроенные style-атрибуты нужны Radix
// (позиционирование всплывающих окон), поэтому 'unsafe-inline' — только для стилей.
// Только для сборки: dev-сервер Vite вставляет свои встроенные скрипты.
const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ')

const securityHeaders = {
  name: 'security-meta',
  apply: 'build',
  transformIndexHtml: () => [
    { tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: CSP }, injectTo: 'head-prepend' },
    { tag: 'meta', attrs: { name: 'referrer', content: 'no-referrer' }, injectTo: 'head-prepend' },
  ],
}

// GitHub Pages отдаёт 404.html на любой неизвестный адрес. Копия index.html под этим именем
// позволяет открыть прямую ссылку (/decision/…, /calendar) и обновить страницу без ошибки 404.
const spaFallback = {
  name: 'spa-404-fallback',
  apply: 'build',
  writeBundle(options) {
    copyFileSync(resolve(options.dir, 'index.html'), resolve(options.dir, '404.html'))
  },
}

// https://vite.dev/config/
export default defineConfig({
  // Адрес сайта в подпапке (GitHub Pages: /<репозиторий>/) задаёт CI через BASE_PATH; локально — корень.
  base: process.env.BASE_PATH || '/',
  plugins: [react(), tailwindcss(), securityHeaders, spaFallback],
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
