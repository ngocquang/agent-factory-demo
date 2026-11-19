import type { Workspace } from './types.ts'

export type KeyValueStore = Pick<Storage, 'getItem' | 'setItem'>

export const WORKSPACE_KEY = 'so-muc.workspace'
export const BACKUP_KEY = 'so-muc.workspace.corrupt'

export type Loaded = {
  readonly workspace: Workspace
  readonly notice: 'none' | 'corrupt'
}

export function loadWorkspace(store: KeyValueStore): Loaded {
  throw new Error('not implemented: empty store starts empty, text that does not parse is copied to BACKUP_KEY')
}

export function saveWorkspace(store: KeyValueStore, workspace: Workspace): boolean {
  throw new Error('not implemented: false when the write throws')
}

export function decodeWorkspace(text: string | null): Workspace | null {
  throw new Error('not implemented: JSON text to Workspace, null when it does not parse')
}
