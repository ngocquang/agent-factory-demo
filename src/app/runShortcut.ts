import type { RefObject } from 'react'
import type { ListId, TaskId, TaskList, Workspace } from '../domain/types.ts'
import { findTask, shiftedOpenIds } from '../domain/workspace.ts'
import type { Filter } from './page.ts'
import type { ShortcutAction } from './shortcuts.ts'
import type { TaskActions } from './taskActions.ts'
import { findResultRow } from './taskDom.ts'
import type { TaskScope } from './taskDom.ts'
import { canShift, nextFocus, nextPriority, toggleFocusRequest, visibleTaskIds } from './taskKeys.ts'
import type { FocusTask } from './useTaskFocus.ts'

export type ShortcutContext = {
  readonly workspace: Workspace
  readonly list: TaskList
  readonly filter: Filter
  readonly doneOpen: boolean
  readonly searching: boolean
  readonly resultIds: readonly TaskId[]
  readonly helpOpen: boolean
  readonly addInput: RefObject<HTMLInputElement | null>
  readonly searchInput: RefObject<HTMLInputElement | null>
  readonly actions: TaskActions
  readonly focusTask: FocusTask
  readonly openList: (id: ListId) => void
  readonly setHelpOpen: (open: boolean) => void
  readonly clearSearch: () => void
}

function locate(workspace: Workspace, rowId: string | null) {
  if (rowId === null) return null
  const task = workspace.lists.flatMap((list) => list.tasks).find((candidate) => candidate.id === rowId)
  return task === undefined ? null : findTask(workspace, task.id)
}

export function runShortcut(action: ShortcutAction, scope: TaskScope, context: ShortcutContext): boolean {
  const { workspace, filter, doneOpen, searching, actions, focusTask } = context
  const visibleIds = () => visibleTaskIds(context.list, filter, doneOpen)
  const found = searching ? null : locate(workspace, scope.rowId)

  switch (action.type) {
    case 'focusAdd':
      context.addInput.current?.focus()
      return true
    case 'focusSearch': {
      const input = context.searchInput.current
      input?.focus()
      input?.select()
      return true
    }
    case 'moveFocus': {
      const currentId = searching ? scope.resultId : scope.rowId
      if (currentId === null && !scope.idle) return false
      const next = nextFocus(searching ? context.resultIds : visibleIds(), currentId, action.delta)
      if (next === null) return false
      if (searching) findResultRow(next)?.focus()
      else focusTask({ id: next, section: null })
      return true
    }
    case 'toggleTask': {
      if (found === null || !scope.rowIsTarget) return false
      const checkbox = scope.row?.querySelector<HTMLElement>('[role="checkbox"]')
      if (checkbox === null || checkbox === undefined) return false
      const request = toggleFocusRequest(visibleIds(), found.task, filter, doneOpen)
      checkbox.click()
      if (request !== null) focusTask(request)
      return true
    }
    case 'editTask':
      if (found === null) return false
      actions.startEdit(found.task.id)
      return true
    case 'deleteTask':
      if (found === null) return false
      actions.remove(found.task.id)
      return true
    case 'cyclePriority':
      if (found === null) return false
      actions.dispatch({ type: 'task/prioritySet', taskId: found.task.id, priority: nextPriority(found.task.priority) })
      return true
    case 'shiftTask': {
      if (found === null) return false
      if (!canShift({ done: found.task.completedAt !== null, searching, filter })) return false
      actions.dispatch({
        type: 'tasks/reordered',
        listId: found.list.id,
        openIds: shiftedOpenIds(found.list, found.task.id, action.delta),
      })
      focusTask({ id: found.task.id, section: 'open' })
      return true
    }
    case 'openList': {
      const target = workspace.lists[action.position - 1]
      if (target === undefined) return false
      context.openList(target.id)
      if (scope.row !== null && target.id !== context.list.id) {
        const first = visibleTaskIds(target, filter, doneOpen)[0]
        if (first === undefined) context.addInput.current?.focus()
        else focusTask({ id: first, section: null })
      }
      return true
    }
    case 'toggleHelp':
      context.setHelpOpen(!context.helpOpen)
      return true
    case 'dismiss':
      if (context.helpOpen) {
        context.setHelpOpen(false)
        return true
      }
      if (searching) {
        context.clearSearch()
        return true
      }
      return false
    default: {
      const exhaustive: never = action
      return exhaustive
    }
  }
}
