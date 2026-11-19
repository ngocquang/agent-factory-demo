import { describe, expect, it } from 'vitest'
import { parseWorkspace } from '../domain/parse.ts'
import type { Task, TaskId, TaskList } from '../domain/types.ts'
import {
  canShift,
  focusAfterDelete,
  nextFocus,
  nextPriority,
  revealFor,
  toggleFocusRequest,
  visibleTaskIds,
} from './taskKeys.ts'

function listWith(states: readonly ('open' | 'done')[]): TaskList {
  const workspace = parseWorkspace({
    version: 1,
    soundOn: false,
    lists: [
      {
        id: 'l1',
        name: 'Nhà',
        tasks: states.map((state, index) => ({
          id: `t${index}`,
          title: `Việc ${index}`,
          completedAt: state === 'done' ? index + 1 : null,
          priority: 'none',
          due: null,
          createdAt: index,
        })),
      },
    ],
  })
  if (workspace === null) throw new Error('invalid workspace in test')
  return workspace.lists[0]
}

function taskOf(list: TaskList, index: number): Task {
  return list.tasks[index]
}

function idsOf(list: TaskList, ...indices: number[]): TaskId[] {
  return indices.map((index) => list.tasks[index].id)
}

describe('visibleTaskIds', () => {
  const list = listWith(['open', 'done', 'open', 'done'])

  it('lists the open tasks, then the done tasks with the latest first', () => {
    expect(visibleTaskIds(list, 'all', true)).toEqual(['t0', 't2', 't3', 't1'])
  })

  it('leaves out the done tasks under "Đang làm" and when the done group is closed', () => {
    expect(visibleTaskIds(list, 'open', true)).toEqual(['t0', 't2'])
    expect(visibleTaskIds(list, 'all', false)).toEqual(['t0', 't2'])
  })

  it('lists only the done tasks under "Đã xong", even when the done group is closed', () => {
    expect(visibleTaskIds(list, 'done', false)).toEqual(['t3', 't1'])
  })
})

describe('nextFocus', () => {
  const ids = idsOf(listWith(['open', 'open', 'open']), 0, 1, 2)

  it('moves one task down or up', () => {
    expect(nextFocus(ids, 't0', 1)).toBe('t1')
    expect(nextFocus(ids, 't2', -1)).toBe('t1')
  })

  it('stays on the last task and on the first task at the ends', () => {
    expect(nextFocus(ids, 't2', 1)).toBe('t2')
    expect(nextFocus(ids, 't0', -1)).toBe('t0')
  })

  it('starts at the first task going down and at the last task going up when nothing has the focus', () => {
    expect(nextFocus(ids, null, 1)).toBe('t0')
    expect(nextFocus(ids, null, -1)).toBe('t2')
    expect(nextFocus(ids, 'gone', 1)).toBe('t0')
  })

  it('returns null when no task is visible', () => {
    expect(nextFocus([], null, 1)).toBeNull()
  })
})

describe('focusAfterDelete', () => {
  const ids = idsOf(listWith(['open', 'open', 'open']), 0, 1, 2)

  it('moves the focus to the next task', () => {
    expect(focusAfterDelete(ids, 't0')).toBe('t1')
    expect(focusAfterDelete(ids, 't1')).toBe('t2')
  })

  it('moves the focus to the previous task when the deleted task is the last', () => {
    expect(focusAfterDelete(ids, 't2')).toBe('t1')
  })

  it('returns null when the deleted task is the only one', () => {
    expect(focusAfterDelete(idsOf(listWith(['open']), 0), 't0')).toBeNull()
  })
})

describe('toggleFocusRequest', () => {
  const list = listWith(['open', 'open', 'done'])

  it('follows the task into the done group when the done group is shown', () => {
    expect(toggleFocusRequest(idsOf(list, 0, 1, 2), taskOf(list, 0), 'all', true)).toEqual({ id: 't0', section: 'done' })
  })

  it('follows a reopened task back to the open tasks', () => {
    expect(toggleFocusRequest(idsOf(list, 0, 1, 2), taskOf(list, 2), 'all', true)).toEqual({ id: 't2', section: 'open' })
  })

  it('moves to the next task when the completed task leaves the page', () => {
    expect(toggleFocusRequest(idsOf(list, 0, 1), taskOf(list, 0), 'open', true)).toEqual({ id: 't1', section: null })
    expect(toggleFocusRequest(idsOf(list, 0, 1), taskOf(list, 1), 'all', false)).toEqual({ id: 't0', section: null })
  })

  it('returns null when the reopened task was the only task on the page', () => {
    expect(toggleFocusRequest(idsOf(list, 2), taskOf(list, 2), 'done', true)).toBeNull()
  })
})

describe('nextPriority', () => {
  it('cycles none, low, medium, high, none', () => {
    expect(nextPriority('none')).toBe('low')
    expect(nextPriority('low')).toBe('medium')
    expect(nextPriority('medium')).toBe('high')
    expect(nextPriority('high')).toBe('none')
  })
})

describe('canShift', () => {
  it('allows an open task with no search under "Tất cả" and "Đang làm"', () => {
    expect(canShift({ done: false, searching: false, filter: 'all' })).toBe(true)
    expect(canShift({ done: false, searching: false, filter: 'open' })).toBe(true)
  })

  it('refuses a done task, a search, and the filter "Đã xong"', () => {
    expect(canShift({ done: true, searching: false, filter: 'all' })).toBe(false)
    expect(canShift({ done: false, searching: true, filter: 'all' })).toBe(false)
    expect(canShift({ done: false, searching: false, filter: 'done' })).toBe(false)
  })
})

describe('revealFor', () => {
  const list = listWith(['open', 'done'])

  it('keeps the filter and the done group when the task is already on the page', () => {
    expect(revealFor(taskOf(list, 0), 'open', false)).toEqual({ filter: 'open', doneOpen: false })
    expect(revealFor(taskOf(list, 1), 'done', false)).toEqual({ filter: 'done', doneOpen: false })
  })

  it('shows everything when the filter hides the task', () => {
    expect(revealFor(taskOf(list, 0), 'done', false)).toEqual({ filter: 'all', doneOpen: false })
    expect(revealFor(taskOf(list, 1), 'open', false)).toEqual({ filter: 'all', doneOpen: true })
  })

  it('opens a closed done group for a done task', () => {
    expect(revealFor(taskOf(list, 1), 'all', false)).toEqual({ filter: 'all', doneOpen: true })
  })
})
