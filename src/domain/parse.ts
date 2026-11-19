import type { ListName, TaskTitle, Workspace } from './types.ts'

export const TASK_TITLE_MAX = 200
export const LIST_NAME_MAX = 40

export function parseTaskTitle(raw: string): TaskTitle | null {
  throw new Error('not implemented: NFC, collapse whitespace, trim, cut to TASK_TITLE_MAX, null when empty')
}

export function parseListName(raw: string): ListName | null {
  throw new Error('not implemented: same rules as parseTaskTitle with LIST_NAME_MAX')
}

export function parseWorkspace(raw: unknown): Workspace | null {
  throw new Error('not implemented: strict parse of a version 1 document, null when one rule breaks')
}
