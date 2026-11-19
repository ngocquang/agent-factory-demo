import { describe, expect, it } from 'vitest'
import { parseLocalDate } from '../domain/dates.ts'
import type { LocalDate } from '../domain/types.ts'
import { dueLabel, msUntilNextMidnight, todayHeading } from './dates.ts'

function day(text: string): LocalDate {
  const parsed = parseLocalDate(text)
  if (parsed === null) throw new Error(`invalid date in test: ${text}`)
  return parsed
}

const today = day('2026-11-19')

describe('dueLabel', () => {
  it.each([
    ['2026-11-19', 'Hôm nay', 'today'],
    ['2026-11-20', 'Ngày mai', 'later'],
    ['2026-11-18', 'Quá hạn 1 ngày', 'overdue'],
    ['2026-11-12', 'Quá hạn 7 ngày', 'overdue'],
    ['2026-11-26', '26 thg 11', 'later'],
    ['2027-01-05', '5 thg 1, 2027', 'later'],
  ])('labels a due date of %s as %s', (due, text, tone) => {
    expect(dueLabel(day(due), today)).toEqual({ text, tone })
  })
})

describe('todayHeading', () => {
  it('names the weekday, the day and the month in Vietnamese', () => {
    expect(todayHeading(today)).toBe('Thứ Năm, 19 tháng 11')
  })
})

describe('msUntilNextMidnight', () => {
  it('counts the time left in the local day', () => {
    expect(msUntilNextMidnight(new Date(2026, 10, 19, 23, 59, 30))).toBe(30_000)
    expect(msUntilNextMidnight(new Date(2026, 10, 19, 12, 0, 0))).toBe(12 * 3_600_000)
  })

  it('waits a full day when the clock shows midnight, so that the timer never fires at once', () => {
    expect(msUntilNextMidnight(new Date(2026, 10, 19, 0, 0, 0, 0))).toBe(24 * 3_600_000)
  })

  it('crosses the end of a month and of a year', () => {
    expect(msUntilNextMidnight(new Date(2026, 10, 30, 23, 0, 0))).toBe(3_600_000)
    expect(msUntilNextMidnight(new Date(2026, 11, 31, 23, 30, 0))).toBe(1_800_000)
  })
})
