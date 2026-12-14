import { useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { CHIP } from '@/lib/utils'

/** Список альтернатив: каждая добавляется отдельным пунктом и может быть убрана. */
export default function AlternativesInput({ id, value, onChange }) {
  const [draft, setDraft] = useState('')

  const add = () => {
    const text = draft.trim()
    if (!text) return
    if (!value.includes(text)) onChange([...value, text])
    setDraft('')
  }

  return (
    <div className="alt-input">
      {value.length > 0 && (
        <ul className="chips">
          {value.map((item) => (
            <Badge key={item} asChild variant="outline" className={CHIP}>
              <li>
                {item}
                <button
                  type="button"
                  className="chip-remove"
                  aria-label={`Убрать «${item}»`}
                  onClick={() => onChange(value.filter((x) => x !== item))}
                >
                  ×
                </button>
              </li>
            </Badge>
          ))}
        </ul>
      )}
      <div className="alt-add">
        <Input
          id={id}
          type="text"
          value={draft}
          placeholder="Например: остаться на прежней работе"
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              add()
            }
          }}
          onBlur={add}
        />
        <Button type="button" variant="outline" onClick={add}>
          Добавить
        </Button>
      </div>
    </div>
  )
}
