import { useNavigate } from 'react-router-dom'
import DecisionForm from '../components/DecisionForm.jsx'
import { useDecisionsRepo } from '../storage/hooks.js'

export default function NewDecisionPage() {
  const repo = useDecisionsRepo()
  const navigate = useNavigate()

  const handleSubmit = async (values, schedule, recurrence) => {
    const decision = await repo.create({ ...values, schedule, recurrence })
    navigate(`/decision/${decision.id}`)
  }

  return (
    <>
      <div className="page-head">
        <h1>Новое решение</h1>
      </div>
      <p className="muted">
        Капсулу можно поправить в течение 24 часов после сохранения. Потом она запечатывается,
        чтобы будущие оценки сравнивались с тем, что вы думали на самом деле.
      </p>
      <DecisionForm withSchedule submitLabel="Сохранить решение" onSubmit={handleSubmit} onCancel={() => navigate(-1)} />
    </>
  )
}
