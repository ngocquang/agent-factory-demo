import { describe, expect, it } from 'vitest'
import { parseWorkspace } from '../domain/parse.ts'
import type { Workspace } from '../domain/types.ts'
import { planDelete } from '../domain/workspace.ts'
import { deleteMessage, noMatchMessage } from './labels.ts'

function workspace(): Workspace {
  const parsed = parseWorkspace({
    version: 1,
    soundOn: false,
    lists: [
      {
        id: 'l1',
        name: 'Nhà',
        tasks: [
          { id: 't1', title: 'Mua sữa', completedAt: 5, priority: 'none', due: null, createdAt: 1 },
          { id: 't2', title: 'Lau nhà', completedAt: 6, priority: 'none', due: null, createdAt: 2 },
        ],
      },
      { id: 'l2', name: 'Công ty', tasks: [] },
    ],
  })
  if (parsed === null) throw new Error('invalid workspace in test')
  return parsed
}

function messageFor(target: Parameters<typeof planDelete>[1]): string {
  const plan = planDelete(workspace(), target)
  if (plan === null) throw new Error('nothing to delete in test')
  return deleteMessage(plan)
}

describe('deleteMessage', () => {
  it('counts the deleted tasks', () => {
    expect(messageFor({ kind: 'task', taskId: workspace().lists[0].tasks[0].id })).toBe('Đã xoá 1 việc')
    expect(messageFor({ kind: 'done', listId: workspace().lists[0].id })).toBe('Đã xoá 2 việc')
  })

  it('names the deleted list', () => {
    expect(messageFor({ kind: 'list', listId: workspace().lists[0].id })).toBe('Đã xoá danh sách «Nhà»')
  })
})

describe('noMatchMessage', () => {
  it('quotes the search text', () => {
    expect(noMatchMessage('viec nha')).toBe('Không tìm thấy việc nào khớp «viec nha».')
  })
})
