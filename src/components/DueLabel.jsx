import { Badge } from '@/components/ui/badge'
import { daysBetween, pluralDays, todayISO } from '../lib/dates.js'

/**
 * «сегодня» / «просрочено N дн.» / «через N дн.» для даты оценки.
 * Цвета по DESIGN.md: badge-today, badge-overdue (на персиковой плашке — белый фон, см. .due-surface), badge-upcoming.
 */
export default function DueLabel({ dueDate }) {
  const diff = daysBetween(todayISO(), dueDate)
  if (diff === 0) {
    return <Badge className="bg-[var(--app-info-bg)] font-normal text-[var(--app-info)]">сегодня</Badge>
  }
  if (diff < 0) {
    return (
      <Badge className="bg-[var(--app-overdue-badge-bg)] font-normal text-[var(--app-warn)]">
        просрочено {-diff} {pluralDays(diff)}
      </Badge>
    )
  }
  return (
    <Badge variant="secondary" className="font-normal text-muted-foreground">
      через {diff} {pluralDays(diff)}
    </Badge>
  )
}
