import type { KeyValueStore } from '../domain/storage.ts'

const unavailable: KeyValueStore = {
  getItem: () => null,
  setItem: () => {
    throw new Error('the browser storage is unavailable')
  },
}

function storageOf(pick: () => Storage): KeyValueStore {
  try {
    return pick()
  } catch {
    return unavailable
  }
}

export const localStore = storageOf(() => window.localStorage)
export const tabStore = storageOf(() => window.sessionStorage)

export function readText(store: KeyValueStore, key: string): string | null {
  try {
    return store.getItem(key)
  } catch {
    return null
  }
}

export function writeText(store: KeyValueStore, key: string, value: string): boolean {
  try {
    store.setItem(key, value)
    return true
  } catch {
    return false
  }
}
