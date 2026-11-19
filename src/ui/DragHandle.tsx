import type { DragControls } from 'motion/react'
import { GripGlyph } from './icons.tsx'

export function DragHandle({ controls }: { readonly controls: DragControls }) {
  return (
    <span className="drag-handle" aria-hidden="true" onPointerDown={(event) => controls.start(event)}>
      <GripGlyph />
    </span>
  )
}
