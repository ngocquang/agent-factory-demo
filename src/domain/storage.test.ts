import { describe, expect, it } from 'vitest'
import { parseWorkspace } from './parse.ts'
import { BACKUP_KEY, WORKSPACE_KEY, decodeWorkspace, loadWorkspace, saveWorkspace } from './storage.ts'
import type { Workspace } from './types.ts'

function memoryStore(entries: Record<string, string> = {}) {
  const data = new Map(Object.entries(entries))
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => {
      data.set(key, value)
    },
  }
}

const document = {
  version: 1,
  soundOn: true,
  lists: [
    {
      id: 'l1',
      name: 'Nhà',
      tasks: [{ id: 't1', title: 'Mua sữa', completedAt: 9, priority: 'low', due: '2026-11-20', createdAt: 1 }],
    },
  ],
}

function saved(): Workspace {
  const parsed = parseWorkspace(structuredClone(document))
  if (parsed === null) throw new Error('invalid workspace in test')
  return parsed
}

const summary = (workspace: Workspace) => workspace.lists.map((list) => [list.name, list.tasks.length])

describe('loadWorkspace', () => {
  it('starts with one empty list when the store is empty', () => {
    const loaded = loadWorkspace(memoryStore())
    expect(summary(loaded.workspace)).toEqual([['Việc của tôi', 0]])
    expect(loaded.notice).toBe('none')
  })

  it('loads what saveWorkspace wrote', () => {
    const store = memoryStore()
    expect(saveWorkspace(store, saved())).toBe(true)
    expect(loadWorkspace(store)).toEqual({ workspace: document, notice: 'none' })
  })

  it.each([
    ['text that is not JSON', '{"version":1,'],
    ['JSON with the wrong shape', '{"version":2}'],
  ])('copies %s to the backup key and starts empty', (_name, text) => {
    const store = memoryStore({ [WORKSPACE_KEY]: text })
    const loaded = loadWorkspace(store)
    expect(loaded.notice).toBe('corrupt')
    expect(summary(loaded.workspace)).toEqual([['Việc của tôi', 0]])
    expect(store.getItem(BACKUP_KEY)).toBe(text)
  })

  it('starts empty when the store cannot be read', () => {
    const loaded = loadWorkspace({
      getItem: () => {
        throw new Error('storage is disabled')
      },
      setItem: () => {},
    })
    expect(summary(loaded.workspace)).toEqual([['Việc của tôi', 0]])
  })

  it('reports corrupt text even when the backup write fails', () => {
    const loaded = loadWorkspace({
      getItem: (key) => (key === WORKSPACE_KEY ? 'not json' : null),
      setItem: () => {
        throw new Error('quota')
      },
    })
    expect(loaded.notice).toBe('corrupt')
    expect(summary(loaded.workspace)).toEqual([['Việc của tôi', 0]])
  })
})

describe('saveWorkspace', () => {
  it('returns false when the write throws, and true when the write works', () => {
    const failing = {
      getItem: () => null,
      setItem: () => {
        throw new Error('quota')
      },
    }
    expect(saveWorkspace(failing, saved())).toBe(false)
    expect(saveWorkspace(memoryStore(), saved())).toBe(true)
  })
})

describe('decodeWorkspace', () => {
  it('decodes the text that another tab wrote', () => {
    const store = memoryStore()
    saveWorkspace(store, saved())
    expect(decodeWorkspace(store.getItem(WORKSPACE_KEY))).toEqual(document)
  })

  it('returns null for missing or invalid text', () => {
    expect(decodeWorkspace(null)).toBeNull()
    expect(decodeWorkspace('nope')).toBeNull()
    expect(decodeWorkspace('{"version":2}')).toBeNull()
  })
})
