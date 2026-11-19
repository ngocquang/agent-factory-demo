import { useEffect, useReducer, useRef } from 'react'

export type FocusAfterRender = (locate: () => HTMLElement | null) => void

export function useFocusAfterRender(): FocusAfterRender {
  const pending = useRef<(() => HTMLElement | null) | null>(null)
  const [, render] = useReducer((count: number) => count + 1, 0)

  useEffect(() => {
    const locate = pending.current
    if (locate === null) return
    pending.current = null
    locate()?.focus()
  })

  return (locate) => {
    pending.current = locate
    render()
  }
}
