type Brand<Value, Name extends string> = Value & { readonly __brand: Name }

export type TaskId = Brand<string, 'TaskId'>
export type ListId = Brand<string, 'ListId'>
export type TaskTitle = Brand<string, 'TaskTitle'>
export type ListName = Brand<string, 'ListName'>
export type LocalDate = Brand<string, 'LocalDate'>

export const PRIORITIES = ['none', 'low', 'medium', 'high'] as const
export type Priority = (typeof PRIORITIES)[number]

export type Task = {
  readonly id: TaskId
  readonly title: TaskTitle
  readonly completedAt: number | null
  readonly priority: Priority
  readonly due: LocalDate | null
  readonly createdAt: number
}

export type TaskList = {
  readonly id: ListId
  readonly name: ListName
  readonly tasks: readonly Task[]
}

export type Workspace = {
  readonly version: 1
  readonly lists: readonly [TaskList, ...TaskList[]]
  readonly soundOn: boolean
}

export type RemovedTask = {
  readonly task: Task
  readonly index: number
  readonly afterId: TaskId | null
}

export type Action =
  | { type: 'task/added'; listId: ListId; id: TaskId; title: TaskTitle; at: number }
  | { type: 'task/renamed'; taskId: TaskId; title: TaskTitle }
  | { type: 'task/completed'; taskId: TaskId; at: number }
  | { type: 'task/reopened'; taskId: TaskId }
  | { type: 'task/prioritySet'; taskId: TaskId; priority: Priority }
  | { type: 'task/dueSet'; taskId: TaskId; due: LocalDate | null }
  | { type: 'task/moved'; taskId: TaskId; toListId: ListId }
  | { type: 'task/deleted'; taskId: TaskId }
  | { type: 'tasks/reordered'; listId: ListId; openIds: readonly TaskId[] }
  | { type: 'tasks/doneCleared'; listId: ListId }
  | { type: 'tasks/restored'; listId: ListId; entries: readonly RemovedTask[] }
  | { type: 'list/added'; id: ListId; name: ListName }
  | { type: 'list/renamed'; listId: ListId; name: ListName }
  | { type: 'list/deleted'; listId: ListId }
  | { type: 'list/restored'; list: TaskList; index: number }
  | { type: 'sound/set'; on: boolean }
  | { type: 'workspace/replaced'; workspace: Workspace }

export type DeleteTarget =
  | { kind: 'task'; taskId: TaskId }
  | { kind: 'done'; listId: ListId }
  | { kind: 'list'; listId: ListId }

export type DeletePlan = {
  readonly apply: Action
  readonly undo: Action
  readonly count: number
}
