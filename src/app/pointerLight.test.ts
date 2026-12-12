import { describe, expect, it } from 'vitest'
import { tiltToward } from './pointerLight.ts'

const viewport = { width: 1280, height: 800 }

describe('tiltToward', () => {
  it('keeps the sheet flat when the pointer is at the centre of the viewport', () => {
    expect(tiltToward({ x: 640, y: 400 }, viewport)).toEqual({ rotateX: 0, rotateY: 0 })
  })

  it('turns the sheet to face a pointer at the top right corner, at the 1.2 degree limit', () => {
    expect(tiltToward({ x: 1280, y: 0 }, viewport)).toEqual({ rotateX: 1.2, rotateY: 1.2 })
  })

  it('tilts half as far for a pointer half way to the bottom left corner', () => {
    const tilt = tiltToward({ x: 320, y: 600 }, viewport)
    expect(tilt.rotateX).toBeCloseTo(-0.6, 5)
    expect(tilt.rotateY).toBeCloseTo(-0.6, 5)
  })

  it('never passes the limit when the pointer leaves the viewport during a drag', () => {
    expect(tiltToward({ x: -400, y: 2000 }, viewport)).toEqual({ rotateX: -1.2, rotateY: -1.2 })
  })
})
