import { describe, expect, it } from 'vitest'
import { parseLocalDate } from '../domain/dates.ts'
import type { LocalDate } from '../domain/types.ts'
import { dueLabel, todayHeading } from './dates.ts'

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
