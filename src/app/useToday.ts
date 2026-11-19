import { useEffect, useState } from 'react'
import { localDateOf } from '../domain/dates.ts'
import type { LocalDate } from '../domain/types.ts'
import { msUntilNextMidnight } from './dates.ts'

export function useToday(): LocalDate {
  const [today, setToday] = useState(() => localDateOf(new Date()))

  useEffect(() => {
    let timer = 0
    function arm() {
      timer = window.setTimeout(refresh, msUntilNextMidnight(new Date()))
    }
    function refresh() {
      window.clearTimeout(timer)
      setToday(localDateOf(new Date()))
      arm()
    }
    arm()
    window.addEventListener('focus', refresh)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('focus', refresh)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [])

  return today
}
