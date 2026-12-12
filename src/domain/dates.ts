import type { LocalDate } from './types.ts'

export type DueStatus = 'overdue' | 'today' | 'upcoming'

const MS_PER_DAY = 86_400_000
const LOCAL_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/

function utcDay(year: number, month: number, day: number): Date {
  const date = new Date(0)
  date.setUTCFullYear(year, month - 1, day)
  return date
}

export function parseLocalDate(raw: string): LocalDate | null {
  const match = LOCAL_DATE_PATTERN.exec(raw)
  if (match === null) return null
  const date = utcDay(Number(match[1]), Number(match[2]), Number(match[3]))
  return date.toISOString().slice(0, 10) === raw ? (raw as LocalDate) : null
}

export function localDateOf(date: Date): LocalDate {
  const year = String(date.getFullYear()).padStart(4, '0')
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const parsed = parseLocalDate(`${year}-${month}-${day}`)
  if (parsed === null) throw new Error('the date is not a real calendar day')
  return parsed
}

function utcTimeOf(date: LocalDate): number {
  const [year, month, day] = date.split('-').map(Number)
  return utcDay(year, month, day).getTime()
}

export function daysUntil(due: LocalDate, today: LocalDate): number {
  return (utcTimeOf(due) - utcTimeOf(today)) / MS_PER_DAY
}

export function dueStatus(due: LocalDate, today: LocalDate): DueStatus {
  const days = daysUntil(due, today)
  if (days < 0) return 'overdue'
  return days === 0 ? 'today' : 'upcoming'
}
