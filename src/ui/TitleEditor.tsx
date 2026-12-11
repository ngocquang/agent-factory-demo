import { useEffect, useRef } from 'react'
import { TASK_TITLE_MAX, parseTaskTitle } from '../domain/parse.ts'
import type { TaskTitle } from '../domain/types.ts'

type TitleEditorProps = {
  readonly title: TaskTitle
  readonly onSave: (title: TaskTitle, byKey: boolean) => void
  readonly onCancel: (byKey: boolean) => void
}

export function TitleEditor({ title, onSave, onCancel }: TitleEditorProps) {
  const fieldRef = useRef<HTMLTextAreaElement>(null)
  const settled = useRef(false)

  useEffect(() => {
    const field = fieldRef.current
    if (field === null) return
    field.focus()
    field.setSelectionRange(field.value.length, field.value.length)
  }, [])

  function finish(save: boolean, byKey: boolean) {
    if (settled.current) return
    settled.current = true
    const next = save ? parseTaskTitle(fieldRef.current?.value ?? '') : null
    if (next === null) onCancel(byKey)
    else onSave(next, byKey)
  }

  return (
    <textarea
      ref={fieldRef}
      className="task-title-field"
      defaultValue={title}
      maxLength={TASK_TITLE_MAX}
      rows={1}
      aria-label="Sửa tiêu đề việc"
      onKeyDown={(event) => {
        if (event.nativeEvent.isComposing) return
        if (event.key === 'Enter') {
          event.preventDefault()
          finish(true, true)
        } else if (event.key === 'Escape') {
          event.preventDefault()
          finish(false, true)
        }
      }}
      onBlur={() => finish(true, false)}
    />
  )
}
