import { addDays, addMonths, todayISO } from './dates.js'

export const CATEGORIES = [
  'Работа и карьера',
  'Учёба',
  'Отношения',
  'Семья',
  'Деньги',
  'Здоровье',
  'Жильё и переезд',
  'Другое',
]

/** Поля капсулы в порядке показа. required — обязательные при создании. */
export const CAPSULE_FIELDS = [
  { key: 'title', label: 'Название решения', required: true, type: 'text' },
  { key: 'decidedAt', label: 'Дата принятия решения', required: true, type: 'date' },
  { key: 'category', label: 'Категория', type: 'category' },
  // Ключ reasons оставлен прежним, чтобы старые записи показывались под новым названием.
  { key: 'reasons', label: 'Желаемый результат решения', type: 'textarea' },
  { key: 'fears', label: 'Страхи и риски', type: 'textarea' },
  { key: 'alternatives', label: 'Какие были альтернативы', type: 'list' },
  { key: 'influencers', label: 'Кто повлиял на решение', type: 'textarea' },
  { key: 'confidence', label: 'Уверенность в решении (1–10)', required: true, type: 'score' },
  { key: 'impact', label: 'Влияние на жизнь (1–10)', required: true, type: 'score' },
]

export const CAPSULE_KEYS = CAPSULE_FIELDS.map((f) => f.key)

/**
 * Альтернативы решения списком. Новые записи хранят массив строк,
 * старые — одну строку: её делим по переносам строк.
 */
export function alternativesList(value) {
  const items = Array.isArray(value) ? value : String(value ?? '').split('\n')
  return items.map((s) => String(s).trim()).filter(Boolean)
}

/** Ответы «да / нет» в оценке. */
export const YES_NO = [
  { value: 'yes', label: 'Да' },
  { value: 'no', label: 'Нет' },
]

export const yesNoLabel = (value) => YES_NO.find((o) => o.value === value)?.label ?? null

export const SCHEDULE_TEMPLATE = [
  { key: '1w', label: 'Через 1 неделю', calc: (d) => addDays(d, 7) },
  { key: '1m', label: 'Через 1 месяц', calc: (d) => addMonths(d, 1) },
  { key: '3m', label: 'Через 3 месяца', calc: (d) => addMonths(d, 3) },
  { key: '6m', label: 'Через 6 месяцев', calc: (d) => addMonths(d, 6) },
  { key: '1y', label: 'Через 1 год', calc: (d) => addMonths(d, 12) },
]

/** Режимы «Когда оценивать» в форме нового решения. */
export const SCHEDULE_MODES = [
  { value: 'dates', label: 'По датам' },
  { value: 'repeat', label: 'Регулярно' },
  { value: 'none', label: 'Не напоминать' },
]

export const REPEAT_UNITS = [
  { value: 'day', forms: ['день', 'дня', 'дней'], every1: 'каждый день' },
  { value: 'week', forms: ['неделю', 'недели', 'недель'], every1: 'каждую неделю' },
  { value: 'month', forms: ['месяц', 'месяца', 'месяцев'], every1: 'каждый месяц' },
]

export const isValidRecurrence = (r) =>
  !!r && Number.isInteger(r.every) && r.every >= 1 && r.every <= 99 &&
  REPEAT_UNITS.some((u) => u.value === r.unit)

/** Дата через один интервал повтора. */
export function addInterval(iso, recurrence) {
  if (recurrence.unit === 'day') return addDays(iso, recurrence.every)
  if (recurrence.unit === 'week') return addDays(iso, recurrence.every * 7)
  return addMonths(iso, recurrence.every)
}

/** Следующая дата после from, строго позже today (чтобы не копились просрочки). */
export function nextRecurringDate(from, recurrence, today = todayISO()) {
  let date = addInterval(from, recurrence)
  while (date <= today) date = addInterval(date, recurrence)
  return date
}

export function pluralForm(n, forms) {
  const abs = n % 100
  const last = n % 10
  if (abs > 10 && abs < 20) return forms[2]
  if (last === 1) return forms[0]
  if (last >= 2 && last <= 4) return forms[1]
  return forms[2]
}

/** Значения полей формы ({ every: строка, unit }) → правило повтора. */
export const toRecurrence = (value) => ({ every: Number(value.every), unit: value.unit })

/** Текущий режим оценок решения: 'repeat' | 'dates' | 'none'. */
export function reviewMode(decision) {
  if (isValidRecurrence(decision.recurrence)) return 'repeat'
  return decision.schedule.some((s) => !s.reviewId) ? 'dates' : 'none'
}

/** «каждые 2 недели», «каждый месяц». */
export function recurrenceLabel(recurrence) {
  const unit = REPEAT_UNITS.find((u) => u.value === recurrence.unit)
  if (!unit) return ''
  if (recurrence.every === 1) return unit.every1
  return `каждые ${recurrence.every} ${pluralForm(recurrence.every, unit.forms)}`
}

export const EDIT_WINDOW_MS = 24 * 60 * 60 * 1000

export const editDeadline = (decision) => Date.parse(decision.createdAt) + EDIT_WINDOW_MS

export const canEdit = (decision, now = Date.now()) => now < editDeadline(decision)

const byDueDate = (a, b) => a.dueDate.localeCompare(b.dueDate)

/** Даты оценок, которые ещё не закрыты, по возрастанию. */
export const pendingItems = (decision) =>
  decision.schedule.filter((item) => !item.reviewId).sort(byDueDate)

/** Незакрытые даты, которые уже наступили (сегодня или раньше). */
export const dueItems = (decision, today = todayISO()) =>
  pendingItems(decision).filter((item) => item.dueDate <= today)

export const nextItem = (decision) => pendingItems(decision)[0] ?? null

export const sortedReviews = (decision) =>
  [...decision.reviews].sort((a, b) => a.createdAt.localeCompare(b.createdAt))

export const lastReview = (decision) => sortedReviews(decision).at(-1) ?? null
