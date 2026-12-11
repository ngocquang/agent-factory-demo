import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import type { ListId, LocalDate, TaskId } from '../domain/types.ts'
import type { SearchGroup } from '../domain/search.ts'
import { dueLabel } from '../app/dates.ts'
import { noMatchMessage } from '../app/labels.ts'
import { EASE_INK, resultDelay, rowExit, rowTransition, rowVariants } from '../app/motion.ts'
import { CheckGlyph } from './icons.tsx'
import './SearchResults.css'

type SearchResultsProps = {
  readonly groups: readonly SearchGroup[]
  readonly query: string
  readonly today: LocalDate
  readonly onOpen: (listId: ListId, taskId: TaskId) => void
}

const STROKES = [
  { d: 'M14 124c34-3 74-2 116 0', width: 1.3 },
  { d: 'M68 32c19-3.2 36.4 9.6 37.6 28 1.2 18.8-12.8 33.4-31 34.6-19.2 1.2-35.4-12.6-35.8-30.8C38.4 45 50 34.4 68 32z', width: 2.4 },
  { d: 'M99 87.6c8.6 9 17.6 18.6 26.8 28.4', width: 3 },
  { d: 'M50.6 52c3.8-5.8 10.6-9 17.6-8', width: 1.6 },
]

function NoMatch({ query }: { readonly query: string }) {
  const reduceMotion = useReducedMotion() === true
  return (
    <div className="no-match">
      <svg className="no-match-art" viewBox="0 0 150 130" aria-hidden="true">
        {STROKES.map((stroke, index) => (
          <motion.path
            key={stroke.d}
            d={stroke.d}
            strokeWidth={stroke.width}
            initial={reduceMotion ? { opacity: 0 } : { pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{
              pathLength: { duration: 0.42, delay: 0.14 + index * 0.12, ease: EASE_INK },
              opacity: { duration: reduceMotion ? 0.3 : 0.05, delay: 0.14 + index * 0.12 },
            }}
          />
        ))}
      </svg>
      <p className="no-match-note" role="status">
        {noMatchMessage(query)}
      </p>
      <p className="no-match-hint">Try a shorter search. Partial words will match too.</p>
    </div>
  )
}

export function SearchResults({ groups, query, today, onOpen }: SearchResultsProps) {
  if (groups.length === 0) return <NoMatch query={query} />
  const count = groups.reduce((sum, group) => sum + group.tasks.length, 0)
  return (
    <>
      <p className="visually-hidden" role="status">
        {`${count} ${count === 1 ? 'task matches' : 'tasks match'} in ${groups.length} ${groups.length === 1 ? 'list' : 'lists'}`}
      </p>
      <AnimatePresence initial={false} mode="popLayout">
        {groups.map((group) => (
          <motion.section
            key={group.list.id}
            layout="position"
            className="result-group"
            aria-labelledby={`result-${group.list.id}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: 0.2 } }}
            exit={{ opacity: 0, transition: { duration: 0.14 } }}
            transition={rowTransition}
          >
            <h2 className="result-heading" id={`result-${group.list.id}`}>
              <span className="result-list-name">{group.list.name}</span>
              <span className="result-count">{group.tasks.length}</span>
            </h2>
            <ul className="task-list result-list">
              <AnimatePresence initial={false} mode="popLayout">
                {group.tasks.map((task, index) => {
                  const done = task.completedAt !== null
                  const due = task.due === null ? null : dueLabel(task.due, today)
                  return (
                    <motion.li
                      key={task.id}
                      layout="position"
                      variants={rowVariants}
                      custom={resultDelay(index)}
                      initial="enter"
                      animate="center"
                      exit={rowExit}
                      transition={rowTransition}
                      className="result-item"
                    >
                      <button
                        type="button"
                        className="result"
                        data-result-id={task.id}
                        data-done={done || undefined}
                        onClick={() => onOpen(group.list.id, task.id)}
                      >
                        <span className="result-mark" aria-hidden="true">
                          {done && <CheckGlyph />}
                        </span>
                        <span className="result-title">{task.title}</span>
                        {due !== null && (
                          <span className="result-due" data-tone={due.tone}>
                            {due.text}
                          </span>
                        )}
                        {done && <span className="visually-hidden">, done</span>}
                      </button>
                    </motion.li>
                  )
                })}
              </AnimatePresence>
            </ul>
          </motion.section>
        ))}
      </AnimatePresence>
    </>
  )
}
