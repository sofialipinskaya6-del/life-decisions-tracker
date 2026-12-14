import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { formatDate, isValidISODate, todayISO } from '../lib/dates.js'
import {
  addInterval,
  isValidRecurrence,
  pendingItems,
  recurrenceLabel,
  reviewMode,
  toRecurrence,
} from '../lib/decisions.js'
import DateField from './DateField.jsx'
import DueLabel from './DueLabel.jsx'
import ModeSwitch from './ModeSwitch.jsx'
import RepeatFields from './RepeatFields.jsx'

const sameRule = (a, b) => !!a && !!b && a.every === b.every && a.unit === b.unit

/** Поле даты оценки: выбранная в календаре дата сохраняется сразу. */
function DueDateInput({ value, onCommit }) {
  return (
    <DateField
      value={value}
      aria-label="Дата оценки"
      onChange={(next) => {
        if (next !== value) onCommit(next)
      }}
    />
  )
}

/**
 * Блок «Когда оценивать» на странице решения: смена режима (по датам / регулярно /
 * не напоминать) и управление датами. Доступно всегда, даже после 24 часов.
 */
export default function ScheduleManager({ decision, onSave, onSetMode }) {
  const current = reviewMode(decision)
  const [draftMode, setDraftMode] = useState(current)
  const [repeat, setRepeat] = useState(() =>
    decision.recurrence
      ? { every: String(decision.recurrence.every), unit: decision.recurrence.unit }
      : { every: '1', unit: 'month' },
  )
  const [newDate, setNewDate] = useState('')
  const [error, setError] = useState('')
  const [confirmNone, setConfirmNone] = useState(false)

  const pending = pendingItems(decision)
  const done = decision.schedule
    .filter((s) => s.reviewId)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
  const rule = toRecurrence(repeat)
  const ruleValid = isValidRecurrence(rule)

  const run = async (action) => {
    setError('')
    try {
      await action()
    } catch (e) {
      setError(e.message)
    }
  }

  const saveDates = (items) => run(() => onSave(items.map(({ id, dueDate }) => ({ id, dueDate }))))

  const switchToNone = () =>
    run(async () => {
      await onSetMode('none', null)
      setDraftMode('none')
    })

  const chooseMode = (mode) => {
    if (mode === draftMode) return
    if (mode === 'none') {
      // Если есть даты — сначала подтверждение в диалоге (AlertDialog ниже).
      if (pending.length > 0) setConfirmNone(true)
      else switchToNone()
    } else if (mode === 'dates' && current === 'repeat') {
      // Повтор выключаем, ближайшая дата остаётся обычной датой.
      run(async () => {
        await onSetMode('dates', null)
        setDraftMode('dates')
      })
    } else {
      // «По датам» из «не напоминать» — просто показываем добавление дат;
      // «Регулярно» — сначала выбрать интервал и нажать «Включить повтор».
      setDraftMode(mode)
    }
  }

  const applyRepeat = () =>
    run(async () => {
      await onSetMode('repeat', rule)
      setDraftMode('repeat')
    })

  const dateRow = (item, { removable }) => (
    <li key={item.id} className="schedule-row">
      <DueDateInput
        value={item.dueDate}
        onCommit={(dueDate) => saveDates(pending.map((p) => (p.id === item.id ? { ...p, dueDate } : p)))}
      />
      <DueLabel dueDate={item.dueDate} />
      <Button asChild variant="outline" size="sm">
        <Link to={`/decision/${decision.id}/review?item=${item.id}`}>Оценить</Link>
      </Button>
      {removable && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => saveDates(pending.filter((p) => p.id !== item.id))}
        >
          Удалить
        </Button>
      )}
    </li>
  )

  return (
    <Card asChild>
      <section>
        <h2>Когда оценивать</h2>
        <ModeSwitch value={draftMode} onChange={chooseMode} />
        <AlertDialog open={confirmNone} onOpenChange={setConfirmNone}>
          <AlertDialogContent className="border-0 shadow-dialog!">
            <AlertDialogHeader>
              <AlertDialogTitle className="m-0">Убрать все запланированные даты оценок?</AlertDialogTitle>
              <AlertDialogDescription className="m-0">Уже сделанные оценки останутся.</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Отмена</AlertDialogCancel>
              <AlertDialogAction onClick={switchToNone}>Убрать даты</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {draftMode === 'dates' && (
          <>
            {pending.length === 0 && <p className="muted">Дат пока нет — добавьте первую.</p>}
            <ul className="schedule-rows">{pending.map((item) => dateRow(item, { removable: true }))}</ul>
            <div className="schedule-row">
              <DateField value={newDate} onChange={setNewDate} aria-label="Новая дата оценки" />
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={!isValidISODate(newDate)}
                onClick={async () => {
                  await saveDates([...pending, { dueDate: newDate }])
                  setNewDate('')
                }}
              >
                + Добавить дату
              </Button>
            </div>
          </>
        )}

        {draftMode === 'repeat' && current === 'repeat' && (
          <>
            <p className="muted">
              Повтор {recurrenceLabel(decision.recurrence)}: после каждой плановой оценки появляется следующая дата.
              Ближайшую можно сдвинуть.
            </p>
            <ul className="schedule-rows">{pending.map((item) => dateRow(item, { removable: false }))}</ul>
            <h3 className="subhead">Изменить интервал</h3>
            <RepeatFields value={repeat} onChange={setRepeat} />
            {ruleValid && !sameRule(rule, decision.recurrence) && (
              <p className="hint">
                Новый повтор {recurrenceLabel(rule)}; ближайшая оценка станет {formatDate(addInterval(todayISO(), rule))}
              </p>
            )}
            <Button
              type="button"
              variant="outline"
              disabled={!ruleValid || sameRule(rule, decision.recurrence)}
              onClick={applyRepeat}
            >
              Сохранить интервал
            </Button>
          </>
        )}

        {draftMode === 'repeat' && current !== 'repeat' && (
          <>
            <p className="muted">Приложение будет спрашивать снова и снова с этим интервалом, пока вы не смените режим.</p>
            <RepeatFields value={repeat} onChange={setRepeat} />
            {ruleValid ? (
              <p className="hint">
                Повтор {recurrenceLabel(rule)}, отсчёт от сегодня. Первая оценка — {formatDate(addInterval(todayISO(), rule))}
                {pending.length > 0 && ' Запланированные даты заменятся.'}
              </p>
            ) : (
              <p className="error">Укажите целое число от 1 до 99</p>
            )}
            <Button type="button" disabled={!ruleValid} onClick={applyRepeat}>
              Включить повтор
            </Button>
          </>
        )}

        {draftMode === 'none' && (
          <p className="muted">Напоминаний нет — оценивайте, когда захочется, кнопкой «Оценить сейчас».</p>
        )}

        {error && <p className="error">{error}</p>}
        {done.length > 0 && (
          <p className="hint">Уже оценено по графику: {done.map((d) => formatDate(d.dueDate)).join(', ')}</p>
        )}
      </section>
    </Card>
  )
}
