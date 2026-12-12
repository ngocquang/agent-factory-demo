import { describe, expect, it } from 'vitest'
import type { KeyValueStore } from '../domain/storage.ts'
import { localStore, readText, writeText } from './browserStorage.ts'

const broken: KeyValueStore = {
  getItem: () => {
    throw new Error('the storage is blocked')
  },
  setItem: () => {
    throw new Error('the quota is full')
  },
}

describe('browser storage boundary', () => {
  it('reports a failed write as false instead of throwing', () => {
    expect(writeText(broken, 'key', 'value')).toBe(false)
  })

  it('reads nothing from a store that throws', () => {
    expect(readText(broken, 'key')).toBe(null)
  })

  it('falls back to an empty store that refuses writes when there is no window', () => {
    expect(readText(localStore, 'so-muc.workspace')).toBe(null)
    expect(writeText(localStore, 'so-muc.workspace', '{}')).toBe(false)
  })
})
