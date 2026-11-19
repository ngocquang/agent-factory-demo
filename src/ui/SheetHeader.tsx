import type { RefObject } from 'react'
import type { LocalDate } from '../domain/types.ts'
import { todayHeading } from '../app/dates.ts'
import { HelpGlyph } from './icons.tsx'
import { SearchField } from './SearchField.tsx'
import './SheetHeader.css'

type SheetHeaderProps = {
  readonly today: LocalDate
  readonly query: string
  readonly searchRef: RefObject<HTMLInputElement | null>
  readonly onQuery: (query: string) => void
  readonly onHelp: () => void
}

export function SheetHeader({ today, query, searchRef, onQuery, onHelp }: SheetHeaderProps) {
  return (
    <header className="sheet-header">
      <h1 className="wordmark">Sổ Mực</h1>
      <p className="today">
        <time dateTime={today}>{todayHeading(today)}</time>
      </p>
      <div className="sheet-tools">
        <SearchField query={query} inputRef={searchRef} onChange={onQuery} />
        <button type="button" className="help-button" aria-haspopup="dialog" aria-keyshortcuts="?" onClick={onHelp}>
          <HelpGlyph />
          <span className="help-label">Phím tắt</span>
        </button>
      </div>
    </header>
  )
}
