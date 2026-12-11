import type { DeletePlan, Priority } from '../domain/types.ts'

export const PRIORITY_LABELS: Readonly<Record<Priority, string>> = {
  none: 'Không',
  low: 'Thấp',
  medium: 'Trung bình',
  high: 'Cao',
}

export function noMatchMessage(query: string): string {
  return `Không có việc nào khớp “${query}”.`
}

export function deleteMessage(plan: DeletePlan): string {
  return plan.undo.type === 'list/restored'
    ? `Đã xóa danh sách “${plan.undo.list.name}”`
    : `${plan.count === 1 ? 'Đã xóa 1 việc' : `Đã xóa ${plan.count} việc`}`
}
