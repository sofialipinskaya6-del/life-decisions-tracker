// Smoke- и a11y-тесты в браузере (Playwright).
// SMOKE_BASE_URL — адрес проверяемой версии, например https://<пользователь>.github.io/<репозиторий>/.
// Без него тесты поднимают локальный preview сборки на http://localhost:4173<BASE_PATH>
// (локально сначала собирают проект; в CI сборка уже сделана предыдущим шагом).
import { defineConfig, devices } from '@playwright/test'

const localURL = `http://localhost:4173${process.env.BASE_PATH || '/'}`
const baseURL = process.env.SMOKE_BASE_URL || localURL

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
        command: `${process.env.CI ? '' : 'npm run build && '}npm run preview -- --port 4173 --strictPort`,
        url: localURL,
        reuseExistingServer: !process.env.CI,
        timeout: 120_000,
      },
})
