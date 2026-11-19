import { useEffect, useState } from 'react'
import { localDateOf } from '../domain/dates.ts'
import type { LocalDate } from '../domain/types.ts'

export function useToday(): LocalDate {
  const [today, setToday] = useState(() => localDateOf(new Date()))

  useEffect(() => {
    const refresh = () => setToday(localDateOf(new Date()))
    window.addEventListener('focus', refresh)
    return () => window.removeEventListener('focus', refresh)
  }, [])

  return today
}
