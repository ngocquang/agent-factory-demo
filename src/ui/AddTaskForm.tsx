import { useEffect, useId, useState } from 'react'
import type { RefObject } from 'react'
import { TASK_TITLE_MAX, parseTaskTitle } from '../domain/parse.ts'
import type { ListName, TaskTitle } from '../domain/types.ts'
import { useShake } from '../app/useShake.ts'
import { PenGlyph } from './icons.tsx'
import './AddTaskForm.css'

type AddTaskFormProps = {
  readonly listName: ListName
  readonly inputRef: RefObject<HTMLInputElement | null>
  readonly onAdd: (title: TaskTitle) => void
}

const HINT_MS = 3200

export function AddTaskForm({ listName, inputRef, onAdd }: AddTaskFormProps) {
  const hintId = useId()
  const [invalid, setInvalid] = useState(false)
  const { ref: fieldRef, shake } = useShake<HTMLDivElement>()

  useEffect(() => {
    if (!invalid) return
    const timer = window.setTimeout(() => setInvalid(false), HINT_MS)
    return () => window.clearTimeout(timer)
  }, [invalid])

  function submit() {
    const input = inputRef.current
    if (input === null) return
    const title = parseTaskTitle(input.value)
    if (title === null) {
      setInvalid(true)
      shake()
      input.focus()
      return
    }
    onAdd(title)
    input.value = ''
    setInvalid(false)
  }

  return (
    <div className="add-task" data-invalid={invalid || undefined}>
      <div ref={fieldRef} className="add-task-field">
        <PenGlyph />
        <input
          ref={inputRef}
          type="text"
          className="add-task-input"
          maxLength={TASK_TITLE_MAX}
          placeholder="Write a task…"
          aria-label={`New task for «${listName}»`}
          aria-invalid={invalid}
          aria-describedby={hintId}
          autoComplete="off"
          onChange={() => setInvalid(false)}
          onKeyDown={(event) => {
            if (event.key !== 'Enter' || event.nativeEvent.isComposing) return
            event.preventDefault()
            submit()
          }}
        />
        <button type="button" className="add-task-submit" onClick={submit}>
          Add
        </button>
      </div>
      <p id={hintId} className="add-task-hint" aria-live="polite">
        {invalid ? 'You haven\'t written anything yet. Type a few words, then press Enter.' : ''}
      </p>
    </div>
  )
}
