import type { Point } from './geometry.ts'
import { randomFrom } from './strikePath.ts'

export type Tone = 'paper' | 'paper-shade' | 'rule' | 'ink-faint' | 'ink' | 'violet' | 'seal'

type Flight = {
  readonly start: Point
  readonly velocity: Point
  readonly drag: number
  readonly sway: number
  readonly swayRate: number
  readonly phase: number
  readonly angle: number
  readonly spin: number
}

export type Scrap = Flight & {
  readonly kind: 'scrap'
  readonly front: Tone
  readonly back: Tone
  readonly outline: readonly Point[]
  readonly flipRate: number
}

export type Drop = Flight & {
  readonly kind: 'drop'
  readonly tone: Tone
  readonly radius: number
}

export type Particle = Scrap | Drop

export type Pose = {
  readonly x: number
  readonly y: number
  readonly angle: number
  readonly flip: number
  readonly opacity: number
}

export const BURST_SECONDS = 2
const FADE_FROM_SECONDS = 1.3
const GRAVITY = 900
const SPAWN_RADIUS = 30
const SCRAP_COUNT = 14
const DROP_COUNT = 16
const FLECK_COUNT = 6

type Random = () => number

export function tornOutline(random: Random, width: number, height: number): Point[] {
  const halfWidth = width / 2
  const halfHeight = height / 2
  const jag = () => (random() - 0.5) * 1.6
  const outline: Point[] = [
    { x: -halfWidth, y: -halfHeight },
    { x: halfWidth, y: -halfHeight },
  ]
  for (let step = 1; step <= 3; step++) outline.push({ x: halfWidth + jag(), y: -halfHeight + (height * step) / 4 })
  outline.push({ x: halfWidth + jag(), y: halfHeight })
  for (let step = 3; step >= 1; step--) outline.push({ x: -halfWidth + (width * step) / 4, y: halfHeight + jag() })
  outline.push({ x: -halfWidth, y: halfHeight })
  return outline
}

export function burstParticles(seed: number, origin: Point): Particle[] {
  const random = randomFrom(seed)
  const between = (low: number, high: number) => low + random() * (high - low)
  const pick = <Item>(items: readonly [Item, ...Item[]]): Item => items[Math.floor(random() * items.length)] ?? items[0]

  function flight(slowest: number, fastest: number, drag: number, sway: number): Flight {
    const spawnAngle = between(0, Math.PI * 2)
    const spawnReach = between(0, SPAWN_RADIUS)
    const heading = -Math.PI / 2 + between(-1.15, 1.15)
    const speed = between(slowest, fastest)
    return {
      start: { x: origin.x + Math.cos(spawnAngle) * spawnReach, y: origin.y + Math.sin(spawnAngle) * spawnReach },
      velocity: { x: Math.cos(heading) * speed, y: Math.sin(heading) * speed },
      drag,
      sway,
      swayRate: between(3, 6),
      phase: between(0, Math.PI * 2),
      angle: between(0, Math.PI * 2),
      spin: between(-5, 5),
    }
  }

  const scraps = Array.from({ length: SCRAP_COUNT }, (): Scrap => ({
    kind: 'scrap',
    ...flight(260, 560, 2.2, between(6, 16)),
    front: pick(['paper', 'paper-shade', 'paper-shade']),
    back: 'rule',
    outline: tornOutline(random, between(9, 16), between(6, 12)),
    flipRate: between(5, 11),
  }))
  const drops = Array.from({ length: DROP_COUNT }, (): Drop => ({
    kind: 'drop',
    ...flight(320, 720, 0.7, 0),
    tone: pick(['ink', 'ink', 'violet']),
    radius: between(1.4, 3.2),
  }))
  const flecks = Array.from({ length: FLECK_COUNT }, (): Drop => ({
    kind: 'drop',
    ...flight(300, 640, 0.9, 0),
    tone: 'seal',
    radius: between(1.1, 2.2),
  }))
  return [...scraps, ...drops, ...flecks]
}

export function particleAt(particle: Particle, seconds: number): Pose {
  const { start, velocity, drag, sway, swayRate, phase } = particle
  const travelled = (1 - Math.exp(-drag * seconds)) / drag
  const terminal = GRAVITY / drag
  const fade = (seconds - FADE_FROM_SECONDS) / (BURST_SECONDS - FADE_FROM_SECONDS)
  return {
    x: start.x + velocity.x * travelled + sway * (Math.sin(swayRate * seconds + phase) - Math.sin(phase)),
    y: start.y + terminal * seconds + (velocity.y - terminal) * travelled,
    angle: particle.angle + particle.spin * seconds,
    flip: particle.kind === 'scrap' ? Math.cos(particle.flipRate * seconds + phase) : 1,
    opacity: Math.min(1, Math.max(0, 1 - fade)),
  }
}
