import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import type { LocalDate, TaskId, TaskList } from '../domain/types.ts'
import type { Point } from '../app/geometry.ts'
import { PAGE_ENTRY_MS, layoutSpring } from '../app/motion.ts'
import { pageSections } from '../app/page.ts'
import type { Filter, PageSection } from '../app/page.ts'
import type { TaskActions } from '../app/taskActions.ts'
import { DoneGroup } from './DoneGroup.tsx'
import { EmptyPage } from './EmptyPage.tsx'
import { OpenTasks } from './OpenTasks.tsx'
import { SealMark } from './SealMark.tsx'

type ListPageProps = {
  readonly list: TaskList
  readonly lists: readonly TaskList[]
  readonly filter: Filter
  readonly today: LocalDate
  readonly editingId: TaskId | null
  readonly doneOpen: boolean
  readonly onToggleDone: () => void
  readonly stamp: boolean
  readonly onStamped: (center: Point) => void
  readonly actions: TaskActions
}

type SectionBodyProps = {
  readonly section: PageSection
  readonly entering: boolean
  readonly props: ListPageProps
}

function SectionBody({ section, entering, props }: SectionBodyProps) {
  const { list, lists, filter, today, editingId, doneOpen, onToggleDone, stamp, onStamped, actions } = props
  switch (section) {
    case 'blank':
      return <EmptyPage />
    case 'open':
      return (
        <OpenTasks list={list} lists={lists} today={today} editingId={editingId} entering={entering} actions={actions} />
      )
    case 'seal':
      return <SealMark stamp={stamp} onStamped={onStamped} />
    case 'done':
      return (
        <DoneGroup
          list={list}
          lists={lists}
          today={today}
          editingId={editingId}
          expanded={doneOpen || filter === 'done'}
          collapsible={filter !== 'done'}
          onToggle={onToggleDone}
          entering={entering}
          actions={actions}
        />
      )
    case 'nothing-done':
      return <p className="nothing-done">Chưa có việc nào xong trong danh sách này.</p>
    default: {
      const exhaustive: never = section
      return exhaustive
    }
  }
}

export function ListPage(props: ListPageProps) {
  const [entering, setEntering] = useState(true)

  useEffect(() => {
    const timer = window.setTimeout(() => setEntering(false), PAGE_ENTRY_MS)
    return () => window.clearTimeout(timer)
  }, [])

  return (
    <AnimatePresence mode="popLayout">
      {pageSections(props.list, props.filter).map((section) => (
        <motion.div
          key={section}
          layout="position"
          className="page-section"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.16 } }}
          transition={{ duration: 0.24, layout: layoutSpring }}
        >
          <SectionBody section={section} entering={entering} props={props} />
        </motion.div>
      ))}
    </AnimatePresence>
  )
}
