import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import DueLabel from '../components/DueLabel.jsx'
import MoodBlob from '../components/MoodBlob.jsx'
import RatingLabel from '../components/RatingLabel.jsx'
import { averageRating, ratingStyle } from '../lib/rating.js'
import { formatDate } from '../lib/dates.js'
import { dueItems, lastReview, nextItem } from '../lib/decisions.js'
import { SORT_MODES, groupByCategory, sortDecisions } from '../lib/sorting.js'
import { useDecisions } from '../storage/hooks.js'

/** Карточки решений: тонированы по средней оценке, ведут на страницу решения. */
function DecisionList({ decisions }) {
  return (
    <ul className="list">
      {decisions.map((decision) => {
        const last = lastReview(decision)
        const next = nextItem(decision)
        const avg = averageRating(decision)
        const rated = avg !== null
        return (
          <li key={decision.id}>
            <Card
              asChild
              className={`row card-link flex transition-shadow hover:shadow-card-hover${rated ? ' rating-surface bg-[var(--rating-bg)]' : ''}`}
              style={ratingStyle(decision)}
            >
              <Link to={`/decision/${decision.id}`}>
                <div className="decision-main">
                  <MoodBlob value={avg} size={44} />
                  <div>
                    <div className="title">{decision.title}</div>
                    <div className="meta">
                      {decision.category || 'Без категории'} · решено {formatDate(decision.decidedAt)}
                    </div>
                  </div>
                </div>
                <div className="row-stats">
                  {rated && (
                    <div>
                      <RatingLabel decision={decision} />
                    </div>
                  )}
                  <div>
                    Последняя оценка:{' '}
                    <strong>{last ? `${last.score}/10` : 'нет'}</strong>
                  </div>
                  <div className="meta">
                    Следующая: {next ? formatDate(next.dueDate) : 'не запланирована'}
                  </div>
                </div>
              </Link>
            </Card>
          </li>
        )
      })}
    </ul>
  )
}

export default function TodayPage() {
  const { loading, decisions } = useDecisions()
  const [sort, setSort] = useState('date')
  if (loading) return <p className="muted">Загрузка…</p>

  const due = decisions
    .map((decision) => ({ decision, items: dueItems(decision) }))
    .filter((entry) => entry.items.length > 0)
    .sort((a, b) => a.items[0].dueDate.localeCompare(b.items[0].dueDate))

  return (
    <>
      <div className="page-head">
        <h1>Сегодня</h1>
        <Button asChild>
          <Link to="/new">+ Новое решение</Link>
        </Button>
      </div>

      {decisions.length === 0 ? (
        <Card asChild className="empty-state px-5 py-8 text-center">
          <section>
            <MoodBlob mood="happy" color="var(--app-deco-pink)" size={72} />
            <p>Здесь пока нет решений.</p>
            <p className="muted">
              Запишите решение, которое принимаете сейчас: почему вы так решили и чего ждёте.
              Потом приложение напомнит вернуться и оценить его.
            </p>
            <Button asChild>
              <Link to="/new">Записать первое решение</Link>
            </Button>
          </section>
        </Card>
      ) : (
        <>
          <section className="section">
            <h2>Пора оценить</h2>
            {due.length === 0 ? (
              <p className="empty-inline muted">
                <MoodBlob mood="happy" color="var(--app-deco-yellow)" size={36} />
                На сегодня оценок нет.
              </p>
            ) : (
              <ul className="list">
                {due.map(({ decision, items }) => (
                  <Card key={decision.id} asChild className="due-surface row flex bg-[var(--app-warn-bg)]">
                    <li>
                      <div>
                        <Link to={`/decision/${decision.id}`} className="title-link">{decision.title}</Link>
                        <div className="meta">
                          Оценка на {formatDate(items[0].dueDate)} <DueLabel dueDate={items[0].dueDate} />
                          {items.length > 1 && <span className="muted"> · ещё {items.length - 1} в очереди</span>}
                        </div>
                      </div>
                      <Button asChild>
                        <Link to={`/decision/${decision.id}/review?item=${items[0].id}`}>Оценить</Link>
                      </Button>
                    </li>
                  </Card>
                ))}
              </ul>
            )}
          </section>

          <section className="section">
            <div className="section-head">
              <h2>Все решения</h2>
              <div className="sort-field">
                <Label htmlFor="sort">Сортировка</Label>
                <Select value={sort} onValueChange={setSort}>
                  <SelectTrigger id="sort">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent position="popper" align="end">
                    {SORT_MODES.map((m) => (
                      <SelectItem key={m.value} value={m.value}>
                        {m.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            {sort === 'category' ? (
              // -mx-3 / px-3: у раскрытого списка есть место для теней карточек (AccordionContent обрезает overflow).
              <Accordion type="multiple" className="category-groups -mx-3">
                {groupByCategory(decisions).map((group) => (
                  <AccordionItem key={group.key} value={group.key} className="border-0">
                    <AccordionTrigger className="items-center px-3 py-3 text-[17px] font-semibold hover:no-underline">
                      <span>
                        {group.label} <span className="muted font-normal">· {group.items.length}</span>
                      </span>
                    </AccordionTrigger>
                    <AccordionContent className="px-3 pt-1 pb-6 text-base">
                      <DecisionList decisions={group.items} />
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            ) : (
              <DecisionList decisions={sortDecisions(decisions, sort)} />
            )}
          </section>
        </>
      )}
    </>
  )
}
