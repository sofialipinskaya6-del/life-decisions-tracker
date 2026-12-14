import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { formatDate, isValidISODate, todayISO } from '../lib/dates.js'
import {
  CAPSULE_FIELDS,
  CATEGORIES,
  SCHEDULE_TEMPLATE,
  addInterval,
  isValidRecurrence,
  recurrenceLabel,
  toRecurrence,
} from '../lib/decisions.js'
import AlternativesInput from './AlternativesInput.jsx'
import DateField from './DateField.jsx'

const NO_CATEGORY = '__none__'
import ModeSwitch from './ModeSwitch.jsx'
import RepeatFields from './RepeatFields.jsx'
import ScoreInput from './ScoreInput.jsx'

const EMPTY = {
  title: '',
  decidedAt: todayISO(),
  category: '',
  reasons: '',
  alternatives: [],
  fears: '',
  influencers: '',
  confidence: null,
  impact: null,
}

let rowSeq = 0
const rowId = () => `row-${++rowSeq}`

function templateRows(decidedAt) {
  return SCHEDULE_TEMPLATE.map((t) => ({
    rowId: rowId(),
    templateKey: t.key,
    enabled: true,
    manual: false,
    dueDate: t.calc(decidedAt),
  }))
}

function validate(values, schedule, withSchedule, mode, repeat) {
  const errors = {}
  for (const field of CAPSULE_FIELDS) {
    if (!field.required) continue
    const v = values[field.key]
    if (field.type === 'score') {
      if (!(v >= 1 && v <= 10)) errors[field.key] = 'Выберите значение от 1 до 10'
    } else if (field.type === 'date') {
      if (!isValidISODate(v)) errors[field.key] = 'Укажите дату'
    } else if (!String(v ?? '').trim()) {
      errors[field.key] = 'Обязательное поле'
    }
  }
  if (withSchedule && mode === 'dates' && schedule.some((r) => r.enabled && !isValidISODate(r.dueDate))) {
    errors.schedule = 'У каждой выбранной оценки должна быть дата'
  }
  if (withSchedule && mode === 'repeat' && !isValidRecurrence(toRecurrence(repeat))) {
    errors.schedule = 'Укажите целое число от 1 до 99'
  }
  return errors
}

/**
 * Форма капсулы решения. На создании (withSchedule) показывает и график оценок.
 * onSubmit(values, scheduleDates, recurrence) должен вернуть Promise.
 */
export default function DecisionForm({ initial, withSchedule, submitLabel, onSubmit, onCancel }) {
  const [values, setValues] = useState(() => ({ ...EMPTY, ...initial }))
  const [schedule, setSchedule] = useState(() => (withSchedule ? templateRows(EMPTY.decidedAt) : []))
  const [mode, setMode] = useState('dates')
  const [repeat, setRepeat] = useState({ every: '1', unit: 'month' })
  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const setField = (key, value) => {
    setValues((v) => ({ ...v, [key]: value }))
    if (key === 'decidedAt' && isValidISODate(value)) {
      // Шаблонные даты, которые пользователь не трогал, пересчитываем от новой даты решения.
      setSchedule((rows) =>
        rows.map((r) => {
          if (!r.templateKey || r.manual) return r
          const t = SCHEDULE_TEMPLATE.find((x) => x.key === r.templateKey)
          return { ...r, dueDate: t.calc(value) }
        }),
      )
    }
  }

  const updateRow = (id, patch) =>
    setSchedule((rows) => rows.map((r) => (r.rowId === id ? { ...r, ...patch } : r)))

  const handleSubmit = async (event) => {
    event.preventDefault()
    const found = validate(values, schedule, withSchedule, mode, repeat)
    setErrors(found)
    if (Object.keys(found).length > 0) return
    setSubmitting(true)
    setSubmitError('')
    try {
      const trimmed = Object.fromEntries(
        Object.entries(values).map(([k, v]) => [k, typeof v === 'string' ? v.trim() : v]),
      )
      let dates = []
      let recurrence = null
      if (mode === 'dates') {
        dates = schedule.filter((r) => r.enabled).map((r) => ({ dueDate: r.dueDate }))
      } else if (mode === 'repeat') {
        recurrence = toRecurrence(repeat)
        dates = [{ dueDate: addInterval(trimmed.decidedAt, recurrence) }]
      }
      await onSubmit(trimmed, dates, recurrence)
    } catch (error) {
      setSubmitError(error.message)
      setSubmitting(false)
    }
  }

  const renderField = (field) => {
    const id = `field-${field.key}`
    const error = errors[field.key]
    let control
    if (field.type === 'textarea') {
      control = (
        <Textarea
          id={id}
          rows={3}
          className="field-sizing-fixed"
          aria-invalid={!!error}
          value={values[field.key]}
          onChange={(e) => setField(field.key, e.target.value)}
        />
      )
    } else if (field.type === 'date') {
      control = (
        <DateField
          id={id}
          invalid={!!error}
          value={values[field.key]}
          onChange={(iso) => setField(field.key, iso)}
        />
      )
    } else if (field.type === 'category') {
      control = (
        // У Select не может быть пустого значения, поэтому «Без категории» — отдельный ключ, в данных это ''.
        <Select
          value={values[field.key] || NO_CATEGORY}
          onValueChange={(v) => setField(field.key, v === NO_CATEGORY ? '' : v)}
        >
          <SelectTrigger id={id} aria-invalid={!!error} className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent position="popper" align="start">
            <SelectItem value={NO_CATEGORY}>Без категории</SelectItem>
            {CATEGORIES.map((c) => (
              <SelectItem key={c} value={c}>{c}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      )
    } else if (field.type === 'list') {
      control = (
        <AlternativesInput id={id} value={values[field.key]} onChange={(list) => setField(field.key, list)} />
      )
    } else if (field.type === 'score') {
      control = (
        <ScoreInput
          name={id}
          label={field.label}
          value={values[field.key]}
          onChange={(n) => setField(field.key, n)}
          invalid={!!error}
        />
      )
    } else {
      control = (
        <Input
          id={id}
          type="text"
          aria-invalid={!!error}
          value={values[field.key]}
          onChange={(e) => setField(field.key, e.target.value)}
        />
      )
    }
    return (
      <div key={field.key} className={`field${error ? ' has-error' : ''}`}>
        <Label htmlFor={id}>
          <span>
            {field.label}
            {field.required && <span className="required"> *</span>}
          </span>
        </Label>
        {control}
        {error && <div className="error">{error}</div>}
      </div>
    )
  }

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      <Card asChild>
        <section>
          <h2>Капсула решения</h2>
          <p className="muted">Поля со звёздочкой обязательные. Остальные помогут честно сравнить потом.</p>
          {CAPSULE_FIELDS.map(renderField)}
        </section>
      </Card>

      {withSchedule && (
        <Card asChild>
          <section>
            <h2>Когда оценивать</h2>
            <ModeSwitch value={mode} onChange={setMode} />

            {mode === 'repeat' && (
              <>
                <p className="muted">Приложение будет спрашивать снова и снова с этим интервалом, пока вы не остановите повтор.</p>
                <RepeatFields value={repeat} onChange={setRepeat} />
                {isValidRecurrence(toRecurrence(repeat)) && isValidISODate(values.decidedAt) && (
                  <p className="hint">
                    Повтор {recurrenceLabel(toRecurrence(repeat))}. Первая оценка —{' '}
                    {formatDate(addInterval(values.decidedAt, toRecurrence(repeat)))}, следующая появится
                    после неё.
                  </p>
                )}
                {errors.schedule && <div className="error">{errors.schedule}</div>}
              </>
            )}

            {mode === 'none' && (
              <p className="muted">
                Приложение не будет напоминать. Оценить решение можно в любой момент кнопкой «Оценить сейчас»
                на странице решения, а даты добавить там же, если захочется.
              </p>
            )}

            {mode === 'dates' && (
            <>
            <p className="muted">Даты считаются от даты принятия решения. Их можно поправить и позже, на странице решения.</p>
            <ul className="schedule-rows">
              {schedule.map((row) => {
                const t = SCHEDULE_TEMPLATE.find((x) => x.key === row.templateKey)
                return (
                  <li key={row.rowId} className="schedule-row">
                    {t ? (
                      <div className="checkbox">
                        <Checkbox
                          id={`schedule-${row.rowId}`}
                          checked={row.enabled}
                          onCheckedChange={(checked) => updateRow(row.rowId, { enabled: checked === true })}
                        />
                        <Label htmlFor={`schedule-${row.rowId}`} className="font-normal">
                          {t.label}
                        </Label>
                      </div>
                    ) : (
                      <span className="checkbox">Своя дата</span>
                    )}
                    <DateField
                      value={row.dueDate}
                      disabled={!row.enabled}
                      aria-label={t ? `Дата: ${t.label}` : 'Своя дата'}
                      onChange={(iso) => updateRow(row.rowId, { dueDate: iso, manual: true })}
                    />
                    {!t && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setSchedule((rows) => rows.filter((r) => r.rowId !== row.rowId))}
                      >
                        Убрать
                      </Button>
                    )}
                  </li>
                )
              })}
            </ul>
            <Button
              type="button"
              variant="outline"
              onClick={() =>
                setSchedule((rows) => [
                  ...rows,
                  { rowId: rowId(), templateKey: null, enabled: true, manual: true, dueDate: '' },
                ])
              }
            >
              + Своя дата
            </Button>
            {errors.schedule && <div className="error">{errors.schedule}</div>}
            {schedule.filter((r) => r.enabled).length === 0 && (
              <p className="hint">Без дат решение не появится в «Пора оценить», но оценить его можно в любой момент.</p>
            )}
            </>
            )}
            {mode !== 'none' && isValidISODate(values.decidedAt) && (
              <p className="hint">Дата принятия решения: {formatDate(values.decidedAt)}</p>
            )}
          </section>
        </Card>
      )}

      {Object.keys(errors).length > 0 && <p className="error">Проверьте отмеченные поля.</p>}
      {submitError && <p className="error">{submitError}</p>}

      <div className="actions">
        <Button type="submit" disabled={submitting}>
          {submitting ? 'Сохраняю…' : submitLabel}
        </Button>
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>Отмена</Button>
        )}
      </div>
    </form>
  )
}
