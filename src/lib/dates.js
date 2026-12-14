// Даты оценок и решений храним как локальные строки YYYY-MM-DD,
// чтобы не было сдвигов из-за часовых поясов.

const pad = (n) => String(n).padStart(2, '0')

export function toISODate(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export function parseISODate(iso) {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d)
}

/**
 * Полная дата YYYY-MM-DD с правдоподобным годом (1900–2100). Календарь выбора даты (DateField)
 * тоже ограничен этими годами.
 */
export function isValidISODate(iso) {
  if (typeof iso !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false
  const year = Number(iso.slice(0, 4))
  return year >= 1900 && year <= 2100
}

/** «15.11.2026» — для поля выбора даты. */
export function formatDateNumeric(iso) {
  return parseISODate(iso).toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric' })
}

export function todayISO() {
  return toISODate(new Date())
}

/** Дата (YYYY-MM-DD) момента времени в ISO-формате, в локальном поясе. */
export function dateOfTimestamp(timestamp) {
  return toISODate(new Date(timestamp))
}

export function addDays(iso, days) {
  const d = parseISODate(iso)
  d.setDate(d.getDate() + days)
  return toISODate(d)
}

export function addMonths(iso, months) {
  const d = parseISODate(iso)
  const day = d.getDate()
  d.setDate(1)
  d.setMonth(d.getMonth() + months)
  const lastDay = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()
  d.setDate(Math.min(day, lastDay))
  return toISODate(d)
}

/** Сколько дней от a до b (b - a). */
export function daysBetween(a, b) {
  return Math.round((parseISODate(b) - parseISODate(a)) / 86400000)
}

const dateFormat = new Intl.DateTimeFormat('ru-RU', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})
const shortDateFormat = new Intl.DateTimeFormat('ru-RU', {
  day: 'numeric',
  month: 'short',
})
const monthFormat = new Intl.DateTimeFormat('ru-RU', { month: 'long', year: 'numeric' })
const dateTimeFormat = new Intl.DateTimeFormat('ru-RU', {
  day: 'numeric',
  month: 'long',
  hour: '2-digit',
  minute: '2-digit',
})

export const formatDate = (iso) => dateFormat.format(parseISODate(iso))
export const formatShortDate = (iso) => shortDateFormat.format(parseISODate(iso))
export const formatMonth = (date) => {
  const text = monthFormat.format(date)
  return text.charAt(0).toUpperCase() + text.slice(1)
}
export const formatDateTime = (timestamp) => dateTimeFormat.format(new Date(timestamp))

export function pluralDays(n) {
  const abs = Math.abs(n) % 100
  const last = abs % 10
  if (abs > 10 && abs < 20) return 'дней'
  if (last === 1) return 'день'
  if (last >= 2 && last <= 4) return 'дня'
  return 'дней'
}
