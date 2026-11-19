import type { DeletePlan, Priority } from '../domain/types.ts'

export const PRIORITY_LABELS: Readonly<Record<Priority, string>> = {
  none: 'Không',
  low: 'Thấp',
  medium: 'Vừa',
  high: 'Cao',
}

export function noMatchMessage(query: string): string {
  return `Không tìm thấy việc nào khớp «${query}».`
}

export function deleteMessage(plan: DeletePlan): string {
  return plan.undo.type === 'list/restored'
    ? `Đã xoá danh sách «${plan.undo.list.name}»`
    : `Đã xoá ${plan.count} việc`
}
