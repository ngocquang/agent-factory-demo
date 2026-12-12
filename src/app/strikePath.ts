export type LineBox = {
  readonly left: number
  readonly width: number
  readonly middle: number
}

function hashOf(text: string): number {
  let hash = 2166136261
  for (const char of text) {
    hash ^= char.codePointAt(0) ?? 0
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

export function randomFrom(seed: number): () => number {
  let state = seed
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state)
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296
  }
}

const round = (value: number) => value.toFixed(1)

export function strikePath(seed: string, line: LineBox, index: number): string {
  const random = randomFrom(hashOf(`${seed}:${index}`))
  const start = line.left - 1 - random() * 2
  const end = line.left + line.width + 2 + random() * 6
  const slope = (random() - 0.5) * 4
  const startY = line.middle + slope / 2 + (random() - 0.5) * 1.5
  const endY = line.middle - slope / 2 + (random() - 0.5) * 1.5
  const span = end - start
  const firstX = start + span * (0.22 + random() * 0.12)
  const secondX = start + span * (0.62 + random() * 0.12)
  const firstY = startY + (random() - 0.5) * 4.5
  const secondY = endY + (random() - 0.5) * 4.5
  return `M${round(start)} ${round(startY)}C${round(firstX)} ${round(firstY)} ${round(secondX)} ${round(secondY)} ${round(end)} ${round(endY)}`
}
