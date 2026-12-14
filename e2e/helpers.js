// Общие шаги сценария. Каждый тест работает в чистом браузере (пустой localStorage),
// поэтому аккаунты создаются на лету: вход учебный, данные остаются только в этом браузере.
import { expect } from '@playwright/test'

let seq = 0

/** Вымышленный тестовый аккаунт; пароль случайный и нигде не сохраняется. */
export function testAccount(label) {
  const id = `${Date.now().toString(36)}-${++seq}`
  return {
    name: `ТЕСТ ${label}`,
    email: `smoke-${id}@example.test`,
    password: `pw-${crypto.randomUUID()}`,
  }
}

/** Регистрация на экране входа; после неё ждём заголовок открывшейся страницы (по умолчанию «Сегодня»). */
export async function register(page, account, { expectHeading = 'Сегодня' } = {}) {
  await page.getByRole('radio', { name: 'Регистрация' }).click()
  await page.getByLabel('Имя').fill(account.name)
  await page.getByLabel('Email').fill(account.email)
  await page.getByLabel('Пароль', { exact: true }).fill(account.password)
  await page.getByLabel('Повторите пароль').fill(account.password)
  await page.getByRole('button', { name: 'Зарегистрироваться' }).click()
  await expect(page.getByRole('heading', { name: expectHeading })).toBeVisible()
}

export async function createDecision(page, title) {
  await page.getByRole('link', { name: '+ Новое решение' }).click()
  await expect(page.getByRole('heading', { name: 'Новое решение' })).toBeVisible()
  await page.getByLabel(/Название решения/).fill(title)
  await page.getByRole('radiogroup', { name: 'Уверенность в решении (1–10)' }).getByRole('radio', { name: '7', exact: true }).click()
  await page.getByRole('radiogroup', { name: 'Влияние на жизнь (1–10)' }).getByRole('radio', { name: '8', exact: true }).click()
  await page.getByRole('button', { name: 'Сохранить решение' }).click()
  await expect(page.getByRole('heading', { name: title })).toBeVisible()
}
