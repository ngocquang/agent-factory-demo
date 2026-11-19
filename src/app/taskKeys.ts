import type { Priority, Task, TaskId, TaskList } from '../domain/types.ts'
import { PRIORITIES } from '../domain/types.ts'
import { doneTasks, openTasks } from '../domain/workspace.ts'
import type { Filter } from './page.ts'

export type TaskSection = 'open' | 'done'

export type FocusRequest = {
  readonly id: TaskId
  readonly section: TaskSection | null
}

function isShown(done: boolean, filter: Filter, doneOpen: boolean): boolean {
  return done ? filter !== 'open' && (doneOpen || filter === 'done') : filter !== 'done'
}

export function visibleTaskIds(list: TaskList, filter: Filter, doneOpen: boolean): TaskId[] {
  const open = isShown(false, filter, doneOpen) ? openTasks(list) : []
  const done = isShown(true, filter, doneOpen) ? doneTasks(list) : []
  return [...open, ...done].map((task) => task.id)
}

export function nextFocus(ids: readonly TaskId[], current: string | null, delta: -1 | 1): TaskId | null {
  if (ids.length === 0) return null
  const from = current === null ? -1 : ids.findIndex((id) => id === current)
  if (from === -1) return delta === 1 ? ids[0] : ids[ids.length - 1]
  return ids[Math.min(Math.max(from + delta, 0), ids.length - 1)]
}

export function focusAfterDelete(ids: readonly TaskId[], deletedId: string): TaskId | null {
  const index = ids.findIndex((id) => id === deletedId)
  if (index === -1) return null
  return ids[index + 1] ?? ids[index - 1] ?? null
}

export function toggleFocusRequest(
  ids: readonly TaskId[],
  task: Task,
  filter: Filter,
  doneOpen: boolean,
): FocusRequest | null {
  const done = task.completedAt !== null
  if (isShown(!done, filter, doneOpen)) return { id: task.id, section: done ? 'open' : 'done' }
  const id = focusAfterDelete(ids, task.id)
  return id === null ? null : { id, section: null }
}

export function nextPriority(priority: Priority): Priority {
  return PRIORITIES[(PRIORITIES.indexOf(priority) + 1) % PRIORITIES.length]
}

export function canShift(state: { readonly done: boolean; readonly searching: boolean; readonly filter: Filter }): boolean {
  return !state.done && !state.searching && state.filter !== 'done'
}

export function revealFor(
  task: Task,
  filter: Filter,
  doneOpen: boolean,
): { readonly filter: Filter; readonly doneOpen: boolean } {
  const done = task.completedAt !== null
  if (isShown(done, filter, doneOpen)) return { filter, doneOpen }
  return { filter: 'all', doneOpen: done || doneOpen }
}
