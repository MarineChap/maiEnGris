import { LOCALE, tr } from './lang'

export function formatDate(dateStr) {
  const d = new Date(dateStr + 'T00:00:00')
  return d.toLocaleDateString(LOCALE, { year: 'numeric', month: 'long', day: 'numeric' })
}

export function relativeTime(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const min = Math.floor(diff / 60_000)
  const h = Math.floor(diff / 3_600_000)
  const d = Math.floor(diff / 86_400_000)
  if (min < 1) return tr("à l'instant", 'just now')
  if (min < 60) return tr(`il y a ${min}min`, `${min}min ago`)
  if (h < 24) return tr(`il y a ${h}h`, `${h}h ago`)
  if (d === 1) return tr('hier', 'yesterday')
  if (d < 7) return tr(`il y a ${d}j`, `${d}d ago`)
  return new Date(dateStr).toLocaleDateString(LOCALE, { day: 'numeric', month: 'short' })
}
