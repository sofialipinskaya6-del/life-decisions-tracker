// Smoke-тест опубликованной версии: основной сценарий от входа до результата,
// сохранение после обновления страницы и изоляция аккаунтов.
import { expect, test } from '@playwright/test'
import { createDecision, register, testAccount } from './helpers.js'

test('сайт открывается: без входа — экран входа с предупреждением об учебном входе', async ({ page }) => {
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (msg) => {
    if (msg.type() !== 'error') return
    // GitHub Pages отдаёт прямую ссылку (/calendar) через 404.html с кодом 404 — это ожидаемо,
    // приложение при этом загружается. Остальные ошибки (скрипты, стили, CSP) считаем сбоем.
    const isDocument404 = msg.text().includes('status of 404') && msg.location().url === page.url()
    if (!isDocument404) errors.push(`${msg.text()} ${msg.location().url}`)
  })

  await page.goto('./calendar')
  await expect(page.getByRole('heading', { name: 'Трекер решений' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Войти' })).toBeVisible()
  await expect(page.getByText('Не используйте настоящий пароль')).toBeVisible()
  expect(errors, 'ошибки в консоли (в том числе нарушения CSP)').toEqual([])
})

test('основной сценарий: регистрация → решение → оценка → после обновления всё на месте', async ({ page }) => {
  const title = `ТЕСТ smoke ${Date.now()}`
  await page.goto('./')
  await register(page, testAccount('Smoke'))
  await createDecision(page, title)
  const decisionUrl = page.url()

  // Внеплановая оценка решения — результат виден на странице решения.
  await page.getByRole('link', { name: 'Оценить сейчас' }).click()
  // Да / нет — по подписи варианта (сама радиокнопка маленькая), шкалы 1–10 — по кнопке с числом.
  const yesNo = (question, option) =>
    page.getByRole('radiogroup', { name: question }).getByText(option, { exact: true }).click()
  const score = (scale, value) =>
    page.getByRole('radiogroup', { name: scale, exact: true }).getByRole('radio', { name: value, exact: true }).click()
  await yesNo('Сбылся ли желаемый результат решения?', 'Да')
  await yesNo('Сбылись ли страхи и риски?', 'Нет')
  await yesNo('Если бы мог вернуться назад, принял бы такое решение?', 'Да')
  await score('Удачность решения', '9')
  await score('Влияние на жизнь', '7')
  await page.getByRole('button', { name: 'Сохранить оценку' }).click()
  await expect(page).toHaveURL(decisionUrl)
  await expect(page.getByText('Средняя оценка')).toBeVisible()
  await expect(page.locator('.rating-block-value')).toContainText('8,0')

  // Обновление прямой ссылки: и сессия, и запись сохранились (GitHub Pages отдаёт 404.html → приложение).
  await page.reload()
  await expect(page.getByRole('heading', { name: title })).toBeVisible()
  await expect(page.locator('.rating-block-value')).toContainText('8,0')

  await page.getByRole('link', { name: 'Сегодня', exact: true }).click()
  await expect(page.getByRole('link', { name: new RegExp(title) })).toBeVisible()
})

test('второй аккаунт не видит записи первого, даже по прямой ссылке', async ({ page }) => {
  const title = `ТЕСТ личное ${Date.now()}`
  await page.goto('./')
  await register(page, testAccount('Аня'))
  await createDecision(page, title)
  const decisionUrl = page.url()

  await page.getByRole('button', { name: 'Выйти' }).click()
  await expect(page.getByRole('button', { name: 'Войти' })).toBeVisible()
  // Гость по прямой ссылке попадает на вход, а не к записи.
  await page.goto(decisionUrl)
  await expect(page.getByRole('button', { name: 'Войти' })).toBeVisible()
  await expect(page.getByText(title)).toHaveCount(0)

  // После входа приложение возвращает на запрошенную ссылку — для чужого решения это «Не найдено».
  await register(page, testAccount('Боря'), { expectHeading: 'Не найдено' })
  await expect(page.getByText(title)).toHaveCount(0)
  await page.getByRole('link', { name: 'Сегодня', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Сегодня' })).toBeVisible()
  await expect(page.getByText(title)).toHaveCount(0)
})
