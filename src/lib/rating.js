// Средняя оценка решения и её цвет (плавный градиент: розовый — низкая, жёлтый — средняя, зелёный — высокая).

/**
 * Среднее арифметическое всех оценок решения: удачность (score) и влияние на жизнь (impact)
 * из всех оценок — плановых и внеплановых. У старых оценок может не быть impact — берётся то, что есть.
 * Без оценок — null.
 */
export function averageRating(decision) {
  const values = []
  for (const review of decision.reviews ?? []) {
    if (typeof review.score === 'number') values.push(review.score)
    if (typeof review.impact === 'number') values.push(review.impact)
  }
  if (values.length === 0) return null
  return values.reduce((sum, v) => sum + v, 0) / values.length
}

/** «7,5» — одна цифра после запятой. */
export function formatAverage(value) {
  return value.toLocaleString('ru-RU', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
}

// Опорные точки палитры (DESIGN.md: rating-*): 1 — розовый, 5,5 — жёлтый, 10 — зелёный.
// bg — фон карточки или метки, fg — тёмный текст того же тона (контраст с bg не ниже 5:1),
// blob — заливка капли с лицом (декор, не текст).
const STOPS = [
  { bg: [0xff, 0xd3, 0xda], fg: [0x9e, 0x1f, 0x42], blob: [0xff, 0x86, 0x98] },
  { bg: [0xff, 0xf6, 0xa4], fg: [0x6b, 0x5a, 0x00], blob: [0xff, 0xe0, 0x66] },
  { bg: [0xd2, 0xeb, 0xbf], fg: [0x2f, 0x6b, 0x1f], blob: [0x9f, 0xd4, 0x7f] },
]

const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t))
const rgb = (c) => `rgb(${c[0]} ${c[1]} ${c[2]})`

/**
 * Цвета для средней оценки 1–10: плавно от розового через жёлтый к зелёному (палитра Style Guides).
 */
export function ratingColors(value) {
  const t = Math.min(Math.max((value - 1) / 9, 0), 1)
  const [a, b, local] = t <= 0.5 ? [STOPS[0], STOPS[1], t * 2] : [STOPS[1], STOPS[2], (t - 0.5) * 2]
  return { bg: rgb(mix(a.bg, b.bg, local)), fg: rgb(mix(a.fg, b.fg, local)), blob: rgb(mix(a.blob, b.blob, local)) }
}

/** Настроение капли по средней оценке: ниже 4 — грустная, от 4 до 7 — ровная, от 7 — улыбается; без оценок — сонная. */
export function ratingMood(value) {
  if (value === null || value === undefined) return 'sleepy'
  if (value < 4) return 'sad'
  if (value < 7) return 'neutral'
  return 'happy'
}

/** CSS-переменные --rating-bg / --rating-fg / --rating-blob для style; без оценок — пустой объект (нейтральный вид). */
export function ratingStyle(decision) {
  const avg = averageRating(decision)
  if (avg === null) return {}
  const { bg, fg, blob } = ratingColors(avg)
  return { '--rating-bg': bg, '--rating-fg': fg, '--rating-blob': blob }
}
