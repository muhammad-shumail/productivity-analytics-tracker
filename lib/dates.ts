// Task dates are calendar days ("YYYY-MM-DD") in the user's own time zone.
// Never derive them with toISOString(), which gives the UTC day.

export type Range = 'last7' | 'today' | 'week' | 'month' | 'quarter' | 'year' | 'all'

export interface Bucket {
  key: string // a day "YYYY-MM-DD" or a month "YYYY-MM"
  label: string
}

const pad = (n: number) => String(n).padStart(2, '0')

export const toDateKey = (date: Date = new Date()) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`

export const parseDateKey = (key: string) => {
  const [year, month, day] = key.split('-').map(Number)
  return new Date(year, month - 1, day || 1)
}

export const daysAgo = (n: number, now: Date = new Date()) =>
  new Date(now.getFullYear(), now.getMonth(), now.getDate() - n)

/** First day of the period. "all" starts at the earliest task. */
export function rangeStart(range: Range, taskDates: string[], now: Date = new Date()): string {
  switch (range) {
    case 'last7':
      return toDateKey(daysAgo(6, now))
    case 'week':
      return toDateKey(daysAgo(now.getDay(), now))
    case 'month':
      return toDateKey(new Date(now.getFullYear(), now.getMonth(), 1))
    case 'quarter':
      return toDateKey(new Date(now.getFullYear(), Math.floor(now.getMonth() / 3) * 3, 1))
    case 'year':
      return toDateKey(new Date(now.getFullYear(), 0, 1))
    case 'all':
      return [...taskDates, toDateKey(now)].sort()[0]
    default:
      return toDateKey(now)
  }
}

export function inRange<T extends { date: string }>(tasks: T[], range: Range, now: Date = new Date()): T[] {
  const start = rangeStart(range, tasks.map((t) => t.date), now)
  const end = toDateKey(now)
  return tasks.filter((t) => t.date >= start && t.date <= end)
}

export function daysInRange(range: Range, taskDates: string[], now: Date = new Date()): number {
  const start = parseDateKey(rangeStart(range, taskDates, now))
  const end = parseDateKey(toDateKey(now))
  return Math.round((end.getTime() - start.getTime()) / 86_400_000) + 1
}

/** One bucket per day, or per month for periods longer than a month. */
export function buckets(range: Range, taskDates: string[], now: Date = new Date()): Bucket[] {
  const byMonth = range === 'quarter' || range === 'year' || (range === 'all' && daysInRange('all', taskDates, now) > 62)
  const result: Bucket[] = []
  let cursor = parseDateKey(rangeStart(range, taskDates, now))
  while (cursor <= now) {
    result.push(
      byMonth
        ? {
            key: toDateKey(cursor).slice(0, 7),
            label: cursor.toLocaleDateString('en-US', { month: 'short', year: range === 'all' ? '2-digit' : undefined }),
          }
        : {
            key: toDateKey(cursor),
            label: cursor.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
          },
    )
    cursor = byMonth
      ? new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1)
      : new Date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate() + 1)
  }
  return result
}

/** Minutes and task counts per bucket. */
export function series(tasks: { date: string; timeSpent: number }[], range: Range, now: Date = new Date()) {
  const list = buckets(range, tasks.map((t) => t.date), now)
  const today = toDateKey(now)
  const matching = list.map((b) => tasks.filter((t) => t.date <= today && t.date.startsWith(b.key)))
  return {
    labels: list.map((b) => b.label),
    minutes: matching.map((m) => m.reduce((sum, t) => sum + t.timeSpent, 0)),
    counts: matching.map((m) => m.length),
  }
}
