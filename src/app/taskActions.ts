import type { Dispatch } from 'react'
import type { Action, TaskId, TaskList } from '../domain/types.ts'

export type TaskActions = {
  readonly dispatch: Dispatch<Action>
  readonly complete: (list: TaskList, taskId: TaskId) => void
  readonly tick: () => void
  readonly remove: (taskId: TaskId) => void
  readonly startEdit: (taskId: TaskId) => void
  readonly stopEdit: (returnFocus: boolean) => void
}
