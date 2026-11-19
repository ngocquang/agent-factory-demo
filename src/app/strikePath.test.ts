import { describe, expect, it } from 'vitest'
import { strikePath } from './strikePath.ts'

const line = { left: 10, width: 200, middle: 14 }

function endpoints(path: string): [number, number] {
  const numbers = path.match(/-?\d+(\.\d+)?/g)?.map(Number) ?? []
  return [numbers[0], numbers[numbers.length - 2]]
}

describe('strikePath', () => {
  it('draws the same line for the same task on every render', () => {
    expect(strikePath('task-a', line, 0)).toBe(strikePath('task-a', line, 0))
  })

  it('draws a different line for each task and for each line of a wrapped title', () => {
    const shapes = new Set([
      strikePath('task-a', line, 0),
      strikePath('task-b', line, 0),
      strikePath('task-a', line, 1),
    ])
    expect(shapes.size).toBe(3)
  })

  it('starts before the first letter and ends after the last letter', () => {
    const [start, end] = endpoints(strikePath('task-a', line, 0))
    expect(start).toBeLessThan(10)
    expect(end).toBeGreaterThan(210)
  })
})
