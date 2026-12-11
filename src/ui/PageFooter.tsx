import { motion } from 'motion/react'
import { useId } from 'react'
import { FILTERS } from '../app/page.ts'
import type { Filter } from '../app/page.ts'
import { layoutSpring } from '../app/motion.ts'
import { RollingNumber } from './RollingNumber.tsx'
import './PageFooter.css'

type PageFooterProps = {
  readonly openCount: number
  readonly doneCount: number
  readonly filter: Filter
  readonly onFilter: (filter: Filter) => void
  readonly onClearDone: () => void
}

export function PageFooter({ openCount, doneCount, filter, onFilter, onClearDone }: PageFooterProps) {
  const groupName = useId()
  return (
    <motion.footer layout="position" transition={{ layout: layoutSpring }} className="page-footer">
      <p className="counter">
        <RollingNumber value={openCount} />
        <span>việc chưa xong</span>
      </p>
      <fieldset className="filter">
        <legend className="visually-hidden">Lọc việc</legend>
        {FILTERS.map(({ value, label }) => (
          <label key={value} className="filter-option">
            <input
              type="radio"
              className="visually-hidden"
              name={groupName}
              value={value}
              checked={filter === value}
              onChange={() => onFilter(value)}
            />
            <span>{label}</span>
            {filter === value && (
              <motion.span layoutId="filter-ink" className="filter-ink" transition={layoutSpring} aria-hidden="true">
                <svg viewBox="0 0 100 8" preserveAspectRatio="none">
                  <path d="M2 5.2C24 3.6 52 3.2 98 4.4" />
                </svg>
              </motion.span>
            )}
          </label>
        ))}
      </fieldset>
      <button type="button" className="clear-done" disabled={doneCount === 0} onClick={onClearDone}>
        Xóa việc đã xong
      </button>
    </motion.footer>
  )
}
