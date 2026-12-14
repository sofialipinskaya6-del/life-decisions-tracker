// Экран входа: проверки формы и ошибки входа.
import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderApp } from '../test/renderApp.jsx'

describe('LoginPage', () => {
  it('регистрация с коротким паролем и разными паролями показывает ошибки у полей', async () => {
    const { user } = renderApp('/login')
    await user.click(screen.getByRole('radio', { name: 'Регистрация' }))
    await user.type(screen.getByLabelText('Имя'), 'ТЕСТ')
    await user.type(screen.getByLabelText('Email'), 'не-email')
    await user.type(screen.getByLabelText('Пароль'), '123')
    await user.type(screen.getByLabelText('Повторите пароль'), '1234')
    await user.click(screen.getByRole('button', { name: 'Зарегистрироваться' }))

    expect(screen.getByText('Неверный формат email')).toBeInTheDocument()
    expect(screen.getByText('Пароль должен быть не короче 6 символов')).toBeInTheDocument()
    expect(screen.getByText('Пароли не совпадают')).toBeInTheDocument()
    expect(localStorage.getItem('ldt:v1:users')).toBeNull()
  })

  it('вход в несуществующий аккаунт — общая ошибка, пользователь остаётся на экране входа', async () => {
    const { user } = renderApp('/login')
    await user.type(screen.getByLabelText('Email'), 'nobody@example.test')
    await user.type(screen.getByLabelText('Пароль'), 'secret-123')
    await user.click(screen.getByRole('button', { name: 'Войти' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Неверный email или пароль')
    expect(screen.getByRole('button', { name: 'Войти' })).toBeEnabled()
    expect(localStorage.getItem('ldt:v1:session')).toBeNull()
  })
})
