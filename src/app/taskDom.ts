import type { TaskSection } from './taskKeys.ts'

export type TaskScope = {
  readonly row: HTMLElement | null
  readonly rowId: string | null
  readonly rowIsTarget: boolean
  readonly resultId: string | null
  readonly idle: boolean
}

export function findTaskRow(id: string, section: TaskSection | null): HTMLElement | null {
  const rows = Array.from(document.querySelectorAll<HTMLElement>('[data-task-id]'))
  return rows.find((row) => row.dataset.taskId === id && (section === null || row.dataset.section === section)) ?? null
}

export function findResultRow(id: string): HTMLElement | null {
  const rows = Array.from(document.querySelectorAll<HTMLElement>('[data-result-id]'))
  return rows.find((row) => row.dataset.resultId === id) ?? null
}

export function findFirstResult(): HTMLElement | null {
  return document.querySelector<HTMLElement>('[data-result-id]')
}

export function scopeOf(target: EventTarget | null): TaskScope {
  if (!(target instanceof Element)) {
    return { row: null, rowId: null, rowIsTarget: false, resultId: null, idle: true }
  }
  const row = target.closest<HTMLElement>('[data-task-id]')
  const result = target.closest<HTMLElement>('[data-result-id]')
  return {
    row,
    rowId: row?.dataset.taskId ?? null,
    rowIsTarget: row === target,
    resultId: result?.dataset.resultId ?? null,
    idle: target === document.body || target === document.documentElement,
  }
}

export function findTab(id: string): HTMLElement | null {
  const tabs = Array.from(document.querySelectorAll<HTMLElement>('[data-tab-id]'))
  return tabs.find((tab) => tab.dataset.tabId === id) ?? null
}

export function findActiveTab(): HTMLElement | null {
  return document.querySelector<HTMLElement>('[data-tab-id][aria-current="page"]')
}

export function isMenuOpen(): boolean {
  return document.querySelector('[role="menu"]') !== null
}
