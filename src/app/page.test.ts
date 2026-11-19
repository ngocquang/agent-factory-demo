import { describe, expect, it } from 'vitest'
import { parseWorkspace } from '../domain/parse.ts'
import type { TaskList } from '../domain/types.ts'
import { pageSections } from './page.ts'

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

describe('pageSections', () => {
  it('shows only the blank page for a list with no task, whatever the filter', () => {
    expect(pageSections(listWith([]), 'all')).toEqual(['blank'])
    expect(pageSections(listWith([]), 'done')).toEqual(['blank'])
  })

  it('shows the open tasks and the done group under "Tất cả"', () => {
    expect(pageSections(listWith(['open', 'done']), 'all')).toEqual(['open', 'done'])
    expect(pageSections(listWith(['open']), 'all')).toEqual(['open'])
  })

  it('stamps the seal when every task is done', () => {
    expect(pageSections(listWith(['done', 'done']), 'all')).toEqual(['open', 'seal', 'done'])
    expect(pageSections(listWith(['done']), 'open')).toEqual(['open', 'seal'])
    expect(pageSections(listWith(['done']), 'done')).toEqual(['seal', 'done'])
  })

  it('hides the done group under "Đang làm" and the open tasks under "Đã xong"', () => {
    expect(pageSections(listWith(['open', 'done']), 'open')).toEqual(['open'])
    expect(pageSections(listWith(['open', 'done']), 'done')).toEqual(['done'])
  })

  it('says that nothing is done yet when "Đã xong" has no result', () => {
    expect(pageSections(listWith(['open']), 'done')).toEqual(['nothing-done'])
  })
})
