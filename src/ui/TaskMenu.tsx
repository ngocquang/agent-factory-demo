import type { ListId, Task, TaskList } from '../domain/types.ts'
import type { TaskActions } from '../app/taskActions.ts'
import { DotsGlyph } from './icons.tsx'
import { Menu } from './Menu.tsx'
import type { MenuEntry } from './Menu.tsx'

type TaskMenuProps = {
  readonly task: Task
  readonly listId: ListId
  readonly lists: readonly TaskList[]
  readonly actions: TaskActions
}

export function TaskMenu({ task, listId, lists, actions }: TaskMenuProps) {
  const targets = lists.filter((list) => list.id !== listId)
  const moves: MenuEntry[] = targets.map((list) => ({
    kind: 'action',
    key: list.id,
    label: list.name,
    onSelect: () => actions.dispatch({ type: 'task/moved', taskId: task.id, toListId: list.id }),
  }))
  const heading: MenuEntry[] = targets.length === 0 ? [] : [{ kind: 'heading', key: 'move', label: 'Chuyển sang…' }]
  const entries: MenuEntry[] = [
    { kind: 'action', key: 'edit', label: 'Sửa', onSelect: () => actions.startEdit(task.id) },
    ...heading,
    ...moves,
    { kind: 'divider', key: 'divider' },
    { kind: 'action', key: 'delete', label: 'Xoá', onSelect: () => actions.remove(task.id) },
  ]
  return (
    <Menu
      label={`Tuỳ chọn cho việc «${task.title}»`}
      triggerClassName="task-menu-trigger"
      align="end"
      trigger={<DotsGlyph />}
      entries={entries}
    />
  )
}
