import { useRef } from 'react'
import { parseLocalDate } from '../domain/dates.ts'
import type { LocalDate } from '../domain/types.ts'
import { dueLabel } from '../app/dates.ts'
import { CalendarGlyph, CloseGlyph } from './icons.tsx'

type DueControlProps = {
  readonly due: LocalDate | null
  readonly today: LocalDate
  readonly onChange: (due: LocalDate | null) => void
}

export function DueControl({ due, today, onChange }: DueControlProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const chipRef = useRef<HTMLButtonElement>(null)
  const label = due === null ? null : dueLabel(due, today)

  function openPicker() {
    const input = inputRef.current
    if (input === null) return
    try {
      input.showPicker()
    } catch {
      input.focus()
    }
  }

  return (
    <span className="due" data-tone={label === null ? 'none' : label.tone}>
      <button
        ref={chipRef}
        type="button"
        className="chip"
        aria-label={label === null ? 'Set due date' : `Due: ${label.text}. Change due date`}
        onClick={openPicker}
      >
        <CalendarGlyph />
        {label !== null && <span className="chip-text">{label.text}</span>}
      </button>
      <input
        ref={inputRef}
        type="date"
        className="due-input"
        tabIndex={-1}
        aria-hidden="true"
        value={due ?? ''}
        onChange={(event) => onChange(parseLocalDate(event.target.value))}
      />
      {label !== null && (
        <button
          type="button"
          className="chip-clear"
          aria-label="Remove due date"
          onClick={(event) => {
            onChange(null)
            if (document.activeElement === event.currentTarget) chipRef.current?.focus()
          }}
        >
          <CloseGlyph size={13} />
        </button>
      )}
    </span>
  )
}
