// Основной сценарий целиком в jsdom: вход → новое решение → страница решения,
// плюс доступ без входа и изоляция аккаунтов.
import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderApp } from './test/renderApp.jsx'

async function registerAs(user, { name, email, password = 'secret-123' }) {
  await user.click(screen.getByRole('radio', { name: 'Регистрация' }))
  await user.type(screen.getByLabelText('Имя'), name)
  await user.type(screen.getByLabelText('Email'), email)
  await user.type(screen.getByLabelText('Пароль'), password)
  await user.type(screen.getByLabelText('Повторите пароль'), password)
  await user.click(screen.getByRole('button', { name: 'Зарегистрироваться' }))
}

async function createDecision(user, title) {
  await user.click(await screen.findByRole('link', { name: '+ Новое решение' }))
  await user.type(screen.getByLabelText(/Название решения/), title)
  const confidence = screen.getByRole('radiogroup', { name: 'Уверенность в решении (1–10)' })
  await user.click(within(confidence).getByRole('radio', { name: '7' }))
  const impact = screen.getByRole('radiogroup', { name: 'Влияние на жизнь (1–10)' })
  await user.click(within(impact).getByRole('radio', { name: '9' }))
  await user.click(screen.getByRole('button', { name: 'Сохранить решение' }))
}

describe('Приложение', () => {
  it('без входа любой адрес открывает экран входа', async () => {
    renderApp('/calendar')
    expect(await screen.findByRole('heading', { name: 'Трекер решений' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Войти' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Календарь' })).not.toBeInTheDocument()
  })

  it('регистрация → новое решение → открывается страница решения, решение есть в списке', async () => {
    const { user } = renderApp('/')
    await registerAs(user, { name: 'ТЕСТ Аня', email: 'anya@example.test' })
    expect(await screen.findByRole('heading', { name: 'Сегодня' })).toBeInTheDocument()

    await createDecision(user, 'ТЕСТ Сменить работу')
    expect(await screen.findByRole('heading', { name: 'ТЕСТ Сменить работу' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Оценить сейчас' })).toBeInTheDocument()

    await user.click(screen.getByRole('link', { name: 'Сегодня' }))
    expect(await screen.findByText('ТЕСТ Сменить работу')).toBeInTheDocument()
  })

  it('пустая форма решения не сохраняется и показывает ошибки обязательных полей', async () => {
    const { user } = renderApp('/')
    await registerAs(user, { name: 'ТЕСТ Аня', email: 'anya@example.test' })
    await user.click(await screen.findByRole('link', { name: '+ Новое решение' }))
    await user.click(screen.getByRole('button', { name: 'Сохранить решение' }))

    expect(screen.getByText('Обязательное поле')).toBeInTheDocument()
    expect(screen.getAllByText('Выберите значение от 1 до 10')).toHaveLength(2)
    expect(screen.getByText('Проверьте отмеченные поля.')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Новое решение' })).toBeInTheDocument()
    expect(JSON.parse(localStorage.getItem(`ldt:v1:${JSON.parse(localStorage.getItem('ldt:v1:session')).userId}:decisions`) ?? 'null')).toBeNull()
  })

  it('второй аккаунт не видит решение первого, даже по прямой ссылке', async () => {
    const first = renderApp('/')
    await registerAs(first.user, { name: 'ТЕСТ Аня', email: 'anya@example.test' })
    await createDecision(first.user, 'ТЕСТ Личное решение Ани')
    await screen.findByRole('heading', { name: 'ТЕСТ Личное решение Ани' })
    const decisionId = JSON.parse(
      localStorage.getItem(`ldt:v1:${JSON.parse(localStorage.getItem('ldt:v1:session')).userId}:decisions`),
    ).decisions[0].id
    await first.user.click(screen.getByRole('button', { name: 'Выйти' }))
    first.unmount()

    const second = renderApp('/')
    await registerAs(second.user, { name: 'ТЕСТ Боря', email: 'borya@example.test' })
    expect(await screen.findByRole('heading', { name: 'Сегодня' })).toBeInTheDocument()
    expect(screen.queryByText('ТЕСТ Личное решение Ани')).not.toBeInTheDocument()
    second.unmount()

    renderApp(`/decision/${decisionId}`)
    expect(await screen.findByRole('heading', { name: /не найдено/i })).toBeInTheDocument()
    expect(screen.queryByText('ТЕСТ Личное решение Ани')).not.toBeInTheDocument()
  })
})
