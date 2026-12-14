import { cn } from '@/lib/utils'
import { averageRating, formatAverage } from '../lib/rating.js'

/**
 * «Средняя оценка: 7,5» — среднее удачности и влияния по всем оценкам решения.
 * Цвет текста — --rating-fg (задаётся через ratingStyle на карточке или на самой метке).
 * Без оценок ничего не выводит.
 */
export default function RatingLabel({ decision, className, style }) {
  const avg = averageRating(decision)
  if (avg === null) return null
  return (
    <span className={cn('rating-label', className)} style={style}>
      Средняя оценка: <strong>{formatAverage(avg)}</strong>
    </span>
  )
}
