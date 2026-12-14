// Капля с лицом (DESIGN.md: mood-blob) — украшение, как капли-эмоции в гайде палитры.
// Цвет и выражение — по средней оценке решения (src/lib/rating.js); без оценок — сиреневая «сонная».
import { ratingColors, ratingMood } from '../lib/rating.js'

const INK = '#121211'

const FACES = {
  happy: (
    <>
      <path d="M21 29 q4 -5 8 0 M35 29 q4 -5 8 0" />
      <path d="M25 37 q7 7 14 0" />
      <ellipse cx="18" cy="36" rx="3.5" ry="2.2" fill="#fff" stroke="none" opacity="0.55" />
      <ellipse cx="46" cy="36" rx="3.5" ry="2.2" fill="#fff" stroke="none" opacity="0.55" />
    </>
  ),
  neutral: (
    <>
      <circle cx="25" cy="28" r="2.4" fill={INK} stroke="none" />
      <circle cx="39" cy="28" r="2.4" fill={INK} stroke="none" />
      <path d="M27 38 h10" />
    </>
  ),
  sad: (
    <>
      <circle cx="25" cy="29" r="2.4" fill={INK} stroke="none" />
      <circle cx="39" cy="29" r="2.4" fill={INK} stroke="none" />
      <path d="M21 23 l6 2 M43 23 l-6 2" />
      <path d="M26 41 q6 -6 12 0" />
    </>
  ),
  sleepy: (
    <>
      <path d="M21 29 q4 3 8 0 M35 29 q4 3 8 0" />
      <path d="M29.5 38 q2.5 2.5 5 0" />
    </>
  ),
}

/**
 * value — средняя оценка или null; mood и color можно задать явно (пустые состояния).
 * size — ширина в px. Для экранных читалок скрыта: смысл передают текст и число рядом.
 */
export default function MoodBlob({ value = null, mood, color, size = 44, className }) {
  const face = mood ?? ratingMood(value)
  const fill = color ?? (value === null ? 'var(--app-deco-lilac)' : ratingColors(value).blob)
  return (
    <svg
      className={`mood-blob${className ? ` ${className}` : ''}`}
      viewBox="0 0 64 60"
      width={size}
      height={(size * 60) / 64}
      aria-hidden="true"
      focusable="false"
    >
      <path d="M33 4 C47 4 59 13 60 27 C61 42 51 56 32 56 C14 56 3 45 4 30 C5 14 18 4 33 4 Z" fill={fill} />
      <g fill="none" stroke={INK} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        {FACES[face]}
      </g>
    </svg>
  )
}
