import type { ListId, TaskId } from './types.ts'

function newId(): string {
  return Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10)
}

export function newTaskId(): TaskId {
  return newId() as TaskId
}

export function newListId(): ListId {
  return newId() as ListId
}
