import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import MoodBlob from '../components/MoodBlob.jsx'
import RatingLabel from '../components/RatingLabel.jsx'
import { formatDate, formatMonth, toISODate, todayISO } from '../lib/dates.js'
import { averageRating, ratingStyle } from '../lib/rating.js'
import { useDecisions } from '../storage/hooks.js'

const WEEKDAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']

const MARKS = {
  decision: { symbol: '●', label: 'решение принято', className: 'mark-decision' },
  planned: { symbol: '○', label: 'оценка запланирована', className: 'mark-planned' },
  overdue: { symbol: '!', label: 'оценка просрочена', className: 'mark-overdue' },
  done: { symbol: '✓', label: 'оценка сделана', className: 'mark-done' },
}

function collectEvents(decisions, today) {
  const byDate = {}
  const add = (date, event) => {
    ;(byDate[date] ??= []).push(event)
  }
  for (const decision of decisions) {
    add(decision.decidedAt, { type: 'decision', decision })
    for (const item of decision.schedule) {
      const type = item.reviewId ? 'done' : item.dueDate < today ? 'overdue' : 'planned'
      add(item.dueDate, { type, decision, item })
    }
  }
  return byDate
}

function monthCells(year, month) {
  const first = new Date(year, month, 1)
  const offset = (first.getDay() + 6) % 7 // понедельник — первый день
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const cells = Array.from({ length: offset }, () => null)
  for (let day = 1; day <= daysInMonth; day++) cells.push(toISODate(new Date(year, month, day)))
  while (cells.length % 7 !== 0) cells.push(null)
  return cells
}

export default function CalendarPage() {
  const { loading, decisions } = useDecisions()
  const today = todayISO()
  const [month, setMonth] = useState(() => {
    const now = new Date()
    return { year: now.getFullYear(), month: now.getMonth() }
  })
  const [selected, setSelected] = useState(today)

  if (loading) return <p className="muted">Загрузка…</p>

  const events = collectEvents(decisions, today)
  const cells = monthCells(month.year, month.month)
  const shift = (delta) =>
    setMonth(({ year, month: m }) => {
      const d = new Date(year, m + delta, 1)
      return { year: d.getFullYear(), month: d.getMonth() }
    })

  const selectedEvents = events[selected] ?? []

  return (
    <>
      <div className="page-head">
        <h1>Календарь</h1>
      </div>

      <div className="calendar-nav">
        <Button type="button" variant="outline" size="icon" onClick={() => shift(-1)} aria-label="Предыдущий месяц">‹</Button>
        <strong className="calendar-month">{formatMonth(new Date(month.year, month.month, 1))}</strong>
        <Button type="button" variant="outline" size="icon" onClick={() => shift(1)} aria-label="Следующий месяц">›</Button>
      </div>

      <Card className="calendar-card">
      <div className="calendar">
        {WEEKDAYS.map((w) => (
          <div key={w} className="calendar-weekday">{w}</div>
        ))}
        {cells.map((date, i) => {
          if (!date) return <div key={`empty-${i}`} className="calendar-cell calendar-cell-empty" />
          const dayEvents = events[date] ?? []
          const classes = ['calendar-cell']
          if (date === today) classes.push('is-today')
          if (date === selected) classes.push('is-selected')
          return (
            <button key={date} type="button" className={classes.join(' ')} onClick={() => setSelected(date)}>
              <span className="calendar-day">{Number(date.slice(8))}</span>
              <span className="calendar-marks">
                {dayEvents.map((e, j) => (
                  <span key={j} className={MARKS[e.type].className} title={`${MARKS[e.type].label}: ${e.decision.title}`}>
                    {MARKS[e.type].symbol}
                  </span>
                ))}
              </span>
            </button>
          )
        })}
      </div>
      </Card>

      <p className="legend muted">
        {Object.values(MARKS).map((m) => (
          <span key={m.label}>
            <span className={m.className}>{m.symbol}</span> {m.label}
          </span>
        ))}
      </p>

      <section className="section">
        <h2>{formatDate(selected)}</h2>
        {selectedEvents.length === 0 ? (
          <p className="empty-inline muted">
            <MoodBlob mood="sleepy" size={36} />
            В этот день событий нет.
          </p>
        ) : (
          <ul className="list">
            {selectedEvents.map((e, i) => (
              <Card
                key={i}
                asChild
                className={`row flex${averageRating(e.decision) !== null ? ' rating-surface bg-[var(--rating-bg)]' : ''}`}
                style={ratingStyle(e.decision)}
              >
                <li>
                  <div>
                    <span className={MARKS[e.type].className}>{MARKS[e.type].symbol}</span>{' '}
                    {MARKS[e.type].label}:{' '}
                    <Link to={`/decision/${e.decision.id}`} className="title-link">{e.decision.title}</Link>
                    {averageRating(e.decision) !== null && (
                      <>
                        {' · '}
                        <RatingLabel decision={e.decision} />
                      </>
                    )}
                  </div>
                  {(e.type === 'overdue' || (e.type === 'planned' && e.item.dueDate === today)) && (
                    <Button asChild>
                      <Link to={`/decision/${e.decision.id}/review?item=${e.item.id}`}>Оценить</Link>
                    </Button>
                  )}
                </li>
              </Card>
            ))}
          </ul>
        )}
      </section>
    </>
  )
}
