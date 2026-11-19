import type { LocalDate } from '../domain/types.ts'
import { todayHeading } from '../app/dates.ts'
import './SheetHeader.css'

export function SheetHeader({ today }: { readonly today: LocalDate }) {
  return (
    <header className="sheet-header">
      <h1 className="wordmark">Sổ Mực</h1>
      <p className="today">
        <time dateTime={today}>{todayHeading(today)}</time>
      </p>
    </header>
  )
}
