import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { SEGMENT, SEGMENTS } from '@/lib/utils'
import { SCHEDULE_MODES } from '../lib/decisions.js'

/** Переключатель «По датам / Регулярно / Не напоминать» (ToggleGroup с одним выбором). */
export default function ModeSwitch({ value, onChange }) {
  return (
    <ToggleGroup
      type="single"
      variant="outline"
      spacing={1}
      className={`mb-3 flex-wrap ${SEGMENTS}`}
      aria-label="Когда оценивать"
      value={value}
      onValueChange={(v) => {
        if (v) onChange(v)
      }}
    >
      {SCHEDULE_MODES.map((m) => (
        <ToggleGroupItem key={m.value} value={m.value} className={SEGMENT}>
          {m.label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  )
}
