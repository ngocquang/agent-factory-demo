import { motion } from 'motion/react'
import type { LocalDate, Task, TaskList } from '../domain/types.ts'
import { rowExit, rowTransition, rowVariants } from '../app/motion.ts'
import type { TaskActions } from '../app/taskActions.ts'
import { TaskBody } from './TaskBody.tsx'

type DoneTaskItemProps = {
  readonly task: Task
  readonly list: TaskList
  readonly lists: readonly TaskList[]
  readonly today: LocalDate
  readonly editing: boolean
  readonly enterDelay: number
  readonly actions: TaskActions
}

export function DoneTaskItem({ task, list, lists, today, editing, enterDelay, actions }: DoneTaskItemProps) {
  return (
    <motion.li
      layout="position"
      layoutId={task.id}
      variants={rowVariants}
      custom={enterDelay}
      initial="enter"
      animate="center"
      exit={rowExit}
      transition={rowTransition}
      className="task-item"
      tabIndex={-1}
      data-task-id={task.id}
      data-section="done"
    >
      <TaskBody
        task={task}
        listId={list.id}
        lists={lists}
        today={today}
        editing={editing}
        checked
        fresh={false}
        handle={null}
        onToggle={() => actions.dispatch({ type: 'task/reopened', taskId: task.id })}
        actions={actions}
      />
    </motion.li>
  )
}
