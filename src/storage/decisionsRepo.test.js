// Слой данных решений: основной сценарий (создать → оценить) и пограничные случаи.
import { afterEach, describe, expect, it, vi } from 'vitest'
import { addDays, todayISO } from '../lib/dates.js'
import { copyDecisionsToUser, createDecisionsRepo } from './decisionsRepo.js'

const capsule = {
  title: 'ТЕСТ Переезд в другой город',
  decidedAt: '2026-11-01',
  category: 'Жильё и переезд',
  reasons: 'Больше возможностей',
  fears: 'Одиночество',
  alternatives: ['Остаться', 'Удалёнка'],
  influencers: 'Семья',
  confidence: 7,
  impact: 9,
}

afterEach(() => {
  vi.useRealTimers()
})

describe('decisionsRepo: создание решения', () => {
  it('сохраняет все поля капсулы и график, запись видна после повторного чтения из localStorage', async () => {
    const repo = createDecisionsRepo('user-a')
    const created = await repo.create({ ...capsule, schedule: [{ dueDate: '2026-11-08' }, { dueDate: '2026-12-01' }] })

    // «Перезагрузка»: новый экземпляр репозитория читает то же хранилище.
    const [saved] = await createDecisionsRepo('user-a').list()
    expect(saved).toEqual(created)
    expect(saved).toMatchObject({ ...capsule, userId: 'user-a', recurrence: null, reviews: [] })
    expect(saved.schedule.map((s) => s.dueDate)).toEqual(['2026-11-08', '2026-12-01'])
    expect(saved.schedule.every((s) => typeof s.id === 'string' && !s.reviewId)).toBe(true)
  })

  it('не сохраняет посторонние поля (только капсула, график и повтор)', async () => {
    const repo = createDecisionsRepo('user-a')
    const created = await repo.create({ ...capsule, schedule: [], isAdmin: true, userId: 'чужой' })
    expect(created).not.toHaveProperty('isAdmin')
    expect(created.userId).toBe('user-a')
  })

  it('отбрасывает неверное правило повтора', async () => {
    const repo = createDecisionsRepo('user-a')
    const created = await repo.create({ ...capsule, schedule: [], recurrence: { every: 0, unit: 'week' } })
    expect(created.recurrence).toBeNull()
  })
})

describe('decisionsRepo: оценка решения', () => {
  it('плановая оценка закрывает дату и попадает в историю', async () => {
    const repo = createDecisionsRepo('user-a')
    const decision = await repo.create({ ...capsule, schedule: [{ dueDate: '2026-11-08' }] })
    const item = decision.schedule[0]

    const updated = await repo.addReview(decision.id, {
      scheduleItemId: item.id,
      result: 'Пока нравится',
      desiredResultMet: 'yes',
      fearsMet: 'no',
      wouldDecideAgain: 'yes',
      preferredAlternative: 'Остаться',
      score: 8,
      impact: 6,
    })

    expect(updated.reviews).toHaveLength(1)
    const [review] = updated.reviews
    expect(review).toMatchObject({ scheduleItemId: item.id, score: 8, impact: 6, result: 'Пока нравится' })
    // «Выбрал бы снова» = да → альтернатива не сохраняется.
    expect(review.preferredAlternative).toBeNull()
    expect(updated.schedule[0].reviewId).toBe(review.id)
  })

  it('в регулярном режиме после плановой оценки появляется следующая дата позже сегодняшней', async () => {
    const repo = createDecisionsRepo('user-a')
    const first = addDays(todayISO(), -1)
    const decision = await repo.create({ ...capsule, schedule: [{ dueDate: first }], recurrence: { every: 1, unit: 'week' } })

    const updated = await repo.addReview(decision.id, {
      scheduleItemId: decision.schedule[0].id,
      desiredResultMet: 'yes',
      fearsMet: 'no',
      wouldDecideAgain: 'yes',
      score: 7,
      impact: 7,
    })

    const pending = updated.schedule.filter((s) => !s.reviewId)
    expect(pending).toHaveLength(1)
    expect(pending[0].dueDate).toBe(addDays(first, 7))
    expect(pending[0].dueDate > todayISO()).toBe(true)
  })

  it('оценка несуществующего решения — ошибка «Решение не найдено»', async () => {
    const repo = createDecisionsRepo('user-a')
    await expect(repo.addReview('нет-такого', { score: 5, impact: 5 })).rejects.toThrow('Решение не найдено')
  })
})

describe('decisionsRepo: правка капсулы', () => {
  it('в течение 24 часов капсулу можно поправить', async () => {
    const repo = createDecisionsRepo('user-a')
    const decision = await repo.create({ ...capsule, schedule: [] })
    const updated = await repo.update(decision.id, { title: 'ТЕСТ Новое название' })
    expect(updated.title).toBe('ТЕСТ Новое название')
  })

  it('через 24 часа капсула запечатана: правка отклоняется, данные не меняются', async () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-11-01T10:00:00'))
    const repo = createDecisionsRepo('user-a')
    const decision = await repo.create({ ...capsule, schedule: [] })

    vi.setSystemTime(new Date('2026-11-02T10:00:01'))
    await expect(repo.update(decision.id, { title: 'Переписанная история' })).rejects.toThrow('запечатана')
    expect((await repo.get(decision.id)).title).toBe(capsule.title)
  })
})

describe('decisionsRepo: изоляция пользователей и повреждённые данные', () => {
  it('второй пользователь не видит решения первого', async () => {
    const a = createDecisionsRepo('user-a')
    const decision = await a.create({ ...capsule, schedule: [] })
    const b = createDecisionsRepo('user-b')
    expect(await b.list()).toEqual([])
    expect(await b.get(decision.id)).toBeNull()
  })

  it('испорченный JSON в хранилище не роняет приложение — список пуст', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    localStorage.setItem('ldt:v1:user-a:decisions', '{не json')
    expect(await createDecisionsRepo('user-a').list()).toEqual([])
  })

  it('перенос записей «local» первому аккаунту меняет владельца и не трогает исходный ключ', async () => {
    await createDecisionsRepo('local').create({ ...capsule, schedule: [] })
    const before = localStorage.getItem('ldt:v1:local:decisions')
    expect(copyDecisionsToUser('local', 'user-a')).toBe(1)
    const [copied] = await createDecisionsRepo('user-a').list()
    expect(copied.userId).toBe('user-a')
    expect(localStorage.getItem('ldt:v1:local:decisions')).toBe(before)
  })
})
