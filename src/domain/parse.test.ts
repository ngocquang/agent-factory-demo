import { describe, expect, it } from 'vitest'
import { parseListName, parseTaskTitle, parseWorkspace } from './parse.ts'

describe('parseTaskTitle', () => {
  it('trims the text and collapses white space', () => {
    expect(parseTaskTitle('  Mua   sữa \n tươi ')).toBe('Mua sữa tươi')
  })

  it('rejects text that has no visible character', () => {
    expect(parseTaskTitle('')).toBeNull()
    expect(parseTaskTitle(' \n\t ')).toBeNull()
  })

  it('cuts the text to 200 characters', () => {
    expect(parseTaskTitle('a'.repeat(250))).toHaveLength(200)
  })

  it('composes Vietnamese marks so that equal text has equal code points', () => {
    expect(parseTaskTitle('vie\u0323\u0302c')).toBe('vi\u1EC7c')
  })
})

describe('parseListName', () => {
  it('trims the text and cuts it to 40 characters', () => {
    expect(parseListName('  Công việc  ')).toBe('Công việc')
    expect(parseListName('b'.repeat(41))).toHaveLength(40)
    expect(parseListName('   ')).toBeNull()
  })
})

const validDocument = {
  version: 1,
  soundOn: true,
  lists: [
    {
      id: 'l1',
      name: 'Việc của tôi',
      tasks: [
        { id: 't1', title: 'Mua sữa', completedAt: null, priority: 'high', due: '2026-11-20', createdAt: 100 },
        { id: 't2', title: 'Tưới cây', completedAt: 200, priority: 'none', due: null, createdAt: 50 },
      ],
    },
    { id: 'l2', name: 'Công việc', tasks: [] },
  ],
}

type Draft = {
  version: unknown
  soundOn?: unknown
  lists: unknown
}
type DraftList = { id: string; name: string; tasks: Record<string, unknown>[] }

function broken(mutate: (draft: Draft, lists: DraftList[]) => void): unknown {
  const draft = structuredClone(validDocument)
  mutate(draft, draft.lists)
  return draft
}

describe('parseWorkspace', () => {
  it('accepts a valid version 1 document', () => {
    expect(parseWorkspace(structuredClone(validDocument))).toEqual(validDocument)
  })

  it('normalizes a title the same way as the form does', () => {
    const parsed = parseWorkspace(
      broken((_draft, lists) => {
        lists[0].tasks[0].title = '  Mua   sữa '
      }),
    )
    expect(parsed?.lists[0].tasks[0].title).toBe('Mua sữa')
  })

  it.each<[string, unknown]>([
    ['null', null],
    ['a string', 'text'],
    ['a number', 42],
    ['an array', []],
    ['another version', broken((draft) => { draft.version = 2 })],
    ['no list', broken((draft) => { draft.lists = [] })],
    ['lists that are not an array', broken((draft) => { draft.lists = {} })],
    ['no sound preference', broken((draft) => { delete draft.soundOn })],
    ['an unknown priority', broken((_draft, lists) => { lists[0].tasks[0].priority = 'urgent' })],
    ['a due date that is not a calendar day', broken((_draft, lists) => { lists[0].tasks[0].due = '2026-02-30' })],
    ['a completion time that is not a number', broken((_draft, lists) => { lists[0].tasks[1].completedAt = '200' })],
    ['a missing creation time', broken((_draft, lists) => { delete lists[0].tasks[0].createdAt })],
    ['an empty title', broken((_draft, lists) => { lists[0].tasks[0].title = '   ' })],
    ['an empty list name', broken((_draft, lists) => { lists[1].name = '' })],
    ['a task id used twice', broken((_draft, lists) => { lists[1].tasks.push({ ...lists[0].tasks[0] }) })],
    ['a list id used twice', broken((_draft, lists) => { lists[1].id = 'l1' })],
  ])('rejects %s', (_name, document) => {
    expect(parseWorkspace(structuredClone(validDocument))).not.toBeNull()
    expect(parseWorkspace(document)).toBeNull()
  })
})
