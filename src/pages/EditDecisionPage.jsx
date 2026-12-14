import { Link, useNavigate, useParams } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import DecisionForm from '../components/DecisionForm.jsx'
import { formatDateTime } from '../lib/dates.js'
import { CAPSULE_KEYS, alternativesList, canEdit, editDeadline } from '../lib/decisions.js'
import { useDecision } from '../storage/hooks.js'
import NotFoundPage from './NotFoundPage.jsx'

export default function EditDecisionPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { loading, decision, repo } = useDecision(id)

  if (loading) return <p className="muted">Загрузка…</p>
  if (!decision) return <NotFoundPage />

  if (!canEdit(decision)) {
    return (
      <Card asChild>
        <section>
          <h1>Запись запечатана</h1>
          <p>
            Капсулу можно было редактировать до {formatDateTime(editDeadline(decision))}. Теперь она
            остаётся такой, какой вы её записали. Даты оценок по-прежнему можно менять на странице решения.
          </p>
          <Button asChild variant="outline">
            <Link to={`/decision/${id}`}>К решению</Link>
          </Button>
        </section>
      </Card>
    )
  }

  const initial = Object.fromEntries(CAPSULE_KEYS.map((k) => [k, decision[k] ?? '']))
  initial.confidence = decision.confidence
  initial.impact = decision.impact ?? null
  initial.alternatives = alternativesList(decision.alternatives)

  const handleSubmit = async (values) => {
    await repo.update(id, values)
    navigate(`/decision/${id}`)
  }

  return (
    <>
      <div className="page-head">
        <h1>Редактирование</h1>
      </div>
      <p className="muted">Редактировать можно до {formatDateTime(editDeadline(decision))}.</p>
      <DecisionForm
        initial={initial}
        submitLabel="Сохранить изменения"
        onSubmit={handleSubmit}
        onCancel={() => navigate(`/decision/${id}`)}
      />
    </>
  )
}
