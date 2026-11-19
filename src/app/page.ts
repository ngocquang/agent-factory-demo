import type { TaskList } from '../domain/types.ts'
import { doneTasks, openTasks } from '../domain/workspace.ts'

export type Filter = 'all' | 'open' | 'done'

export const FILTERS: readonly { readonly value: Filter; readonly label: string }[] = [
  { value: 'all', label: 'Tất cả' },
  { value: 'open', label: 'Đang làm' },
  { value: 'done', label: 'Đã xong' },
]

export type PageSection = 'blank' | 'open' | 'seal' | 'done' | 'nothing-done'

export function pageSections(list: TaskList, filter: Filter): readonly PageSection[] {
  if (list.tasks.length === 0) return ['blank']
  const allDone = openTasks(list).length === 0
  const anyDone = doneTasks(list).length > 0
  const sections: PageSection[] = []
  if (filter !== 'done') sections.push('open')
  if (allDone) sections.push('seal')
  if (filter !== 'open' && anyDone) sections.push('done')
  if (filter === 'done' && !anyDone) sections.push('nothing-done')
  return sections
}
