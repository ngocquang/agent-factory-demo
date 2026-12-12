import type { Task, TaskList, Workspace } from './types.ts'

export type SearchGroup = { readonly list: TaskList; readonly tasks: readonly Task[] }

export function foldText(text: string): string {
  return text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g, 'd')
}

export function searchTasks(workspace: Workspace, query: string): SearchGroup[] {
  const needle = foldText(query).trim()
  if (needle === '') return []
  return workspace.lists
    .map((list) => ({ list, tasks: list.tasks.filter((task) => foldText(task.title).includes(needle)) }))
    .filter((group) => group.tasks.length > 0)
}
