import { describe, expect, it } from 'vitest'
import { parseWorkspace } from './parse.ts'
import { foldText, searchTasks } from './search.ts'
import type { Workspace } from './types.ts'

function workspace(): Workspace {
  const task = (id: string, title: string) => ({
    id,
    title,
    completedAt: null,
    priority: 'none',
    due: null,
    createdAt: 0,
  })
  const parsed = parseWorkspace({
    version: 1,
    soundOn: false,
    lists: [
      { id: 'l1', name: 'Home', tasks: [task('t1', 'Buy crème fraîche'), task('t2', 'Café visit')] },
      { id: 'l2', name: 'Office', tasks: [task('t3', 'Write the résumé review')] },
      { id: 'l3', name: 'Empty', tasks: [] },
    ],
  })
  if (parsed === null) throw new Error('invalid workspace in test')
  return parsed
}

const found = (query: string) =>
  searchTasks(workspace(), query).map((group) => [group.list.id, group.tasks.map((task) => task.id)])

describe('foldText', () => {
  it('removes diacritics and case, including the letter đ', () => {
    expect(foldText('Crème BRÛLÉE')).toBe('creme brulee')
    expect(foldText('Đakovo')).toBe('dakovo')
  })
})

describe('searchTasks', () => {
  it('matches a query without diacritics against a title with diacritics', () => {
    expect(found('cafe')).toEqual([['l1', ['t2']]])
  })

  it('matches a query with diacritics and upper case', () => {
    expect(found('FRAÎCHE')).toEqual([['l1', ['t1']]])
  })

  it('groups the matches by list and leaves out a list without a match', () => {
    expect(found('vi')).toEqual([
      ['l1', ['t2']],
      ['l2', ['t3']],
    ])
  })

  it('finds nothing for an empty query or a query without a match', () => {
    expect(found('   ')).toEqual([])
    expect(found('xyz')).toEqual([])
    expect(found('resume review')).toEqual([['l2', ['t3']]])
  })
})
