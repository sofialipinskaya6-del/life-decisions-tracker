import { useState } from 'react'
import { CalendarIcon } from 'lucide-react'
import { ru } from 'react-day-picker/locale'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { cn } from '@/lib/utils'
import { formatDateNumeric, isValidISODate, parseISODate, toISODate, todayISO } from '../lib/dates.js'

const START_MONTH = new Date(1900, 0, 1)
const END_MONTH = new Date(2100, 11, 1)

/**
 * Поле даты: кнопка «15.11.2026» и календарь в выпадающем окне (shadcn Popover + Calendar)
 * вместо браузерного календаря. value — 'YYYY-MM-DD' или ''; onChange получает 'YYYY-MM-DD'.
 * Неделя с понедельника, подписи по-русски, месяц и год переключаются списками (1900–2100).
 */
export default function DateField({
  id,
  value,
  onChange,
  disabled,
  invalid,
  placeholder = 'Выберите дату',
  'aria-label': ariaLabel,
  ...rest
}) {
  const [open, setOpen] = useState(false)
  const [thisMonth] = useState(() => new Date())
  const selected = isValidISODate(value) ? parseISODate(value) : undefined
  const shown = selected ? formatDateNumeric(value) : placeholder
  // Доступное имя включает видимый текст кнопки (WCAG 2.5.3 «Label in Name», найдено axe в ИДЗ2):
  // «Через 1 неделю: 21.12.2026», а не только «Дата: Через 1 неделю».
  const label = ariaLabel ? `${ariaLabel}: ${shown}` : undefined
  const pick = (iso) => {
    onChange(iso)
    setOpen(false)
  }
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          id={id}
          variant="outline"
          disabled={disabled}
          aria-invalid={invalid || undefined}
          aria-label={label}
          className={cn(
            'w-[152px] justify-between px-3 font-normal aria-invalid:bg-[var(--app-danger-bg)]',
            !selected && 'text-muted-foreground',
          )}
          {...rest}
        >
          {shown}
          <CalendarIcon className="text-muted-foreground" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode="single"
          locale={ru}
          weekStartsOn={1}
          captionLayout="dropdown"
          startMonth={START_MONTH}
          endMonth={END_MONTH}
          selected={selected}
          defaultMonth={selected ?? thisMonth}
          onSelect={(date) => date && pick(toISODate(date))}
        />
        <div className="flex justify-end px-3 pb-3">
          <Button type="button" variant="outline" size="sm" onClick={() => pick(todayISO())}>
            Сегодня
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  )
}
