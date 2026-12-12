import { parseLocalDate } from './dates.ts'
import { PRIORITIES } from './types.ts'
import type { ListId, ListName, LocalDate, Priority, Task, TaskId, TaskList, TaskTitle, Workspace } from './types.ts'

export const TASK_TITLE_MAX = 200
export const LIST_NAME_MAX = 40

function normalizeText(raw: string, max: number): string | null {
  const text = [...raw.normalize('NFC').replace(/\s+/g, ' ').trim()].slice(0, max).join('').trimEnd()
  return text === '' ? null : text
}

export function parseTaskTitle(raw: string): TaskTitle | null {
  const text = normalizeText(raw, TASK_TITLE_MAX)
  return text === null ? null : (text as TaskTitle)
}

export function parseListName(raw: string): ListName | null {
  const text = normalizeText(raw, LIST_NAME_MAX)
  return text === null ? null : (text as ListName)
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isTimestamp(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value)
}

function parsePriority(raw: unknown): Priority | null {
  return PRIORITIES.find((priority) => priority === raw) ?? null
}

function parseDue(raw: unknown): LocalDate | null | undefined {
  if (raw === null) return null
  return typeof raw === 'string' ? (parseLocalDate(raw) ?? undefined) : undefined
}

function parseAll<Item>(items: readonly unknown[], parse: (item: unknown) => Item | null): Item[] | null {
  const parsed = items.map(parse)
  return parsed.every((item) => item !== null) ? parsed : null
}

function parseTask(raw: unknown): Task | null {
  if (!isRecord(raw)) return null
  const { id, title, completedAt, priority, due, createdAt } = raw
  const parsedTitle = typeof title === 'string' ? parseTaskTitle(title) : null
  const parsedPriority = parsePriority(priority)
  const parsedDue = parseDue(due)
  if (
    typeof id !== 'string' ||
    id === '' ||
    parsedTitle === null ||
    parsedPriority === null ||
    parsedDue === undefined ||
    !isTimestamp(createdAt) ||
    !(completedAt === null || isTimestamp(completedAt))
  ) {
    return null
  }
  return {
    id: id as TaskId,
    title: parsedTitle,
    completedAt,
    priority: parsedPriority,
    due: parsedDue,
    createdAt,
  }
}

function parseList(raw: unknown): TaskList | null {
  if (!isRecord(raw)) return null
  const { id, name, tasks } = raw
  const parsedName = typeof name === 'string' ? parseListName(name) : null
  if (typeof id !== 'string' || id === '' || parsedName === null || !Array.isArray(tasks)) return null
  const parsedTasks = parseAll(tasks, parseTask)
  return parsedTasks === null ? null : { id: id as ListId, name: parsedName, tasks: parsedTasks }
}

function hasDuplicates(ids: readonly string[]): boolean {
  return new Set(ids).size !== ids.length
}

export function parseWorkspace(raw: unknown): Workspace | null {
  if (!isRecord(raw) || raw.version !== 1 || typeof raw.soundOn !== 'boolean' || !Array.isArray(raw.lists)) {
    return null
  }
  const lists = parseAll(raw.lists, parseList)
  if (lists === null) return null
  const [head, ...rest] = lists
  if (head === undefined) return null
  if (hasDuplicates(lists.map((list) => list.id))) return null
  if (hasDuplicates(lists.flatMap((list) => list.tasks.map((task) => task.id)))) return null
  return { version: 1, lists: [head, ...rest], soundOn: raw.soundOn }
}
