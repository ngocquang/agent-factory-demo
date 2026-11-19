import { useId, useRef } from 'react'
import type { ReactNode } from 'react'
import type { ListId, LocalDate, Task, TaskList } from '../domain/types.ts'
import type { TaskActions } from '../app/taskActions.ts'
import { DueControl } from './DueControl.tsx'
import { InkCheck } from './InkCheck.tsx'
import { InkStrike } from './InkStrike.tsx'
import { PriorityControl } from './PriorityControl.tsx'
import { TaskMenu } from './TaskMenu.tsx'
import { TitleEditor } from './TitleEditor.tsx'
import './TaskBody.css'

type TaskBodyProps = {
  readonly task: Task
  readonly listId: ListId
  readonly lists: readonly TaskList[]
  readonly today: LocalDate
  readonly editing: boolean
  readonly checked: boolean
  readonly fresh: boolean
  readonly handle: ReactNode
  readonly onToggle: () => void
  readonly actions: TaskActions
}

export function TaskBody({
  task,
  listId,
  lists,
  today,
  editing,
  checked,
  fresh,
  handle,
  onToggle,
  actions,
}: TaskBodyProps) {
  const titleId = useId()
  const textRef = useRef<HTMLSpanElement>(null)
  const { dispatch } = actions

  return (
    <div
      className="task"
      data-done={checked || undefined}
      data-editing={editing || undefined}
      data-priority={task.priority}
    >
      <span className="task-handle">{handle}</span>
      <InkCheck checked={checked} fresh={fresh} labelledBy={titleId} onToggle={onToggle} />
      <div className="task-main">
        {editing ? (
          <TitleEditor
            title={task.title}
            onSave={(title, byKey) => {
              dispatch({ type: 'task/renamed', taskId: task.id, title })
              actions.stopEdit(byKey)
            }}
            onCancel={actions.stopEdit}
          />
        ) : (
          <p className="task-title" onDoubleClick={() => actions.startEdit(task.id)}>
            <span ref={textRef} id={titleId} className="task-title-text">
              {task.title}
            </span>
            {checked && <InkStrike seed={task.id} textRef={textRef} draw={fresh} />}
          </p>
        )}
        <div className="task-meta">
          <PriorityControl
            priority={task.priority}
            onChange={(priority) => dispatch({ type: 'task/prioritySet', taskId: task.id, priority })}
          />
          <DueControl
            due={task.due}
            today={today}
            onChange={(due) => dispatch({ type: 'task/dueSet', taskId: task.id, due })}
          />
        </div>
      </div>
      <TaskMenu task={task} listId={listId} lists={lists} actions={actions} />
    </div>
  )
}
