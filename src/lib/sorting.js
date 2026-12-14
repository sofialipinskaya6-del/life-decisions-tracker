// Сортировка списка «Все решения» на вкладке «Сегодня».
import { averageRating } from './rating.js'

export const SORT_MODES = [
  { value: 'date', label: 'По дате принятия решения' },
  { value: 'rating-asc', label: 'По возрастанию удачности' },
  { value: 'rating-desc', label: 'По убыванию удачности' },
  { value: 'category', label: 'По категориям' },
]

/** Новые сверху: по дате принятия решения, при равенстве — по времени записи. */
export const byDecidedDesc = (a, b) =>
  b.decidedAt.localeCompare(a.decidedAt) || b.createdAt.localeCompare(a.createdAt)

/**
 * Плоский список для режимов 'date', 'rating-asc', 'rating-desc'.
 * «Удачность» здесь — средняя оценка решения (averageRating: удачность и влияние по всем оценкам),
 * та же, что показывается и задаёт цвет карточки. Решения без оценок — в конце, между собой по дате.
 */
export function sortDecisions(decisions, mode) {
  const list = [...decisions]
  if (mode === 'rating-asc' || mode === 'rating-desc') {
    const sign = mode === 'rating-asc' ? 1 : -1
    return list.sort((a, b) => {
      const ra = averageRating(a)
      const rb = averageRating(b)
      if (ra === null && rb === null) return byDecidedDesc(a, b)
      if (ra === null) return 1
      if (rb === null) return -1
      return sign * (ra - rb) || byDecidedDesc(a, b)
    })
  }
  return list.sort(byDecidedDesc)
}

/**
 * Группы для режима 'category': пустые категории не показываются, «Без категории» — отдельная группа.
 * Группы идут по последнему добавленному решению категории (createdAt, новые сверху),
 * внутри группы — по дате принятия решения, новые сверху.
 */
export function groupByCategory(decisions) {
  const groups = new Map()
  for (const decision of decisions) {
    const key = decision.category || ''
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key).push(decision)
  }
  const lastAdded = (items) => items.reduce((max, d) => (d.createdAt > max ? d.createdAt : max), '')
  return [...groups.entries()]
    .map(([key, items]) => ({
      key: key || '__none__',
      label: key || 'Без категории',
      items: items.sort(byDecidedDesc),
      lastAdded: lastAdded(items),
    }))
    .sort((a, b) => b.lastAdded.localeCompare(a.lastAdded))
}
