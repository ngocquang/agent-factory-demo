import type { Point } from './geometry.ts'

export type Size = {
  readonly width: number
  readonly height: number
}

export type Tilt = {
  readonly rotateX: number
  readonly rotateY: number
}

export const MAX_TILT_DEG = 1.2

const clampUnit = (value: number) => Math.min(1, Math.max(-1, value))

export function tiltToward(pointer: Point, viewport: Size): Tilt {
  const across = clampUnit((pointer.x / viewport.width) * 2 - 1)
  const down = clampUnit((pointer.y / viewport.height) * 2 - 1)
  return { rotateX: -down * MAX_TILT_DEG + 0, rotateY: across * MAX_TILT_DEG + 0 }
}
