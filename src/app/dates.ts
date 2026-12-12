import { daysUntil } from '../domain/dates.ts'
import type { LocalDate } from '../domain/types.ts'

export type DueTone = 'overdue' | 'today' | 'later'

export type DueLabel = {
  readonly text: string
  readonly tone: DueTone
}

const headingFormat = new Intl.DateTimeFormat('en-US', { weekday: 'long', day: 'numeric', month: 'long' })
const shortFormat = new Intl.DateTimeFormat('en-US', { day: 'numeric', month: 'short' })
const shortFormatWithYear = new Intl.DateTimeFormat('en-US', { day: 'numeric', month: 'short', year: 'numeric' })

function calendarDay(date: LocalDate): Date {
  const [year, month, day] = date.split('-').map(Number)
  return new Date(year, month - 1, day)
}

export function msUntilNextMidnight(now: Date): number {
  const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
  return midnight.getTime() - now.getTime()
}

export function todayHeading(today: LocalDate): string {
  return headingFormat.format(calendarDay(today))
}

export function dueLabel(due: LocalDate, today: LocalDate): DueLabel {
  const days = daysUntil(due, today)
  if (days < 0) return { text: `${-days === 1 ? 'Overdue 1 day' : `Overdue ${-days} days`}`, tone: 'overdue' }
  if (days === 0) return { text: 'Today', tone: 'today' }
  if (days === 1) return { text: 'Tomorrow', tone: 'later' }
  const format = due.slice(0, 4) === today.slice(0, 4) ? shortFormat : shortFormatWithYear
  return { text: format.format(calendarDay(due)), tone: 'later' }
}
