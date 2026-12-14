// Доп. проверка качества: автоматический аудит доступности (axe-core, WCAG 2.1 A/AA)
// на ключевых экранах основного сценария. Падает на нарушениях уровня serious и critical.
import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { createDecision, register, testAccount } from './helpers.js'

async function expectNoSeriousViolations(page, screen) {
  const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()
  const serious = violations
    .filter((v) => v.impact === 'serious' || v.impact === 'critical')
    .map((v) => `${v.id} (${v.impact}): ${v.help} — ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)
  expect(serious, `нарушения доступности на экране «${screen}»`).toEqual([])
}

test('доступность: вход, «Сегодня», новое решение, страница решения, календарь', async ({ page }) => {
  await page.goto('./')
  await expect(page.getByRole('button', { name: 'Войти' })).toBeVisible()
  await expectNoSeriousViolations(page, 'Вход')

  await register(page, testAccount('A11y'))
  await expectNoSeriousViolations(page, 'Сегодня (пусто)')

  await page.getByRole('link', { name: '+ Новое решение' }).click()
  await expect(page.getByRole('heading', { name: 'Новое решение' })).toBeVisible()
  await expectNoSeriousViolations(page, 'Новое решение')
  await page.goBack()

  await createDecision(page, 'ТЕСТ доступность')
  await expectNoSeriousViolations(page, 'Страница решения')

  await page.getByRole('link', { name: 'Оценить сейчас' }).click()
  await expect(page.getByRole('button', { name: 'Сохранить оценку' })).toBeVisible()
  await expectNoSeriousViolations(page, 'Оценка')

  await page.getByRole('link', { name: 'Календарь' }).click()
  await expectNoSeriousViolations(page, 'Календарь')
})
