import { PRIORITIES } from '../domain/types.ts'
import type { Priority } from '../domain/types.ts'
import { PRIORITY_LABELS } from '../app/labels.ts'
import { PriorityGlyph } from './icons.tsx'
import { Menu } from './Menu.tsx'

type PriorityControlProps = {
  readonly priority: Priority
  readonly onChange: (priority: Priority) => void
}

export function PriorityControl({ priority, onChange }: PriorityControlProps) {
  return (
    <span className="priority" data-level={priority}>
      <Menu
        label={`Mức ưu tiên: ${PRIORITY_LABELS[priority]}`}
        triggerClassName="chip"
        align="start"
        trigger={
          <>
            <PriorityGlyph level={PRIORITIES.indexOf(priority)} />
            {priority !== 'none' && <span className="chip-text">{PRIORITY_LABELS[priority]}</span>}
          </>
        }
        entries={PRIORITIES.map((value) => ({
          kind: 'choice',
          key: value,
          label: PRIORITY_LABELS[value],
          checked: value === priority,
          onSelect: () => onChange(value),
        }))}
      />
    </span>
  )
}
