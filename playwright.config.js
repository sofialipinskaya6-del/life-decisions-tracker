// Smoke- и a11y-тесты в браузере (Playwright).
// SMOKE_BASE_URL — адрес проверяемой версии, например https://<пользователь>.github.io/<репозиторий>/.
// Без него тесты собирают проект и проверяют локальный preview на http://localhost:4173/.
import { defineConfig, devices } from '@playwright/test'

const baseURL = process.env.SMOKE_BASE_URL || 'http://localhost:4173/'

export default defineConfig({
  testDir: './e2e',
  timeout: 60_000,
  expect: { timeout: 10_000 },
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : [['list']],
  use: {
    // Адрес обязательно со слэшем в конце: тесты переходят по относительным путям ('./', './new').
    baseURL: baseURL.endsWith('/') ? baseURL : `${baseURL}/`,
    locale: 'ru-RU',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: process.env.SMOKE_BASE_URL
    ? undefined
    : {
        command: 'npm run build && npm run preview -- --port 4173 --strictPort',
        url: 'http://localhost:4173/',
        reuseExistingServer: !process.env.CI,
        timeout: 120_000,
      },
})
