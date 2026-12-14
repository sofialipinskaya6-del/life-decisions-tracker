import { useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Textarea } from '@/components/ui/textarea'
import CapsuleView from '../components/CapsuleView.jsx'
import ReviewCard from '../components/ReviewCard.jsx'
import ScoreInput from '../components/ScoreInput.jsx'
import { YES_NO, alternativesList, sortedReviews } from '../lib/decisions.js'
import { useDecision } from '../storage/hooks.js'
import NotFoundPage from './NotFoundPage.jsx'

const NEW_ALTERNATIVE = '__new__'

function YesNoField({ name, label, value, onChange, error }) {
  return (
    <div className={`field${error ? ' has-error' : ''}`}>
      <Label id={`${name}-label`}>
        <span>{label} <span className="required">*</span></span>
      </Label>
      <RadioGroup
        name={name}
        aria-labelledby={`${name}-label`}
        className="flex flex-wrap gap-4"
        value={value}
        onValueChange={onChange}
      >
        {YES_NO.map((o) => (
          <div key={o.value} className="radio">
            <RadioGroupItem id={`${name}-${o.value}`} value={o.value} aria-invalid={!!error || undefined} />
            <Label htmlFor={`${name}-${o.value}`} className="font-normal">{o.label}</Label>
          </div>
        ))}
      </RadioGroup>
      {error && <div className="error">{error}</div>}
    </div>
  )
}

export default function ReviewPage() {
  const { id } = useParams()
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const { loading, decision, repo } = useDecision(id)

  const [result, setResult] = useState('')
  const [desiredResultMet, setDesiredResultMet] = useState('')
  const [fearsMet, setFearsMet] = useState('')
  const [wouldDecideAgain, setWouldDecideAgain] = useState('')
  const [altChoice, setAltChoice] = useState('')
  const [newAlt, setNewAlt] = useState('')
  const [score, setScore] = useState(null)
  const [impact, setImpact] = useState(null)
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')

  if (loading) return <p className="muted">Загрузка…</p>
  if (!decision) return <NotFoundPage />

  const itemId = params.get('item')
  const item = decision.schedule.find((s) => s.id === itemId && !s.reviewId) ?? null
  const reviews = sortedReviews(decision)
  const alternatives = alternativesList(decision.alternatives)

  const handleSubmit = async (event) => {
    event.preventDefault()
    const found = {}
    if (!desiredResultMet) found.desiredResultMet = 'Выберите вариант'
    if (!fearsMet) found.fearsMet = 'Выберите вариант'
    if (!wouldDecideAgain) found.wouldDecideAgain = 'Выберите вариант'
    if (wouldDecideAgain === 'no') {
      if (!altChoice) found.altChoice = 'Выберите альтернативу или добавьте новую'
      else if (altChoice === NEW_ALTERNATIVE && !newAlt.trim()) found.altChoice = 'Впишите альтернативу'
    }
    if (!score) found.score = 'Поставьте оценку от 1 до 10'
    if (!impact) found.impact = 'Поставьте оценку от 1 до 10'
    setErrors(found)
    if (Object.keys(found).length > 0) return
    setSubmitting(true)
    setSubmitError('')
    try {
      await repo.addReview(id, {
        scheduleItemId: item?.id ?? null,
        result: result.trim(),
        desiredResultMet,
        fearsMet,
        wouldDecideAgain,
        preferredAlternative:
          wouldDecideAgain === 'no' ? (altChoice === NEW_ALTERNATIVE ? newAlt.trim() : altChoice) : null,
        score,
        impact,
      })
      navigate(`/decision/${id}`)
    } catch (error) {
      setSubmitError(error.message)
      setSubmitting(false)
    }
  }

  return (
    <>
      <div className="page-head">
        <h1>{decision.title}</h1>
      </div>

      <div className="review-layout">
        <Card asChild className="form grid">
          <form onSubmit={handleSubmit} noValidate>
            <h2>Как вы оцениваете решение сейчас?</h2>

            <div className="field">
              <Label htmlFor="result">Результат решения</Label>
              <Textarea
                id="result"
                rows={4}
                className="field-sizing-fixed"
                value={result}
                onChange={(e) => setResult(e.target.value)}
              />
            </div>

            <YesNoField
              name="desiredResultMet"
              label="Сбылся ли желаемый результат решения?"
              value={desiredResultMet}
              onChange={setDesiredResultMet}
              error={errors.desiredResultMet}
            />

            <YesNoField
              name="fearsMet"
              label="Сбылись ли страхи и риски?"
              value={fearsMet}
              onChange={setFearsMet}
              error={errors.fearsMet}
            />

            <YesNoField
              name="wouldDecideAgain"
              label="Если бы мог вернуться назад, принял бы такое решение?"
              value={wouldDecideAgain}
              onChange={setWouldDecideAgain}
              error={errors.wouldDecideAgain}
            />

            {wouldDecideAgain === 'no' && (
              <div className={`field${errors.altChoice ? ' has-error' : ''}`}>
                <Label id="altChoice-label">
                  <span>Какую из альтернатив ты бы принял? <span className="required">*</span></span>
                </Label>
                <RadioGroup
                  name="altChoice"
                  aria-labelledby="altChoice-label"
                  className="gap-1.5"
                  value={altChoice}
                  onValueChange={setAltChoice}
                >
                  {[...alternatives, NEW_ALTERNATIVE].map((alt, i) => (
                    <div key={alt} className="radio">
                      <RadioGroupItem id={`alt-${i}`} value={alt} aria-invalid={!!errors.altChoice || undefined} />
                      <Label htmlFor={`alt-${i}`} className="font-normal leading-normal">
                        {alt === NEW_ALTERNATIVE ? 'Добавить новую альтернативу' : alt}
                      </Label>
                    </div>
                  ))}
                </RadioGroup>
                {altChoice === NEW_ALTERNATIVE && (
                  <Input
                    type="text"
                    aria-label="Новая альтернатива"
                    aria-invalid={!!errors.altChoice}
                    placeholder="Какое решение вы бы приняли"
                    value={newAlt}
                    onChange={(e) => setNewAlt(e.target.value)}
                  />
                )}
                {errors.altChoice && <div className="error">{errors.altChoice}</div>}
              </div>
            )}

            <div className={`field${errors.score ? ' has-error' : ''}`}>
              <Label>
                <span>Удачность решения (1–10) <span className="required">*</span></span>
              </Label>
              <ScoreInput name="score" label="Удачность решения" value={score} onChange={setScore} invalid={!!errors.score} />
              {errors.score && <div className="error">{errors.score}</div>}
            </div>

            <div className={`field${errors.impact ? ' has-error' : ''}`}>
              <Label>
                <span>Влияние на жизнь (1–10) <span className="required">*</span></span>
              </Label>
              <ScoreInput name="impact" label="Влияние на жизнь" value={impact} onChange={setImpact} invalid={!!errors.impact} />
              {errors.impact && <div className="error">{errors.impact}</div>}
            </div>

            {Object.keys(errors).length > 0 && <p className="error">Проверьте отмеченные поля.</p>}
            {submitError && <p className="error">{submitError}</p>}
            <div className="actions">
              <Button type="submit" disabled={submitting}>
                {submitting ? 'Сохраняю…' : 'Сохранить оценку'}
              </Button>
              <Button asChild variant="outline">
                <Link to={`/decision/${id}`}>Отмена</Link>
              </Button>
            </div>
          </form>
        </Card>

        <aside className="timeline">
          <CapsuleView decision={decision} />
          {reviews.map((r) => <ReviewCard key={r.id} review={r} decision={decision} />)}
        </aside>
      </div>
    </>
  )
}
