import type { RefObject } from 'react'
import { TASK_TITLE_MAX } from '../domain/parse.ts'
import { findFirstResult } from '../app/taskDom.ts'
import { CloseGlyph, SearchGlyph } from './icons.tsx'
import './SearchField.css'

type SearchFieldProps = {
  readonly query: string
  readonly inputRef: RefObject<HTMLInputElement | null>
  readonly onChange: (query: string) => void
}

export function SearchField({ query, inputRef, onChange }: SearchFieldProps) {
  return (
    <form className="search" role="search" onSubmit={(event) => event.preventDefault()}>
      <SearchGlyph />
      <input
        ref={inputRef}
        type="search"
        className="search-input"
        value={query}
        maxLength={TASK_TITLE_MAX}
        placeholder="Tìm trong mọi danh sách…"
        aria-label="Tìm việc trong mọi danh sách"
        aria-keyshortcuts="/"
        autoComplete="off"
        spellCheck={false}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.nativeEvent.isComposing) return
          if (event.key === 'Escape') {
            event.preventDefault()
            if (query === '') event.currentTarget.blur()
            else onChange('')
          } else if (event.key === 'ArrowDown' || event.key === 'Enter') {
            event.preventDefault()
            findFirstResult()?.focus()
          }
        }}
      />
      {query === '' ? (
        <kbd className="search-key" aria-hidden="true">
          /
        </kbd>
      ) : (
        <button
          type="button"
          className="search-clear"
          aria-label="Xoá chữ đang tìm"
          onClick={() => {
            onChange('')
            inputRef.current?.focus()
          }}
        >
          <CloseGlyph size={14} />
        </button>
      )}
    </form>
  )
}
