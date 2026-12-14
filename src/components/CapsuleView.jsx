import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { CHIP } from '@/lib/utils'
import { formatDate, formatDateTime } from '../lib/dates.js'
import { CAPSULE_FIELDS, alternativesList } from '../lib/decisions.js'

const HIDDEN = new Set(['title'])

export default function CapsuleView({ decision }) {
  return (
    <Card asChild>
      <article>
        <div className="card-head">
          <h3>Капсула</h3>
          <span className="meta">записано {formatDateTime(decision.createdAt)}</span>
        </div>
        <dl className="fields">
          {CAPSULE_FIELDS.filter((f) => !HIDDEN.has(f.key)).map((field) => {
            let value = decision[field.key]
            if (field.type === 'list') {
              const items = alternativesList(value)
              if (items.length === 0) return null
              value = (
                <ul className="chips">
                  {items.map((item) => (
                    <Badge key={item} asChild variant="outline" className={CHIP}>
                      <li>{item}</li>
                    </Badge>
                  ))}
                </ul>
              )
            }
            if (value === '' || value == null) return null
            if (field.type === 'date') value = formatDate(value)
            if (field.type === 'score') value = `${value}/10`
            return (
              <div key={field.key} className="field-view">
                <dt>{field.label}</dt>
                <dd>{value}</dd>
              </div>
            )
          })}
        </dl>
      </article>
    </Card>
  )
}
