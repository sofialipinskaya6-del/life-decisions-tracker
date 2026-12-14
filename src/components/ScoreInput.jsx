import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { SCORE_CELL } from '@/lib/utils'

/** Выбор числа 1–10 (ToggleGroup с одним выбором; снять выбор нельзя). */
export default function ScoreInput({ name, value, onChange, invalid, label }) {
  return (
    <ToggleGroup
      type="single"
      variant="outline"
      size="lg"
      spacing={1.5}
      className="flex-wrap"
      aria-label={label ?? name}
      value={value ? String(value) : ''}
      onValueChange={(v) => {
        if (v) onChange(Number(v))
      }}
    >
      {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
        <ToggleGroupItem
          key={n}
          value={String(n)}
          aria-invalid={invalid || undefined}
          className={`min-w-10 ${SCORE_CELL}`}
        >
          {n}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  )
}
