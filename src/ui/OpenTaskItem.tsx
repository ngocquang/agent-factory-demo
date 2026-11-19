import { Reorder, useDragControls, useReducedMotion } from 'motion/react'
import { useEffect, useEffectEvent, useState } from 'react'
import type { LocalDate, Task, TaskList } from '../domain/types.ts'
import { STRIKE_HOLD_MS, dragLift, rowExit, rowTransition, rowVariants } from '../app/motion.ts'
import type { TaskActions } from '../app/taskActions.ts'
import { DragHandle } from './DragHandle.tsx'
import { TaskBody } from './TaskBody.tsx'

type OpenTaskItemProps = {
  readonly task: Task
  readonly list: TaskList
  readonly lists: readonly TaskList[]
  readonly today: LocalDate
  readonly editing: boolean
  readonly enterDelay: number
  readonly actions: TaskActions
}

export function OpenTaskItem({ task, list, lists, today, editing, enterDelay, actions }: OpenTaskItemProps) {
  const controls = useDragControls()
  const reduceMotion = useReducedMotion()
  const [striking, setStriking] = useState(false)
  const complete = useEffectEvent(() => actions.complete(list, task.id))

  useEffect(() => {
    if (!striking) return
    const timer = window.setTimeout(complete, reduceMotion === true ? 0 : STRIKE_HOLD_MS)
    return () => window.clearTimeout(timer)
  }, [striking, reduceMotion])

  return (
    <Reorder.Item
      value={task.id}
      dragListener={false}
      dragControls={controls}
      layout="position"
      layoutId={task.id}
      variants={rowVariants}
      custom={enterDelay}
      initial="enter"
      animate="center"
      exit={rowExit}
      transition={rowTransition}
      whileDrag={dragLift}
      className="task-item"
      data-task-id={task.id}
      data-section="open"
    >
      <TaskBody
        task={task}
        listId={list.id}
        lists={lists}
        today={today}
        editing={editing}
        checked={striking}
        fresh={striking}
        handle={<DragHandle controls={controls} />}
        onToggle={() => {
          if (!striking) actions.tick()
          setStriking(!striking)
        }}
        actions={actions}
      />
    </Reorder.Item>
  )
}
