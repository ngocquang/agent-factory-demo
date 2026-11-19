import type { Task, TaskList, Workspace } from './types.ts'

export type SearchGroup = { readonly list: TaskList; readonly tasks: readonly Task[] }

export function foldText(text: string): string {
  throw new Error('not implemented: lower case, no diacritics, đ becomes d')
}

export function searchTasks(workspace: Workspace, query: string): SearchGroup[] {
  throw new Error('not implemented: folded substring match on the title, lists without a match are left out')
}
