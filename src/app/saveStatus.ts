export type SaveStatus = {
  readonly subscribe: (listener: () => void) => () => void
  readonly failed: () => boolean
  readonly report: (saved: boolean) => void
}

export function createSaveStatus(): SaveStatus {
  let failed = false
  const listeners = new Set<() => void>()
  return {
    subscribe: (listener) => {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
    failed: () => failed,
    report: (saved) => {
      if (failed === !saved) return
      failed = !saved
      for (const listener of listeners) listener()
    },
  }
}
