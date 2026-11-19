import { readFileSync } from 'node:fs'
import { isDeepStrictEqual } from 'node:util'
import { decodeWorkspace } from '../../src/domain/storage.ts'
import type { Action, DeleteTarget, ListId, ListName, TaskId, TaskTitle, Workspace } from '../../src/domain/types.ts'
import { doneTasks, emptyWorkspace, openTasks, planDelete, shiftedOpenIds, workspaceReducer } from '../../src/domain/workspace.ts'

const TASK_POOL = ['t1', 't2'] as TaskId[]
const LIST_POOL = ['L1'] as ListId[]
const INBOX_MAX = 4
const MAX_DEPTH = Number(process.env.MAX_DEPTH ?? 12)
const TAB_NAMES = ['A', 'B'] as const

type Tab = { readonly ws: Workspace; readonly toast: Action | null; readonly inbox: readonly string[] }
type World = { readonly stored: string; readonly tabs: readonly [Tab, Tab]; readonly nextTask: number; readonly nextList: number }
type Step = { readonly label: string; readonly world: World; readonly tab: 0 | 1; readonly expected: readonly TaskId[] | null; readonly kind: string }
type Node = { readonly world: World; readonly parent: Node | null; readonly label: string }

const title = 't' as TaskTitle
const listName = 'L' as ListName

const decoded = new Map<string, Workspace | null>()
function decode(text: string): Workspace | null {
  if (!decoded.has(text)) decoded.set(text, decodeWorkspace(text))
  return decoded.get(text) ?? null
}

const reloads = new Map<string, boolean>()
function reloadsIntact(ws: Workspace): boolean {
  const text = JSON.stringify(ws)
  if (!reloads.has(text)) {
    const back = decode(text)
    reloads.set(text, back !== null && isDeepStrictEqual(back, ws))
  }
  return reloads.get(text) ?? false
}

function taskIds(ws: Workspace): TaskId[] {
  return ws.lists.flatMap((list) => list.tasks.map((task) => task.id))
}

function show(ws: Workspace): string {
  return ws.lists
    .map((list) => list.id + '[' + list.tasks.map((task) => task.id + (task.completedAt === null ? '' : '✓')).join(' ') + ']')
    .join(' ')
}

function withTab(world: World, index: 0 | 1, tab: Tab): World {
  const tabs: [Tab, Tab] = [world.tabs[0], world.tabs[1]]
  tabs[index] = tab
  return { ...world, tabs }
}

function saveEffect(world: World, index: 0 | 1): World | null {
  const text = JSON.stringify(world.tabs[index].ws)
  if (world.stored === text) return world
  const otherIndex = index === 0 ? 1 : 0
  const other = world.tabs[otherIndex]
  if (other.inbox.length >= INBOX_MAX) return null
  return withTab({ ...world, stored: text }, otherIndex, { ...other, inbox: [...other.inbox, text] })
}

function deleteLabel(target: DeleteTarget): string {
  if (target.kind === 'task') return 'delete task ' + target.taskId
  if (target.kind === 'done') return 'clear done tasks of ' + target.listId
  return 'delete list ' + target.listId
}

function* steps(world: World): Generator<Step> {
  for (const index of [0, 1] as const) {
    const tab = world.tabs[index]
    const ws = tab.ws
    const ids = taskIds(ws)
    const holdsToast = index === 0

    function dispatch(label: string, action: Action, toast: Action | null, expected: readonly TaskId[], counters: Partial<World> = {}): Step | null {
      const nextWs = workspaceReducer(ws, action)
      const changed = withTab({ ...world, ...counters }, index, { ...tab, ws: nextWs, toast })
      const next = nextWs === ws ? changed : saveEffect(changed, index)
      return next === null ? null : { label: TAB_NAMES[index] + ': ' + label, world: next, tab: index, expected, kind: action.type }
    }

    const candidates: (Step | null)[] = []
    const live = tab.inbox.length === 0

    if (live && world.nextTask < TASK_POOL.length) {
      const id = TASK_POOL[world.nextTask]
      for (const list of ws.lists) {
        candidates.push(dispatch('add task ' + id + ' to ' + list.id, { type: 'task/added', listId: list.id, id, title, at: 1 }, tab.toast, [...ids, id], { nextTask: world.nextTask + 1 }))
      }
    }
    for (const list of live ? ws.lists : []) {
      const openIds = openTasks(list).map((task) => task.id)
      for (const taskId of openIds) {
        candidates.push(dispatch('complete ' + taskId, { type: 'task/completed', taskId, at: 1 }, tab.toast, ids))
        const shifted = shiftedOpenIds(list, taskId, 1)
        if (!isDeepStrictEqual(shifted, openIds)) {
          candidates.push(dispatch('reorder ' + list.id + ' to ' + shifted.join(','), { type: 'tasks/reordered', listId: list.id, openIds: shifted }, tab.toast, ids))
        }
      }
      for (const task of doneTasks(list)) {
        candidates.push(dispatch('reopen ' + task.id, { type: 'task/reopened', taskId: task.id }, tab.toast, ids))
      }
      for (const task of list.tasks) {
        for (const target of ws.lists) {
          if (target.id !== list.id) candidates.push(dispatch('move ' + task.id + ' to ' + target.id, { type: 'task/moved', taskId: task.id, toListId: target.id }, tab.toast, ids))
        }
      }
    }

    const targets: DeleteTarget[] = live ? [
      ...ids.map((taskId): DeleteTarget => ({ kind: 'task', taskId })),
      ...ws.lists.map((list): DeleteTarget => ({ kind: 'done', listId: list.id })),
      ...ws.lists.map((list): DeleteTarget => ({ kind: 'list', listId: list.id })),
    ] : []
    for (const target of targets) {
      const plan = planDelete(ws, target)
      if (plan === null) continue
      const removed = target.kind === 'task' ? [target.taskId] : target.kind === 'done' ? doneTasks(ws.lists.find((list) => list.id === target.listId) ?? ws.lists[0]).map((task) => task.id) : (ws.lists.find((list) => list.id === target.listId)?.tasks ?? []).map((task) => task.id)
      const label = deleteLabel(target) + (holdsToast ? ' (toast holds ' + plan.undo.type + ')' : '')
      candidates.push(dispatch(label, plan.apply, holdsToast ? plan.undo : tab.toast, ids.filter((id) => !removed.includes(id))))
    }

    if (live && world.nextList < LIST_POOL.length) {
      const id = LIST_POOL[world.nextList]
      candidates.push(dispatch('add list ' + id, { type: 'list/added', id, name: listName }, tab.toast, ids, { nextList: world.nextList + 1 }))
    }

    if (tab.toast !== null) {
      const undo = tab.toast
      const listGone = undo.type === 'list/restored' && !ws.lists.some((list) => list.id === undo.list.id)
      const back = undo.type === 'tasks/restored' ? undo.entries.map((entry) => entry.task.id) : listGone && undo.type === 'list/restored' ? undo.list.tasks.map((task) => task.id) : []
      if (live) candidates.push(dispatch('click Hoàn tác (' + undo.type + ')', undo, null, [...ids, ...back.filter((id) => !ids.includes(id))]))
      candidates.push({ label: TAB_NAMES[index] + ': toast closes after TOAST_MS', world: withTab(world, index, { ...tab, toast: null }), tab: index, expected: null, kind: 'toast/closed' })
    }

    if (tab.inbox.length > 0) {
      const [text, ...rest] = tab.inbox
      const incoming = decode(text)
      const replaced = incoming === null ? ws : workspaceReducer(ws, { type: 'workspace/replaced', workspace: incoming })
      const drained = withTab(world, index, { ...tab, ws: replaced, inbox: rest })
      const next = incoming === null ? drained : saveEffect(drained, index)
      const label = incoming === null ? 'storage event ignored (the text does not parse)' : 'storage event -> workspace/replaced'
      if (next !== null) candidates.push({ label: TAB_NAMES[index] + ': ' + label, world: next, tab: index, expected: null, kind: 'workspace/replaced' })
    }

    for (const candidate of candidates) if (candidate !== null) yield candidate
  }
}

function violations(step: Step): string[] {
  const found: string[] = []
  for (const tab of step.world.tabs) {
    if (reloadsIntact(tab.ws)) continue
    const ids = taskIds(tab.ws)
    const listIds = tab.ws.lists.map((list) => list.id)
    const why = new Set(ids).size !== ids.length ? 'duplicate task id' : new Set(listIds).size !== listIds.length ? 'duplicate list id' : 'other'
    found.push('reload-loses-data: ' + why + ' after ' + step.kind)
  }
  if (step.expected !== null) {
    const after = [...taskIds(step.world.tabs[step.tab].ws)].sort()
    if (!isDeepStrictEqual(after, [...step.expected].sort())) found.push('task-lost-or-created: after ' + step.kind)
  }
  return [...new Set(found)]
}

function trace(node: Node): string[] {
  const lines: string[] = []
  for (let at: Node | null = node; at !== null && at.parent !== null; at = at.parent) {
    lines.unshift(at.label + '   => A: ' + show(at.world.tabs[0].ws) + ' | B: ' + show(at.world.tabs[1].ws))
  }
  return lines
}

function keyOf(world: World): string {
  const inbox = (tab: Tab) => tab.inbox.map((text) => { const ws = decode(text); return ws === null ? text : show(ws) }).join('/')
  const stored = decode(world.stored)
  return [stored === null ? world.stored : show(stored), ...world.tabs.map((tab) => show(tab.ws) + '#' + JSON.stringify(tab.toast) + '#' + inbox(tab)), world.nextTask, world.nextList].join('|')
}

const start = emptyWorkspace('L0' as ListId)
const initial: World = { stored: JSON.stringify(start), tabs: [{ ws: start, toast: null, inbox: [] }, { ws: start, toast: null, inbox: [] }], nextTask: 0, nextList: 0 }

const seen = new Set<string>([keyOf(initial)])
const classes = new Map<string, string[]>()
let frontier: Node[] = [{ world: initial, parent: null, label: '' }]
let transitions = 0
let depth = 0
const started = Date.now()

while (frontier.length > 0 && depth < MAX_DEPTH) {
  depth += 1
  const nextFrontier: Node[] = []
  for (const node of frontier) {
    for (const step of steps(node.world)) {
      transitions += 1
      const child: Node = { world: step.world, parent: node, label: step.label }
      const bad = violations(step)
      for (const key of bad) if (!classes.has(key)) classes.set(key, trace(child))
      if (bad.length > 0) continue
      const key = keyOf(step.world)
      if (seen.has(key)) continue
      seen.add(key)
      nextFrontier.push(child)
    }
  }
  frontier = nextFrontier
}

const known: string[] = JSON.parse(readFileSync(new URL('./known-findings.json', import.meta.url), 'utf8'))
console.log('bounds: 2 tabs (only A holds the undo toast), task ids ' + TASK_POOL.join(',') + ', lists L0,' + LIST_POOL.join(',') + ', at most ' + INBOX_MAX + ' undelivered storage events per tab, clicks only in a tab with no undelivered event, ' + MAX_DEPTH + ' steps')
console.log('explored ' + seen.size + ' states, ' + transitions + ' transitions, ' + (Date.now() - started) + ' ms' + (frontier.length === 0 ? ', every reachable state' : ', depth bound hit'))
let fresh = 0
for (const [key, lines] of classes) {
  const isKnown = known.includes(key)
  if (!isKnown) fresh += 1
  console.log('\n' + (isKnown ? 'KNOWN ' : 'NEW   ') + key)
  for (const [n, line] of lines.entries()) console.log('  ' + (n + 1) + '. ' + line)
}
for (const key of known) if (!classes.has(key)) console.log('\nGONE  ' + key + '  (no longer reachable)')
console.log(fresh === 0 ? '\nPASS: no new violation class' : '\nFAIL: ' + fresh + ' new violation class(es)')
process.exitCode = fresh === 0 ? 0 : 1
