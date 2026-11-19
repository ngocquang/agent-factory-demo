import { AnimatePresence, MotionConfig, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { newListId, newTaskId } from './domain/ids.ts'
import type { DeleteTarget, ListId, ListName, TaskId, TaskTitle } from './domain/types.ts'
import { completesList, doneTasks, findTask, openTasks, planDelete } from './domain/workspace.ts'
import { deleteMessage } from './app/labels.ts'
import { pageVariants } from './app/motion.ts'
import type { Filter } from './app/page.ts'
import type { TaskActions } from './app/taskActions.ts'
import { TOAST_MS } from './app/toast.ts'
import type { ToastNote } from './app/toast.ts'
import { useActiveList } from './app/useActiveList.ts'
import { useToday } from './app/useToday.ts'
import { useWorkspace } from './app/useWorkspace.ts'
import { AddTaskForm } from './ui/AddTaskForm.tsx'
import { ListPage } from './ui/ListPage.tsx'
import { ListTabs } from './ui/ListTabs.tsx'
import { CorruptNote, SaveBanner } from './ui/Notices.tsx'
import { PageFooter } from './ui/PageFooter.tsx'
import { SheetHeader } from './ui/SheetHeader.tsx'
import { Toast } from './ui/Toast.tsx'
import './App.css'

export default function App() {
  const { workspace, dispatch, corruptNoticeOpen, closeCorruptNotice, saveFailed } = useWorkspace()
  const [activeId, selectList] = useActiveList(workspace)
  const today = useToday()
  const [filter, setFilter] = useState<Filter>('all')
  const [editingId, setEditingId] = useState<TaskId | null>(null)
  const [doneOpen, setDoneOpen] = useState(true)
  const [stampFor, setStampFor] = useState<ListId | null>(null)
  const [direction, setDirection] = useState(0)
  const [toast, setToast] = useState<ToastNote | null>(null)
  const toastCount = useRef(0)
  const addInputRef = useRef<HTMLInputElement>(null)

  const list = workspace.lists.find((candidate) => candidate.id === activeId) ?? workspace.lists[0]
  const editingTaskId = editingId !== null && findTask(workspace, editingId) !== null ? editingId : null

  useEffect(() => {
    if (toast === null) return
    const timer = window.setTimeout(() => setToast(null), TOAST_MS)
    return () => window.clearTimeout(timer)
  }, [toast])

  function openList(id: ListId) {
    if (id === list.id) return
    const from = workspace.lists.indexOf(list)
    const to = workspace.lists.findIndex((candidate) => candidate.id === id)
    setDirection(to > from ? 1 : -1)
    setStampFor(null)
    selectList(id)
  }

  function remove(target: DeleteTarget) {
    const plan = planDelete(workspace, target)
    if (plan === null) return
    dispatch(plan.apply)
    toastCount.current += 1
    setToast({ id: toastCount.current, message: deleteMessage(plan), undo: plan.undo })
  }

  function undo() {
    if (toast === null) return
    dispatch(toast.undo)
    if (toast.undo.type === 'list/restored') {
      setDirection(-1)
      selectList(toast.undo.list.id)
    }
    setToast(null)
  }

  function addTask(title: TaskTitle) {
    dispatch({ type: 'task/added', listId: list.id, id: newTaskId(), title, at: Date.now() })
  }

  function addList(name: ListName) {
    const id = newListId()
    dispatch({ type: 'list/added', id, name })
    setDirection(1)
    setStampFor(null)
    selectList(id)
    addInputRef.current?.focus()
  }

  const actions: TaskActions = {
    dispatch,
    complete: (taskList, taskId) => {
      const sealing = completesList(taskList, taskId)
      dispatch({ type: 'task/completed', taskId, at: Date.now() })
      if (sealing) setStampFor(taskList.id)
    },
    remove: (taskId) => remove({ kind: 'task', taskId }),
    startEdit: (taskId) => setEditingId(taskId),
    stopEdit: () => setEditingId(null),
  }

  return (
    <MotionConfig reducedMotion="user">
      {saveFailed && <SaveBanner />}
      <main className="desk">
        <article className="sheet" aria-label="Sổ Mực">
          {corruptNoticeOpen && <CorruptNote onClose={closeCorruptNotice} />}
          <SheetHeader today={today} />
          <ListTabs
            lists={workspace.lists}
            activeId={list.id}
            onSelect={openList}
            onAdd={addList}
            onRename={(listId, name) => dispatch({ type: 'list/renamed', listId, name })}
            onDelete={(listId) => remove({ kind: 'list', listId })}
          />
          <AddTaskForm listName={list.name} inputRef={addInputRef} onAdd={addTask} />
          <div className="pages">
            <AnimatePresence mode="popLayout" custom={direction}>
              <motion.section
                key={list.id}
                className="page"
                aria-label={`Việc trong «${list.name}»`}
                custom={direction}
                variants={pageVariants}
                initial="enter"
                animate="center"
                exit="exit"
              >
                <ListPage
                  list={list}
                  lists={workspace.lists}
                  filter={filter}
                  today={today}
                  editingId={editingTaskId}
                  doneOpen={doneOpen}
                  onToggleDone={() => setDoneOpen((value) => !value)}
                  stamp={stampFor === list.id}
                  onStamped={() => setStampFor(null)}
                  actions={actions}
                />
              </motion.section>
            </AnimatePresence>
          </div>
          <PageFooter
            openCount={openTasks(list).length}
            doneCount={doneTasks(list).length}
            filter={filter}
            onFilter={setFilter}
            onClearDone={() => remove({ kind: 'done', listId: list.id })}
          />
        </article>
      </main>
      <Toast note={toast} onUndo={undo} />
    </MotionConfig>
  )
}
