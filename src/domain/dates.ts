import type { LocalDate } from './types.ts'

export type DueStatus = 'overdue' | 'today' | 'upcoming'

export function parseLocalDate(raw: string): LocalDate | null {
  throw new Error('not implemented: YYYY-MM-DD that is a real calendar day')
}

export function localDateOf(date: Date): LocalDate {
  throw new Error('not implemented: the calendar day of the date in the device time zone')
}

export function daysUntil(due: LocalDate, today: LocalDate): number {
  throw new Error('not implemented: whole calendar days from today to due, negative when due is in the past')
}

export function dueStatus(due: LocalDate, today: LocalDate): DueStatus {
  throw new Error('not implemented')
}
