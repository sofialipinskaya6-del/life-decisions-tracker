import { Card } from '@/components/ui/card'
import { formatDate, formatDateTime } from '../lib/dates.js'
import { yesNoLabel } from '../lib/decisions.js'

export default function ReviewCard({ review, decision }) {
  const item = review.scheduleItemId
    ? decision.schedule.find((s) => s.id === review.scheduleItemId)
    : null
  // Старые оценки (до 13.11.2026) содержат только score и note — показываем то, что есть.
  const rows = [
    ['Результат решения', review.result],
    ['Сбылся ли желаемый результат', yesNoLabel(review.desiredResultMet)],
    ['Сбылись ли страхи и риски', yesNoLabel(review.fearsMet)],
    ['Принял бы такое решение снова', yesNoLabel(review.wouldDecideAgain)],
    ['Выбрал бы альтернативу', review.preferredAlternative],
    ['Влияние на жизнь', review.impact ? `${review.impact}/10` : null],
    ['Заметка', review.note],
  ].filter(([, value]) => value)

  return (
    <Card asChild>
      <article>
        <div className="card-head">
          <h3>Удачность: {review.score}/10</h3>
          <span className="meta">
            {formatDateTime(review.createdAt)}
            {item && ` · плановая на ${formatDate(item.dueDate)}`}
          </span>
        </div>
        {rows.length > 0 && (
          <dl className="fields">
            {rows.map(([label, value]) => (
              <div key={label} className="field-view">
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        )}
      </article>
    </Card>
  )
}
