import { parseListName } from './parse.ts'
import type {
  Action,
  DeletePlan,
  DeleteTarget,
  ListId,
  RemovedTask,
  Task,
  TaskId,
  TaskList,
  Workspace,
} from './types.ts'

type Of<Type extends Action['type']> = Extract<Action, { type: Type }>
type DoneTask = Task & { readonly completedAt: number }

function isOpen(task: Task): boolean {
  return task.completedAt === null
}

function isDone(task: Task): task is DoneTask {
  return task.completedAt !== null
}

export function emptyWorkspace(listId: ListId): Workspace {
  const name = parseListName('Việc của tôi')
  if (name === null) throw new Error('the default list name is invalid')
  return { version: 1, lists: [{ id: listId, name, tasks: [] }], soundOn: false }
}

export function openTasks(list: TaskList): readonly Task[] {
  return list.tasks.filter(isOpen)
}

export function doneTasks(list: TaskList): readonly Task[] {
  return list.tasks.filter(isDone).toSorted((a, b) => b.completedAt - a.completedAt)
}

export function findTask(
  workspace: Workspace,
  taskId: TaskId,
): { list: TaskList; task: Task } | null {
  for (const list of workspace.lists) {
    const task = list.tasks.find((candidate) => candidate.id === taskId)
    if (task !== undefined) return { list, task }
  }
  return null
}

export function completesList(list: TaskList, taskId: TaskId): boolean {
  const open = openTasks(list)
  return open.length === 1 && open[0].id === taskId
}

export function shiftedOpenIds(list: TaskList, taskId: TaskId, delta: -1 | 1): TaskId[] {
  const ids = openTasks(list).map((task) => task.id)
  const from = ids.indexOf(taskId)
  const to = from + delta
  if (from === -1 || to < 0 || to >= ids.length) return ids
  return ids.toSpliced(from, 1).toSpliced(to, 0, taskId)
}

export function activeListOf(workspace: Workspace, wanted: ListId | null): ListId {
  return wanted !== null && workspace.lists.some((list) => list.id === wanted)
    ? wanted
    : workspace.lists[0].id
}

function removedEntry(list: TaskList, index: number): RemovedTask {
  return { task: list.tasks[index], index, afterId: index === 0 ? null : list.tasks[index - 1].id }
}

export function planDelete(workspace: Workspace, target: DeleteTarget): DeletePlan | null {
  switch (target.kind) {
    case 'task': {
      const found = findTask(workspace, target.taskId)
      if (found === null) return null
      const entry = removedEntry(found.list, found.list.tasks.indexOf(found.task))
      return {
        apply: { type: 'task/deleted', taskId: target.taskId },
        undo: { type: 'tasks/restored', listId: found.list.id, entries: [entry] },
        count: 1,
      }
    }
    case 'done': {
      const list = workspace.lists.find((candidate) => candidate.id === target.listId)
      if (list === undefined) return null
      const entries = list.tasks.flatMap((task, index) => (isDone(task) ? [removedEntry(list, index)] : []))
      if (entries.length === 0) return null
      return {
        apply: { type: 'tasks/doneCleared', listId: list.id },
        undo: { type: 'tasks/restored', listId: list.id, entries },
        count: entries.length,
      }
    }
    case 'list': {
      const index = workspace.lists.findIndex((candidate) => candidate.id === target.listId)
      if (index === -1 || workspace.lists.length === 1) return null
      const list = workspace.lists[index]
      return {
        apply: { type: 'list/deleted', listId: list.id },
        undo: { type: 'list/restored', list, index },
        count: list.tasks.length,
      }
    }
    default: {
      const exhaustive: never = target
      return exhaustive
    }
  }
}

function withLists(workspace: Workspace, lists: readonly TaskList[]): Workspace {
  const [head, ...rest] = lists
  return head === undefined ? workspace : { ...workspace, lists: [head, ...rest] }
}

function mapLists(workspace: Workspace, update: (list: TaskList) => TaskList): Workspace {
  const [head, ...rest] = workspace.lists
  const nextHead = update(head)
  const nextRest = rest.map((list) => update(list))
  const unchanged = nextHead === head && nextRest.every((list, index) => list === rest[index])
  return unchanged ? workspace : { ...workspace, lists: [nextHead, ...nextRest] }
}

function withField<Key extends keyof Task>(task: Task, key: Key, value: Task[Key]): Task {
  return task[key] === value ? task : { ...task, [key]: value }
}

function updateTask(workspace: Workspace, taskId: TaskId, change: (task: Task) => Task): Workspace {
  return mapLists(workspace, (list) => {
    const index = list.tasks.findIndex((task) => task.id === taskId)
    if (index === -1) return list
    const task = list.tasks[index]
    const next = change(task)
    return next === task ? list : { ...list, tasks: list.tasks.with(index, next) }
  })
}

function removeTask(list: TaskList, taskId: TaskId): TaskList {
  const tasks = list.tasks.filter((task) => task.id !== taskId)
  return tasks.length === list.tasks.length ? list : { ...list, tasks }
}

function addTask(workspace: Workspace, action: Of<'task/added'>): Workspace {
  if (findTask(workspace, action.id) !== null) return workspace
  const task: Task = {
    id: action.id,
    title: action.title,
    completedAt: null,
    priority: 'none',
    due: null,
    createdAt: action.at,
  }
  return mapLists(workspace, (list) =>
    list.id === action.listId ? { ...list, tasks: [task, ...list.tasks] } : list,
  )
}

function moveTask(workspace: Workspace, action: Of<'task/moved'>): Workspace {
  const found = findTask(workspace, action.taskId)
  if (found === null || found.list.id === action.toListId) return workspace
  if (!workspace.lists.some((list) => list.id === action.toListId)) return workspace
  return mapLists(workspace, (list) =>
    list.id === action.toListId
      ? { ...list, tasks: [found.task, ...list.tasks] }
      : removeTask(list, action.taskId),
  )
}

function reorderOpen(list: TaskList, openIds: readonly TaskId[]): TaskList {
  const open = openTasks(list)
  const requested = [...new Set(openIds)].flatMap((id) => open.filter((task) => task.id === id))
  const queue = [...requested, ...open.filter((task) => !requested.includes(task))]
  let slot = 0
  const tasks = list.tasks.map((task) => (isOpen(task) ? queue[slot++] : task))
  return tasks.every((task, index) => task === list.tasks[index]) ? list : { ...list, tasks }
}

function clearDone(list: TaskList): TaskList {
  const tasks = list.tasks.filter(isOpen)
  return tasks.length === list.tasks.length ? list : { ...list, tasks }
}

function restoreTask(workspace: Workspace, listId: ListId, entry: RemovedTask): Workspace {
  if (findTask(workspace, entry.task.id) !== null) return workspace
  const targetId = activeListOf(workspace, listId)
  return mapLists(workspace, (list) => {
    if (list.id !== targetId) return list
    const after = list.tasks.findIndex((task) => task.id === entry.afterId)
    const at = after === -1 ? Math.min(entry.index, list.tasks.length) : after + 1
    return { ...list, tasks: list.tasks.toSpliced(at, 0, entry.task) }
  })
}

function restoreTasks(workspace: Workspace, action: Of<'tasks/restored'>): Workspace {
  return action.entries
    .toSorted((a, b) => a.index - b.index)
    .reduce((current, entry) => restoreTask(current, action.listId, entry), workspace)
}

function addList(workspace: Workspace, action: Of<'list/added'>): Workspace {
  if (workspace.lists.some((list) => list.id === action.id)) return workspace
  return withLists(workspace, [...workspace.lists, { id: action.id, name: action.name, tasks: [] }])
}

function deleteList(workspace: Workspace, listId: ListId): Workspace {
  const remaining = workspace.lists.filter((list) => list.id !== listId)
  return remaining.length === workspace.lists.length ? workspace : withLists(workspace, remaining)
}

function restoreList(workspace: Workspace, action: Of<'list/restored'>): Workspace {
  if (workspace.lists.some((list) => list.id === action.list.id)) return workspace
  const at = Math.min(action.index, workspace.lists.length)
  return withLists(workspace, workspace.lists.toSpliced(at, 0, action.list))
}

export function workspaceReducer(workspace: Workspace, action: Action): Workspace {
  switch (action.type) {
    case 'task/added':
      return addTask(workspace, action)
    case 'task/renamed':
      return updateTask(workspace, action.taskId, (task) => withField(task, 'title', action.title))
    case 'task/completed':
      return updateTask(workspace, action.taskId, (task) =>
        isOpen(task) ? withField(task, 'completedAt', action.at) : task,
      )
    case 'task/reopened':
      return updateTask(workspace, action.taskId, (task) => withField(task, 'completedAt', null))
    case 'task/prioritySet':
      return updateTask(workspace, action.taskId, (task) => withField(task, 'priority', action.priority))
    case 'task/dueSet':
      return updateTask(workspace, action.taskId, (task) => withField(task, 'due', action.due))
    case 'task/moved':
      return moveTask(workspace, action)
    case 'task/deleted':
      return mapLists(workspace, (list) => removeTask(list, action.taskId))
    case 'tasks/reordered':
      return mapLists(workspace, (list) =>
        list.id === action.listId ? reorderOpen(list, action.openIds) : list,
      )
    case 'tasks/doneCleared':
      return mapLists(workspace, (list) => (list.id === action.listId ? clearDone(list) : list))
    case 'tasks/restored':
      return restoreTasks(workspace, action)
    case 'list/added':
      return addList(workspace, action)
    case 'list/renamed':
      return mapLists(workspace, (list) =>
        list.id === action.listId && list.name !== action.name ? { ...list, name: action.name } : list,
      )
    case 'list/deleted':
      return deleteList(workspace, action.listId)
    case 'list/restored':
      return restoreList(workspace, action)
    case 'sound/set':
      return workspace.soundOn === action.on ? workspace : { ...workspace, soundOn: action.on }
    case 'workspace/replaced':
      return action.workspace
    default: {
      const exhaustive: never = action
      return exhaustive
    }
  }
}
