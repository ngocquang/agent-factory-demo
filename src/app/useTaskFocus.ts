import { useReducedMotion } from 'motion/react'
import { useEffect, useRef } from 'react'
import { findTaskRow } from './taskDom.ts'
import type { FocusRequest } from './taskKeys.ts'

export type FocusTask = (request: FocusRequest, reveal?: boolean) => void

type PendingFocus = {
  readonly request: FocusRequest
  readonly reveal: boolean
  readonly from: Element | null
  readonly expires: number
}

const PENDING_MS = 2000

function flash(row: HTMLElement) {
  row.classList.remove('is-found')
  row.getBoundingClientRect()
  row.classList.add('is-found')
  function done(event: AnimationEvent) {
    if (event.target !== row) return
    row.classList.remove('is-found')
    row.removeEventListener('animationend', done)
  }
  row.addEventListener('animationend', done)
}

export function useTaskFocus(): FocusTask {
  const pending = useRef<PendingFocus | null>(null)
  const reduceMotion = useReducedMotion() === true

  function run(request: FocusRequest, reveal: boolean): boolean {
    const row = findTaskRow(request.id, request.section)
    if (row === null) return false
    row.focus({ preventScroll: reveal })
    if (reveal) {
      row.scrollIntoView({ block: 'nearest', behavior: reduceMotion ? 'auto' : 'smooth' })
      flash(row)
    }
    return true
  }

  useEffect(() => {
    const waiting = pending.current
    if (waiting === null) return
    const active = document.activeElement
    const moved = active !== null && active !== document.body && active !== waiting.from
    if (moved || Date.now() > waiting.expires || run(waiting.request, waiting.reveal)) pending.current = null
  })

  return (request, reveal = false) => {
    pending.current = run(request, reveal)
      ? null
      : { request, reveal, from: document.activeElement, expires: Date.now() + PENDING_MS }
  }
}
