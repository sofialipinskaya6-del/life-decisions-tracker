import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { REPEAT_UNITS, pluralForm } from '../lib/decisions.js'

/** «Раз в [N] [дней/недель/месяцев]». value: { every: строка из поля, unit }. */
export default function RepeatFields({ value, onChange }) {
  return (
    <div className="schedule-row">
      <span>Раз в</span>
      <Input
        type="number"
        min={1}
        max={99}
        step={1}
        className="w-20"
        value={value.every}
        aria-label="Сколько"
        onChange={(e) => onChange({ ...value, every: e.target.value })}
      />
      <Select value={value.unit} onValueChange={(unit) => onChange({ ...value, unit })}>
        <SelectTrigger aria-label="Единица" className="min-w-28">
          <SelectValue />
        </SelectTrigger>
        <SelectContent position="popper" align="start">
          {REPEAT_UNITS.map((u) => (
            <SelectItem key={u.value} value={u.value}>
              {pluralForm(Number(value.every) || 5, u.forms)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
