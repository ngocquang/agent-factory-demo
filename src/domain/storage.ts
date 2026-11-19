import { newListId } from './ids.ts'
import { parseWorkspace } from './parse.ts'
import type { Workspace } from './types.ts'
import { emptyWorkspace } from './workspace.ts'

export type KeyValueStore = Pick<Storage, 'getItem' | 'setItem'>

export const WORKSPACE_KEY = 'so-muc.workspace'
export const BACKUP_KEY = 'so-muc.workspace.corrupt'

export type Loaded = {
  readonly workspace: Workspace
  readonly notice: 'none' | 'corrupt'
}

function write(store: KeyValueStore, key: string, value: string): boolean {
  try {
    store.setItem(key, value)
    return true
  } catch {
    return false
  }
}

function read(store: KeyValueStore): string | null {
  try {
    return store.getItem(WORKSPACE_KEY)
  } catch {
    return null
  }
}

export function decodeWorkspace(text: string | null): Workspace | null {
  if (text === null) return null
  try {
    const value: unknown = JSON.parse(text)
    return parseWorkspace(value)
  } catch {
    return null
  }
}

export function loadWorkspace(store: KeyValueStore): Loaded {
  const text = read(store)
  const workspace = decodeWorkspace(text)
  if (workspace !== null) return { workspace, notice: 'none' }
  const fresh = emptyWorkspace(newListId())
  if (text === null) return { workspace: fresh, notice: 'none' }
  write(store, BACKUP_KEY, text)
  return { workspace: fresh, notice: 'corrupt' }
}

export function saveWorkspace(store: KeyValueStore, workspace: Workspace): boolean {
  return write(store, WORKSPACE_KEY, JSON.stringify(workspace))
}
