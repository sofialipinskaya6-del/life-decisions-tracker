import { dateOfTimestamp, formatShortDate } from '../lib/dates.js'
import { sortedReviews } from '../lib/decisions.js'

const W = 640
const H = 220
const PAD = { top: 24, right: 40, bottom: 36, left: 56 }

/** Линейный график: стартовая точка — уверенность в момент решения, дальше оценки. */
export default function ScoreChart({ decision }) {
  const points = [
    { date: decision.decidedAt, score: decision.confidence, start: true },
    ...sortedReviews(decision).map((r) => ({ date: dateOfTimestamp(r.createdAt), score: r.score })),
  ].sort((a, b) => a.date.localeCompare(b.date))

  const plotW = W - PAD.left - PAD.right
  const plotH = H - PAD.top - PAD.bottom

  // Точки идут по порядку дат с равным шагом: так оценки, сделанные в один день,
  // не накладываются друг на друга. Дата подписана под каждой точкой.
  const x = (i) => (points.length === 1 ? PAD.left + plotW / 2 : PAD.left + (i / (points.length - 1)) * plotW)
  const y = (score) => PAD.top + ((10 - score) / 9) * plotH

  const coords = points.map((p, i) => ({ ...p, cx: x(i), cy: y(p.score) }))
  const labelEvery = Math.ceil(coords.length / 8)

  return (
    <figure className="chart">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="График оценок решения">
        {[1, 5, 10].map((v) => (
          <g key={v}>
            <line x1={PAD.left} x2={W - PAD.right} y1={y(v)} y2={y(v)} className="chart-grid" />
            <text x={PAD.left - 8} y={y(v) + 4} textAnchor="end" className="chart-label">{v}</text>
          </g>
        ))}
        {coords.length > 1 && (
          <polyline points={coords.map((c) => `${c.cx},${c.cy}`).join(' ')} className="chart-line" />
        )}
        {coords.map((c, i) => (
          <g key={i}>
            <circle cx={c.cx} cy={c.cy} r={6} className={c.start ? 'chart-point chart-point-start' : 'chart-point'}>
              <title>{`${c.start ? 'Уверенность при решении' : 'Оценка'}: ${c.score}/10, ${formatShortDate(c.date)}`}</title>
            </circle>
            <text x={c.cx} y={c.cy - 10} textAnchor="middle" className="chart-value">{c.score}</text>
          </g>
        ))}
        {coords.map((c, i) =>
          i % labelEvery === 0 || i === coords.length - 1 ? (
            <text key={`d${i}`} x={c.cx} y={H - 10} textAnchor="middle" className="chart-label">
              {formatShortDate(c.date)}
            </text>
          ) : null,
        )}
      </svg>
      <figcaption className="muted">
        <span className="legend-start">○</span> уверенность в момент решения · <span className="legend-review">●</span> оценки
      </figcaption>
    </figure>
  )
}
