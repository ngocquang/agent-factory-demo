import { describe, expect, it } from 'vitest'
import { parseLocalDate } from './dates.ts'
import { parseListName, parseTaskTitle } from './parse.ts'
import type { Action, DeleteTarget, ListId, TaskId, TaskList, Workspace } from './types.ts'
import {
  activeListOf,
  completesList,
  doneTasks,
  emptyWorkspace,
  findTask,
  openTasks,
  planDelete,
  shiftedOpenIds,
  workspaceReducer,
} from './workspace.ts'

const L1 = 'l1' as ListId
const L2 = 'l2' as ListId
const L3 = 'l3' as ListId
const tid = (id: string) => id as TaskId

function title(text: string) {
  const parsed = parseTaskTitle(text)
  if (parsed === null) throw new Error('invalid title in test: ' + text)
  return parsed
}

function listName(text: string) {
  const parsed = parseListName(text)
  if (parsed === null) throw new Error('invalid list name in test: ' + text)
  return parsed
}

const add = (id: string, listId: ListId = L1, at = 0): Action => ({
  type: 'task/added',
  listId,
  id: tid(id),
  title: title(id),
  at,
})
const addList = (id: ListId): Action => ({ type: 'list/added', id, name: listName(id) })
const complete = (id: string, at = 1): Action => ({ type: 'task/completed', taskId: tid(id), at })
const reopen = (id: string): Action => ({ type: 'task/reopened', taskId: tid(id) })

function build(...actions: Action[]): Workspace {
  return actions.reduce(workspaceReducer, emptyWorkspace(L1))
}

function listOf(workspace: Workspace, listId: ListId): TaskList {
  const list = workspace.lists.find((candidate) => candidate.id === listId)
  if (list === undefined) throw new Error('no list in test: ' + listId)
  return list
}

function plan(workspace: Workspace, target: DeleteTarget) {
  const result = planDelete(workspace, target)
  if (result === null) throw new Error('expected a delete plan')
  return result
}

const ids = (tasks: readonly { id: TaskId }[]) => tasks.map((task) => task.id)
const openIds = (workspace: Workspace, listId: ListId = L1) => ids(openTasks(listOf(workspace, listId)))
const doneIds = (workspace: Workspace, listId: ListId = L1) => ids(doneTasks(listOf(workspace, listId)))
const allIds = (workspace: Workspace, listId: ListId = L1) => ids(listOf(workspace, listId).tasks)

describe('first run', () => {
  it('starts with one empty list named "Việc của tôi" and sound off', () => {
    const workspace = emptyWorkspace(L1)
    expect(workspace.lists.map((list) => [list.id, list.name, list.tasks.length])).toEqual([
      ['l1', 'Việc của tôi', 0],
    ])
    expect(workspace.soundOn).toBe(false)
  })
})

describe('tasks', () => {
  it('puts a new task at the top of its list', () => {
    expect(openIds(build(add('a'), add('b')))).toEqual(['b', 'a'])
  })

  it('adds a task once when the same action runs twice', () => {
    expect(allIds(build(add('a'), add('a')))).toEqual(['a'])
  })

  it('edits only the target task', () => {
    const due = parseLocalDate('2026-11-20')
    const workspace = build(
      add('a', L1, 100),
      add('b', L1, 200),
      { type: 'task/renamed', taskId: tid('a'), title: title('Mua sữa') },
      { type: 'task/prioritySet', taskId: tid('a'), priority: 'high' },
      { type: 'task/dueSet', taskId: tid('a'), due },
    )
    expect(findTask(workspace, tid('a'))?.task).toEqual({
      id: 'a',
      title: 'Mua sữa',
      completedAt: null,
      priority: 'high',
      due: '2026-11-20',
      createdAt: 100,
    })
    expect(findTask(workspace, tid('b'))?.task).toEqual({
      id: 'b',
      title: 'b',
      completedAt: null,
      priority: 'none',
      due: null,
      createdAt: 200,
    })
  })

  it('returns the same workspace for an action on a missing task', () => {
    const workspace = build(add('a'))
    expect(workspaceReducer(workspace, { type: 'task/deleted', taskId: tid('gone') })).toBe(workspace)
    expect(workspaceReducer(workspace, { type: 'task/deleted', taskId: tid('a') })).not.toBe(workspace)
  })

  it('finds a task with its list, and finds nothing for an unknown id', () => {
    const workspace = build(addList(L2), add('x', L2))
    expect(findTask(workspace, tid('x'))?.list.id).toBe('l2')
    expect(findTask(workspace, tid('gone'))).toBeNull()
  })

  it('moves a task to the top of another list', () => {
    const workspace = build(addList(L2), add('a'), add('b'), add('x', L2), {
      type: 'task/moved',
      taskId: tid('a'),
      toListId: L2,
    })
    expect(allIds(workspace, L1)).toEqual(['b'])
    expect(allIds(workspace, L2)).toEqual(['a', 'x'])
  })
})

describe('done group', () => {
  it('moves a completed task from the open tasks to the done group', () => {
    const workspace = build(add('a'), add('b'), complete('a'))
    expect(openIds(workspace)).toEqual(['b'])
    expect(doneIds(workspace)).toEqual(['a'])
  })

  it('returns a reopened task to its manual position', () => {
    const workspace = build(add('a'), add('b'), add('c'), complete('b'), reopen('b'))
    expect(openIds(workspace)).toEqual(['c', 'b', 'a'])
    expect(doneIds(workspace)).toEqual([])
  })

  it('lists the latest completion first', () => {
    const workspace = build(add('a'), add('b'), add('c'), complete('a', 10), complete('c', 30), complete('b', 20))
    expect(doneIds(workspace)).toEqual(['c', 'b', 'a'])
  })

  it('keeps the first completion time when a done task is completed again', () => {
    const workspace = build(add('a'), complete('a', 5), complete('a', 9))
    expect(findTask(workspace, tid('a'))?.task.completedAt).toBe(5)
  })

  it('reports that a task completes the list only when it is the last open task', () => {
    const two = build(add('a'), add('b'))
    expect(completesList(listOf(two, L1), tid('a'))).toBe(false)
    const one = workspaceReducer(two, complete('b'))
    expect(completesList(listOf(one, L1), tid('a'))).toBe(true)
    expect(completesList(listOf(one, L1), tid('b'))).toBe(false)
  })
})

describe('manual order', () => {
  it('reorders the open tasks', () => {
    const workspace = build(add('a'), add('b'), add('c'), {
      type: 'tasks/reordered',
      listId: L1,
      openIds: [tid('a'), tid('c'), tid('b')],
    })
    expect(openIds(workspace)).toEqual(['a', 'c', 'b'])
  })

  it('keeps the slot of a done task when the open tasks are reordered', () => {
    const workspace = build(
      add('a'),
      add('b'),
      add('c'),
      complete('b'),
      { type: 'tasks/reordered', listId: L1, openIds: [tid('a'), tid('c')] },
      reopen('b'),
    )
    expect(openIds(workspace)).toEqual(['a', 'b', 'c'])
  })

  it('ignores unknown ids and keeps open tasks that the new order leaves out', () => {
    const workspace = build(add('a'), add('b'), add('c'), {
      type: 'tasks/reordered',
      listId: L1,
      openIds: [tid('a'), tid('gone')],
    })
    expect(openIds(workspace)).toEqual(['a', 'c', 'b'])
  })

  it('shifts a task one step and leaves the order unchanged at an edge', () => {
    const list = listOf(build(add('a'), add('b'), add('c')), L1)
    expect(shiftedOpenIds(list, tid('b'), -1)).toEqual(['b', 'c', 'a'])
    expect(shiftedOpenIds(list, tid('b'), 1)).toEqual(['c', 'a', 'b'])
    expect(shiftedOpenIds(list, tid('c'), -1)).toEqual(['c', 'b', 'a'])
    expect(shiftedOpenIds(list, tid('a'), 1)).toEqual(['c', 'b', 'a'])
  })
})

describe('delete and undo', () => {
  it('puts a deleted task back at its position', () => {
    const before = build(add('a'), add('b'), add('c'))
    const deletion = plan(before, { kind: 'task', taskId: tid('b') })
    const deleted = workspaceReducer(before, deletion.apply)
    expect(deletion.count).toBe(1)
    expect(openIds(deleted)).toEqual(['c', 'a'])
    expect(openIds(workspaceReducer(deleted, deletion.undo))).toEqual(['c', 'b', 'a'])
  })

  it('keeps a change made after the delete when undo runs', () => {
    const before = build(add('a'), add('b'), add('c'))
    const deletion = plan(before, { kind: 'task', taskId: tid('b') })
    const changed = [deletion.apply, add('d'), deletion.undo].reduce(workspaceReducer, before)
    expect(openIds(changed)).toEqual(['d', 'c', 'b', 'a'])
  })

  it('restores a task once when undo runs twice', () => {
    const before = build(add('a'), add('b'))
    const deletion = plan(before, { kind: 'task', taskId: tid('a') })
    const restored = [deletion.apply, deletion.undo, deletion.undo].reduce(workspaceReducer, before)
    expect(allIds(restored)).toEqual(['b', 'a'])
  })

  it('puts a restored task in the first list when its list is gone', () => {
    const before = build(addList(L2), add('x', L2))
    const taskDeletion = plan(before, { kind: 'task', taskId: tid('x') })
    const withoutTask = workspaceReducer(before, taskDeletion.apply)
    const listDeletion = plan(withoutTask, { kind: 'list', listId: L2 })
    const restored = [listDeletion.apply, taskDeletion.undo].reduce(workspaceReducer, withoutTask)
    expect(restored.lists.map((list) => list.id)).toEqual(['l1'])
    expect(allIds(restored, L1)).toEqual(['x'])
  })

  it('clears the done tasks and restores each one at its position with its completion time', () => {
    const before = build(add('a'), add('b'), add('c'), complete('c', 5), complete('a', 7))
    const deletion = plan(before, { kind: 'done', listId: L1 })
    const cleared = workspaceReducer(before, deletion.apply)
    expect(deletion.count).toBe(2)
    expect(allIds(cleared)).toEqual(['b'])
    const restored = workspaceReducer(cleared, deletion.undo)
    expect(allIds(restored)).toEqual(['c', 'b', 'a'])
    expect(findTask(restored, tid('c'))?.task.completedAt).toBe(5)
  })

  it('plans nothing when the list has no done task, and plans a delete once one exists', () => {
    const open = build(add('a'))
    expect(planDelete(open, { kind: 'done', listId: L1 })).toBeNull()
    expect(planDelete(workspaceReducer(open, complete('a')), { kind: 'done', listId: L1 })?.count).toBe(1)
  })
})

describe('lists', () => {
  it('adds a list at the end, once', () => {
    const workspace = build(addList(L2), addList(L3), addList(L2))
    expect(workspace.lists.map((list) => list.id)).toEqual(['l1', 'l2', 'l3'])
  })

  it('renames a list', () => {
    const workspace = build({ type: 'list/renamed', listId: L1, name: listName('Công việc') })
    expect(listOf(workspace, L1).name).toBe('Công việc')
  })

  it('deletes a list with its tasks and restores the list at its index', () => {
    const before = build(addList(L2), addList(L3), add('x', L2), add('y', L2))
    const deletion = plan(before, { kind: 'list', listId: L2 })
    const deleted = workspaceReducer(before, deletion.apply)
    expect(deletion.count).toBe(2)
    expect(deleted.lists.map((list) => list.id)).toEqual(['l1', 'l3'])
    expect(findTask(deleted, tid('x'))).toBeNull()
    const restored = workspaceReducer(deleted, deletion.undo)
    expect(restored.lists.map((list) => list.id)).toEqual(['l1', 'l2', 'l3'])
    expect(allIds(restored, L2)).toEqual(['y', 'x'])
  })

  it('keeps the last list', () => {
    const workspace = build(add('a'))
    expect(planDelete(workspace, { kind: 'list', listId: L1 })).toBeNull()
    expect(workspaceReducer(workspace, { type: 'list/deleted', listId: L1 })).toBe(workspace)
    const two = workspaceReducer(workspace, addList(L2))
    expect(workspaceReducer(two, { type: 'list/deleted', listId: L1 }).lists.map((list) => list.id)).toEqual(['l2'])
  })

  it('resolves the active list to the first list when the wanted list is gone', () => {
    const workspace = build(addList(L2))
    expect(activeListOf(workspace, L2)).toBe('l2')
    expect(activeListOf(workspace, L3)).toBe('l1')
    expect(activeListOf(workspace, null)).toBe('l1')
  })
})

describe('workspace', () => {
  it('stores the sound preference', () => {
    expect(build({ type: 'sound/set', on: true }).soundOn).toBe(true)
  })

  it('takes the workspace of another tab as it is', () => {
    const other = build(add('z'))
    expect(workspaceReducer(build(add('a')), { type: 'workspace/replaced', workspace: other })).toBe(other)
  })
})
