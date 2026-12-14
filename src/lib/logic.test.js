// Чистые функции: даты, повтор, средняя оценка, сортировка.
import { describe, expect, it } from 'vitest'
import { addMonths, isValidISODate } from './dates.js'
import { canEdit, isValidRecurrence, nextRecurringDate, pluralForm, recurrenceLabel } from './decisions.js'
import { averageRating, ratingMood } from './rating.js'
import { groupByCategory, sortDecisions } from './sorting.js'

describe('даты', () => {
  it('31 января + 1 месяц = последний день февраля (без перескока в март)', () => {
    expect(addMonths('2026-01-31', 1)).toBe('2026-02-28')
    expect(addMonths('2028-01-31', 1)).toBe('2028-02-29')
  })

  it('isValidISODate принимает только YYYY-MM-DD с годом 1900–2100', () => {
    expect(isValidISODate('2026-11-01')).toBe(true)
    expect(isValidISODate('')).toBe(false)
    expect(isValidISODate('0026-11-01')).toBe(false)
    expect(isValidISODate('01.11.2026')).toBe(false)
  })
})

describe('повтор оценок', () => {
  it('интервал — целое число от 1 до 99 и известная единица', () => {
    expect(isValidRecurrence({ every: 1, unit: 'day' })).toBe(true)
    expect(isValidRecurrence({ every: 99, unit: 'month' })).toBe(true)
    expect(isValidRecurrence({ every: 100, unit: 'week' })).toBe(false)
    expect(isValidRecurrence({ every: 1.5, unit: 'week' })).toBe(false)
    expect(isValidRecurrence({ every: 2, unit: 'year' })).toBe(false)
    expect(isValidRecurrence(null)).toBe(false)
  })

  it('следующая дата пропускает прошедшие интервалы, чтобы не копились просрочки', () => {
    expect(nextRecurringDate('2026-11-01', { every: 1, unit: 'week' }, '2026-11-20')).toBe('2026-11-22')
  })

  it('подписи повтора склоняются правильно', () => {
    expect(recurrenceLabel({ every: 1, unit: 'week' })).toBe('каждую неделю')
    expect(recurrenceLabel({ every: 2, unit: 'week' })).toBe('каждые 2 недели')
    expect(recurrenceLabel({ every: 11, unit: 'day' })).toBe('каждые 11 дней')
    expect(pluralForm(21, ['день', 'дня', 'дней'])).toBe('день')
  })
})

describe('окно правки 24 часа', () => {
  const decision = { createdAt: '2026-11-01T10:00:00.000Z' }
  it('открыто до истечения 24 часов и закрыто после', () => {
    expect(canEdit(decision, Date.parse('2026-11-02T09:59:59.999Z'))).toBe(true)
    expect(canEdit(decision, Date.parse('2026-11-02T10:00:00.000Z'))).toBe(false)
  })
})

describe('средняя оценка', () => {
  it('без оценок — null и «сонная» капля', () => {
    expect(averageRating({ reviews: [] })).toBeNull()
    expect(ratingMood(null)).toBe('sleepy')
  })

  it('среднее по удачности и влиянию всех оценок; у старых оценок может не быть impact', () => {
    const decision = { reviews: [{ score: 8, impact: 6 }, { score: 4 }] }
    expect(averageRating(decision)).toBe(6)
    expect(ratingMood(6)).toBe('neutral')
  })
})

describe('сортировка «Все решения»', () => {
  const d = (id, decidedAt, scores, category = '') => ({
    id,
    decidedAt,
    createdAt: `${decidedAt}T12:00:00.000Z`,
    category,
    reviews: scores.map((s) => ({ score: s, impact: s })),
  })
  const list = [d('low', '2026-01-01', [2], 'Деньги'), d('none', '2026-03-01', []), d('high', '2026-02-01', [9], 'Деньги')]

  it('по дате — новые сверху', () => {
    expect(sortDecisions(list, 'date').map((x) => x.id)).toEqual(['none', 'high', 'low'])
  })

  it('по удачности — решения без оценок всегда в конце', () => {
    expect(sortDecisions(list, 'rating-asc').map((x) => x.id)).toEqual(['low', 'high', 'none'])
    expect(sortDecisions(list, 'rating-desc').map((x) => x.id)).toEqual(['high', 'low', 'none'])
  })

  it('по категориям — пустая категория идёт группой «Без категории»', () => {
    const groups = groupByCategory(list)
    expect(groups.map((g) => g.label)).toEqual(['Без категории', 'Деньги'])
    expect(groups[1].items.map((x) => x.id)).toEqual(['high', 'low'])
  })
})
