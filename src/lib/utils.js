import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

/** Склейка классов для компонентов shadcn/ui: условные классы + разрешение конфликтов Tailwind. */
export function cn(...inputs) {
  return twMerge(clsx(inputs))
}

/**
 * Клетка шкалы 1–10 (ToggleGroupItem) по DESIGN.md (score-cell): круглая, серая заливка без рамки и тени,
 * при наведении темнее; выбранная — розовая с тёмным числом и обводкой акцентом.
 */
export const SCORE_CELL =
  'rounded-full border-transparent bg-[var(--app-surface-muted)] font-semibold shadow-none hover:bg-[var(--app-border)] hover:text-foreground ' +
  'data-[state=on]:bg-primary data-[state=on]:font-extrabold data-[state=on]:text-primary-foreground data-[state=on]:shadow-[inset_0_0_0_2px_var(--app-accent)] ' +
  'data-[state=on]:hover:bg-[var(--app-accent-hover)] data-[state=on]:hover:text-primary-foreground'

/** Подложка переключателя режима (ToggleGroup) по DESIGN.md (mode-switch): серая, скруглённая. */
export const SEGMENTS = 'rounded-full bg-[var(--app-neutral)] p-1'

/**
 * Сегмент переключателя режима (ToggleGroupItem) по DESIGN.md (mode-switch-on):
 * невыбранный — прозрачный, серый текст; выбранный — белый с лёгкой тенью.
 */
export const SEGMENT =
  'rounded-full border-transparent bg-transparent px-3.5 font-normal text-muted-foreground shadow-none hover:bg-transparent hover:text-foreground ' +
  'data-[state=on]:bg-card data-[state=on]:font-bold data-[state=on]:text-foreground data-[state=on]:shadow-[0_1px_2px_rgba(80,40,90,0.08),0_2px_6px_rgba(80,40,90,0.08)]'

/** Плашка альтернативы (Badge) по DESIGN.md (chip-alternative): фон primary-soft, 14px, длинный текст переносится. */
export const CHIP = 'bg-[var(--app-accent-soft)] px-2.5 py-0.5 text-sm font-normal text-foreground whitespace-normal'
