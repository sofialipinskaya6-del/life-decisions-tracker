// Форма решения: двойной клик по «Сохранить» запускает одно сохранение.
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import DecisionForm from './DecisionForm.jsx'

describe('DecisionForm', () => {
  it('двойной клик по «Сохранить» — один вызов сохранения, кнопка блокируется', async () => {
    const user = userEvent.setup()
    let finish
    const onSubmit = vi.fn(() => new Promise((resolve) => (finish = resolve)))
    render(<DecisionForm withSchedule submitLabel="Сохранить решение" onSubmit={onSubmit} />)

    await user.type(screen.getByLabelText(/Название решения/), 'ТЕСТ Двойной клик')
    await user.click(within(screen.getByRole('radiogroup', { name: 'Уверенность в решении (1–10)' })).getByRole('radio', { name: '5' }))
    await user.click(within(screen.getByRole('radiogroup', { name: 'Влияние на жизнь (1–10)' })).getByRole('radio', { name: '5' }))

    await user.dblClick(screen.getByRole('button', { name: 'Сохранить решение' }))
    expect(onSubmit).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('button', { name: 'Сохраняю…' })).toBeDisabled()

    // Поля обрезаются, по умолчанию 5 дат оценок по шаблону.
    const [values, dates, recurrence] = onSubmit.mock.calls[0]
    expect(values).toMatchObject({ title: 'ТЕСТ Двойной клик', confidence: 5, impact: 5 })
    expect(dates).toHaveLength(5)
    expect(recurrence).toBeNull()
    finish()
  })
})
