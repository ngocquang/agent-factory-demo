import { AnimatePresence, motion } from 'motion/react'
import { useId } from 'react'
import type { LocalDate, TaskId, TaskList } from '../domain/types.ts'
import { doneTasks, openTasks } from '../domain/workspace.ts'
import { EASE_OUT, entryDelay } from '../app/motion.ts'
import type { TaskActions } from '../app/taskActions.ts'
import { DoneTaskItem } from './DoneTaskItem.tsx'
import { ChevronGlyph } from './icons.tsx'
import './DoneGroup.css'

type DoneGroupProps = {
  readonly list: TaskList
  readonly lists: readonly TaskList[]
  readonly today: LocalDate
  readonly editingId: TaskId | null
  readonly expanded: boolean
  readonly collapsible: boolean
  readonly onToggle: () => void
  readonly entering: boolean
  readonly actions: TaskActions
}

export function DoneGroup({
  list,
  lists,
  today,
  editingId,
  expanded,
  collapsible,
  onToggle,
  entering,
  actions,
}: DoneGroupProps) {
  const headingId = useId()
  const tasks = doneTasks(list)
  const offset = entering ? openTasks(list).length : 0
  const label = (
    <>
      <span>Đã xong</span>
      <span className="done-count">{tasks.length}</span>
    </>
  )
  return (
    <section className="done-group" aria-labelledby={headingId}>
      <h2 className="done-heading" id={headingId}>
        {collapsible ? (
          <button type="button" className="done-toggle" aria-expanded={expanded} onClick={onToggle}>
            {label}
            <ChevronGlyph />
          </button>
        ) : (
          <span className="done-toggle">{label}</span>
        )}
      </h2>
      <AnimatePresence initial={false}>
        {expanded && (
          <motion.ul
            key="done-tasks"
            className="task-list done-tasks"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0, transition: { duration: 0.26, ease: EASE_OUT } }}
            exit={{ opacity: 0, y: -6, transition: { duration: 0.18 } }}
          >
            <AnimatePresence mode="popLayout">
              {tasks.map((task, index) => (
                <DoneTaskItem
                  key={task.id}
                  task={task}
                  list={list}
                  lists={lists}
                  today={today}
                  editing={task.id === editingId}
                  enterDelay={entryDelay(entering, offset + index)}
                  actions={actions}
                />
              ))}
            </AnimatePresence>
          </motion.ul>
        )}
      </AnimatePresence>
    </section>
  )
}
