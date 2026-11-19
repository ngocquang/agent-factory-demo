import { describe, expect, it } from 'vitest'
import { createSaveStatus } from './saveStatus.ts'

describe('createSaveStatus', () => {
  it('raises the failed flag once when a write fails and clears it when a later write succeeds', () => {
    const status = createSaveStatus()
    const seen: boolean[] = []
    status.subscribe(() => seen.push(status.failed()))

    expect(status.failed()).toBe(false)
    status.report(false)
    status.report(false)
    status.report(true)

    expect(seen).toEqual([true, false])
    expect(status.failed()).toBe(false)
  })

  it('stops calling a listener after it unsubscribes', () => {
    const status = createSaveStatus()
    let calls = 0
    const unsubscribe = status.subscribe(() => {
      calls += 1
    })
    unsubscribe()
    status.report(false)

    expect(calls).toBe(0)
  })
})
