import { Link, useParams } from 'react-router-dom'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import CapsuleView from '../components/CapsuleView.jsx'
import MoodBlob from '../components/MoodBlob.jsx'
import DueLabel from '../components/DueLabel.jsx'
import ReviewCard from '../components/ReviewCard.jsx'
import ScheduleManager from '../components/ScheduleManager.jsx'
import ScoreChart from '../components/ScoreChart.jsx'
import { formatDate, formatDateTime } from '../lib/dates.js'
import { canEdit, dueItems, editDeadline, sortedReviews } from '../lib/decisions.js'
import { averageRating, formatAverage, ratingStyle } from '../lib/rating.js'
import { useDecision } from '../storage/hooks.js'
import NotFoundPage from './NotFoundPage.jsx'

export default function DecisionPage() {
  const { id } = useParams()
  const { loading, decision, setDecision, repo } = useDecision(id)

  if (loading) return <p className="muted">Загрузка…</p>
  if (!decision) return <NotFoundPage />

  const due = dueItems(decision)
  const reviews = sortedReviews(decision)
  const editable = canEdit(decision)
  const avg = averageRating(decision)

  return (
    <>
      <div className="page-head">
        <div>
          <h1>{decision.title}</h1>
          <div className="meta">
            {decision.category || 'Без категории'} · решено {formatDate(decision.decidedAt)}
          </div>
          {avg !== null && (
            // Средняя оценка крупно, с каплей-настроением (DESIGN.md: rating-block).
            <div className="rating-block" style={ratingStyle(decision)}>
              <MoodBlob value={avg} size={52} />
              <div>
                <div className="rating-block-label">Средняя оценка</div>
                <div className="rating-block-value">
                  {formatAverage(avg)} <small>из 10</small>
                </div>
              </div>
            </div>
          )}
        </div>
        <div className="actions">
          <Button asChild>
            <Link to={`/decision/${id}/review`}>Оценить сейчас</Link>
          </Button>
          {editable && (
            <Button asChild variant="outline">
              <Link to={`/decision/${id}/edit`} title={`Можно до ${formatDateTime(editDeadline(decision))}`}>
                Редактировать
              </Link>
            </Button>
          )}
        </div>
      </div>

      {due.length > 0 && (
        <Alert className="due-surface flex flex-wrap items-center gap-2 border-0 bg-[var(--app-warn-bg)] px-5 py-4 text-base">
          Пора оценить: оценка на {formatDate(due[0].dueDate)} <DueLabel dueDate={due[0].dueDate} />{' '}
          <Button asChild size="sm">
            <Link to={`/decision/${id}/review?item=${due[0].id}`}>Оценить</Link>
          </Button>
        </Alert>
      )}

      <section className="section">
        <h2>Как менялась оценка</h2>
        <ScoreChart decision={decision} />
      </section>

      <section className="section">
        <h2>История</h2>
        <div className="timeline">
          <CapsuleView decision={decision} />
          {reviews.length === 0 && <p className="muted">Оценок пока нет.</p>}
          {reviews.map((r) => (
            <ReviewCard key={r.id} review={r} decision={decision} />
          ))}
        </div>
      </section>

      <ScheduleManager
        decision={decision}
        onSave={async (pending) => setDecision(await repo.updateSchedule(id, pending))}
        onSetMode={async (mode, recurrence) => setDecision(await repo.setReviewMode(id, mode, recurrence))}
      />
    </>
  )
}
