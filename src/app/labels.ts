import type { DeletePlan, Priority } from '../domain/types.ts'

export const PRIORITY_LABELS: Readonly<Record<Priority, string>> = {
  none: 'None',
  low: 'Low',
  medium: 'Medium',
  high: 'High',
}

export function noMatchMessage(query: string): string {
  return `No tasks match “${query}”.`
}

export function deleteMessage(plan: DeletePlan): string {
  return plan.undo.type === 'list/restored'
    ? `Deleted list “${plan.undo.list.name}”`
    : `${plan.count === 1 ? 'Deleted 1 task' : `Deleted ${plan.count} tasks`}`
}
