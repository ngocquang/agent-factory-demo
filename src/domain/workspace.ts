import type {
  Action,
  DeletePlan,
  DeleteTarget,
  ListId,
  Task,
  TaskId,
  TaskList,
  Workspace,
} from './types.ts'

export function emptyWorkspace(listId: ListId): Workspace {
  throw new Error('not implemented: one empty list named "Việc của tôi", sound off')
}

export function workspaceReducer(workspace: Workspace, action: Action): Workspace {
  throw new Error('not implemented: an action on a missing task or list returns the same workspace')
}

export function openTasks(list: TaskList): readonly Task[] {
  throw new Error('not implemented: open tasks in manual order')
}

export function doneTasks(list: TaskList): readonly Task[] {
  throw new Error('not implemented: done tasks, latest completion first')
}

export function findTask(
  workspace: Workspace,
  taskId: TaskId,
): { list: TaskList; task: Task } | null {
  throw new Error('not implemented')
}

export function completesList(list: TaskList, taskId: TaskId): boolean {
  throw new Error('not implemented: true when taskId is the only open task of the list')
}

export function shiftedOpenIds(list: TaskList, taskId: TaskId, delta: -1 | 1): TaskId[] {
  throw new Error('not implemented: open ids with taskId moved one step, unchanged at an edge')
}

export function planDelete(workspace: Workspace, target: DeleteTarget): DeletePlan | null {
  throw new Error('not implemented: null when nothing would be deleted or the list is the last one')
}

export function activeListOf(workspace: Workspace, wanted: ListId | null): ListId {
  throw new Error('not implemented: wanted when it exists, else the first list')
}
