import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'

export default function NotFoundPage() {
  return (
    <Card asChild>
      <section>
        <h1>Не найдено</h1>
        <p className="muted">Такой страницы или решения нет.</p>
        <Button asChild variant="outline">
          <Link to="/">На «Сегодня»</Link>
        </Button>
      </section>
    </Card>
  )
}
