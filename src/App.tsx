import { AnimatePresence, MotionConfig, motion, useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { newListId, newTaskId } from './domain/ids.ts'
import { searchTasks } from './domain/search.ts'
import type { DeleteTarget, ListId, ListName, TaskId, TaskTitle } from './domain/types.ts'
import { completesList, doneTasks, findTask, openTasks, planDelete } from './domain/workspace.ts'
import type { Point } from './app/geometry.ts'
import { deleteMessage } from './app/labels.ts'
import { pageVariants, resultsVariants } from './app/motion.ts'
import type { Filter } from './app/page.ts'
import { runShortcut } from './app/runShortcut.ts'
import { useShortcuts } from './app/useShortcuts.ts'
import type { TaskActions } from './app/taskActions.ts'
import { focusAfterDelete, revealFor, visibleTaskIds } from './app/taskKeys.ts'
import { findActiveTab, findTab } from './app/taskDom.ts'
import { useFocusAfterRender } from './app/useFocusAfterRender.ts'
import { useTaskFocus } from './app/useTaskFocus.ts'
import { TOAST_MS } from './app/toast.ts'
import type { ToastNote } from './app/toast.ts'
import { useActiveList } from './app/useActiveList.ts'
import { usePointerLight } from './app/usePointerLight.ts'
import { useSound } from './app/useSound.ts'
import { useToday } from './app/useToday.ts'
import { useWorkspace } from './app/useWorkspace.ts'
import { AddTaskForm } from './ui/AddTaskForm.tsx'
import { Confetti } from './ui/Confetti.tsx'
import type { Burst } from './ui/Confetti.tsx'
import { InkWash } from './ui/InkWash.tsx'
import { ListPage } from './ui/ListPage.tsx'
import { ListTabs } from './ui/ListTabs.tsx'
import { HelpSheet } from './ui/HelpSheet.tsx'
import { CorruptNote, SaveBanner } from './ui/Notices.tsx'
import { PageFooter } from './ui/PageFooter.tsx'
import { PointerLamp } from './ui/PointerLamp.tsx'
import { SearchResults } from './ui/SearchResults.tsx'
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
  const [query, setQuery] = useState('')
  const [helpOpen, setHelpOpen] = useState(false)
  const [burst, setBurst] = useState<Burst | null>(null)
  const toastCount = useRef(0)
  const addInputRef = useRef<HTMLInputElement>(null)
  const searchInputRef = useRef<HTMLInputElement>(null)
  const focusTask = useTaskFocus()
  const focusAfterRender = useFocusAfterRender()
  const sheetRef = useRef<HTMLElement>(null)
  const light = usePointerLight(sheetRef)
  const playCue = useSound(workspace.soundOn)
  const reduceMotion = useReducedMotion() === true

  const list = workspace.lists.find((candidate) => candidate.id === activeId) ?? workspace.lists[0]
  const editingTaskId = editingId !== null && findTask(workspace, editingId) !== null ? editingId : null
  if (editingId !== null && editingTaskId === null) setEditingId(null)
  const searching = query.trim() !== ''
  const groups = searching ? searchTasks(workspace, query) : []

  useEffect(() => {
    if (toast === null) return
    const timer = window.setTimeout(() => setToast(null), TOAST_MS)
    return () => window.clearTimeout(timer)
  }, [toast])

  function changeQuery(next: string) {
    if (!searching && next.trim() !== '') setDirection(0)
    setQuery(next)
  }

  function openList(id: ListId) {
    setQuery('')
    if (id === list.id) {
      if (searching) setDirection(0)
      return
    }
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

  function removeList(listId: ListId) {
    remove({ kind: 'list', listId })
    focusAfterRender(findActiveTab)
  }

  function undo(hadFocus: boolean) {
    if (toast === null) return
    dispatch(toast.undo)
    if (toast.undo.type === 'list/restored') {
      const restoredId = toast.undo.list.id
      setDirection(-1)
      selectList(restoredId)
      if (hadFocus) focusAfterRender(() => findTab(restoredId))
    }
    if (toast.undo.type === 'tasks/restored' && hadFocus) {
      const first = toast.undo.entries[0]
      if (first !== undefined) focusTask({ id: first.task.id, section: null })
    }
    setToast(null)
  }

  function focusBesideTask(taskId: TaskId) {
    const next = focusAfterDelete(visibleTaskIds(list, filter, doneOpen), taskId)
    if (next !== null) focusTask({ id: next, section: null })
  }

  function openResult(listId: ListId, taskId: TaskId) {
    const found = findTask(workspace, taskId)
    if (found === null) return
    const shown = revealFor(found.task, filter, doneOpen)
    setFilter(shown.filter)
    setDoneOpen(shown.doneOpen)
    openList(listId)
    focusTask({ id: taskId, section: null }, true)
  }

  function sealLanded(center: Point) {
    setStampFor(null)
    playCue('stamp')
    if (!reduceMotion) setBurst({ id: Date.now(), origin: center })
  }

  function addTask(title: TaskTitle) {
    setQuery('')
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
    tick: () => playCue('tick'),
    remove: (taskId) => {
      focusBesideTask(taskId)
      remove({ kind: 'task', taskId })
    },
    move: (taskId, toListId) => {
      focusBesideTask(taskId)
      dispatch({ type: 'task/moved', taskId, toListId })
    },
    startEdit: (taskId) => setEditingId(taskId),
    stopEdit: (returnFocus) => {
      if (returnFocus && editingId !== null) focusTask({ id: editingId, section: null })
      setEditingId(null)
    },
  }

  useShortcuts({
    helpOpen,
    onAction: (action, scope) =>
      runShortcut(action, scope, {
        workspace,
        list,
        filter,
        doneOpen,
        searching,
        resultIds: groups.flatMap((group) => group.tasks.map((task) => task.id)),
        helpOpen,
        addInput: addInputRef,
        searchInput: searchInputRef,
        actions,
        focusTask,
        openList,
        setHelpOpen,
        clearSearch: () => setQuery(''),
      }),
  })

  return (
    <MotionConfig reducedMotion="user">
      <InkWash />
      {saveFailed && <SaveBanner />}
      <main className="desk">
        <motion.article ref={sheetRef} className="sheet" aria-label="MyWorks" style={light.tilt}>
          {corruptNoticeOpen && <CorruptNote onClose={closeCorruptNotice} />}
          <SheetHeader
            today={today}
            query={query}
            searchRef={searchInputRef}
            onQuery={changeQuery}
            soundOn={workspace.soundOn}
            onSound={(on) => dispatch({ type: 'sound/set', on })}
            onHelp={() => setHelpOpen(true)}
          />
          <ListTabs
            lists={workspace.lists}
            activeId={list.id}
            onSelect={openList}
            onAdd={addList}
            onRename={(listId, name) => dispatch({ type: 'list/renamed', listId, name })}
            onDelete={removeList}
          />
          <AddTaskForm listName={list.name} inputRef={addInputRef} onAdd={addTask} />
          <div className="pages">
            <AnimatePresence mode="popLayout" custom={direction}>
              {searching ? (
                <motion.section
                  key="search"
                  className="page"
                  aria-label="Kết quả tìm kiếm"
                  variants={resultsVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                >
                  <SearchResults groups={groups} query={query.trim()} today={today} onOpen={openResult} />
                </motion.section>
              ) : (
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
                    onStamped={sealLanded}
                    actions={actions}
                  />
                </motion.section>
              )}
            </AnimatePresence>
          </div>
          <PageFooter
            openCount={openTasks(list).length}
            doneCount={doneTasks(list).length}
            filter={filter}
            onFilter={setFilter}
            onClearDone={() => remove({ kind: 'done', listId: list.id })}
          />
        </motion.article>
      </main>
      {light.enabled && <PointerLamp lamp={light.lamp} />}
      {burst !== null && <Confetti key={burst.id} burst={burst} onDone={() => setBurst(null)} />}
      <Toast note={toast} onUndo={undo} />
      <HelpSheet open={helpOpen} onClose={() => setHelpOpen(false)} />
    </MotionConfig>
  )
}
