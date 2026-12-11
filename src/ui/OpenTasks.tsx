import { AnimatePresence, Reorder } from 'motion/react'
import type { LocalDate, TaskId, TaskList } from '../domain/types.ts'
import { openTasks } from '../domain/workspace.ts'
import { entryDelay } from '../app/motion.ts'
import type { TaskActions } from '../app/taskActions.ts'
import { OpenTaskItem } from './OpenTaskItem.tsx'

type OpenTasksProps = {
  readonly list: TaskList
  readonly lists: readonly TaskList[]
  readonly today: LocalDate
  readonly editingId: TaskId | null
  readonly entering: boolean
  readonly actions: TaskActions
}

export function OpenTasks({ list, lists, today, editingId, entering, actions }: OpenTasksProps) {
  const tasks = openTasks(list)
  return (
    <Reorder.Group
      as="ul"
      axis="y"
      className="task-list"
      aria-label="Việc chưa xong"
      values={tasks.map((task) => task.id)}
      onReorder={(openIds) => actions.dispatch({ type: 'tasks/reordered', listId: list.id, openIds })}
    >
      <AnimatePresence mode="popLayout">
        {tasks.map((task, index) => (
          <OpenTaskItem
            key={task.id}
            task={task}
            list={list}
            lists={lists}
            today={today}
            editing={task.id === editingId}
            enterDelay={entryDelay(entering, index)}
            actions={actions}
          />
        ))}
      </AnimatePresence>
    </Reorder.Group>
  )
}
