import { describe, expect, it } from 'vitest'
import { daysUntil, dueStatus, localDateOf, parseLocalDate } from './dates.ts'
import type { LocalDate } from './types.ts'

const day = (text: string) => text as LocalDate

describe('parseLocalDate', () => {
  it('accepts a real calendar day', () => {
    expect(parseLocalDate('2026-11-19')).toBe('2026-11-19')
    expect(parseLocalDate('2024-02-29')).toBe('2024-02-29')
  })

  it('rejects text that is not a real calendar day', () => {
    expect(parseLocalDate('2025-02-29')).toBeNull()
    expect(parseLocalDate('2026-02-30')).toBeNull()
    expect(parseLocalDate('2026-13-01')).toBeNull()
    expect(parseLocalDate('2026-1-5')).toBeNull()
    expect(parseLocalDate('19/11/2026')).toBeNull()
    expect(parseLocalDate('')).toBeNull()
  })
})

describe('localDateOf', () => {
  it('reads the calendar day in the device time zone', () => {
    expect(localDateOf(new Date(2026, 10, 19, 23, 30))).toBe('2026-11-19')
    expect(localDateOf(new Date(2026, 0, 5, 0, 10))).toBe('2026-01-05')
  })
})

describe('daysUntil', () => {
  it('counts whole calendar days from today to the due date', () => {
    expect(daysUntil(day('2026-11-20'), day('2026-11-19'))).toBe(1)
    expect(daysUntil(day('2026-11-19'), day('2026-11-19'))).toBe(0)
    expect(daysUntil(day('2026-11-17'), day('2026-11-19'))).toBe(-2)
    expect(daysUntil(day('2026-12-01'), day('2026-11-19'))).toBe(12)
    expect(daysUntil(day('2027-01-01'), day('2026-12-31'))).toBe(1)
  })
})

describe('dueStatus', () => {
  it('compares the due date with today', () => {
    expect(dueStatus(day('2026-11-18'), day('2026-11-19'))).toBe('overdue')
    expect(dueStatus(day('2026-11-19'), day('2026-11-19'))).toBe('today')
    expect(dueStatus(day('2026-11-20'), day('2026-11-19'))).toBe('upcoming')
  })
})
