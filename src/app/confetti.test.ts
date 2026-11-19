import { describe, expect, it } from 'vitest'
import { burstParticles, particleAt, tornOutline } from './confetti.ts'
import type { Drop } from './confetti.ts'

const drop: Drop = {
  kind: 'drop',
  tone: 'ink',
  radius: 2,
  start: { x: 100, y: 200 },
  velocity: { x: 100, y: -400 },
  drag: 1,
  sway: 0,
  swayRate: 4,
  phase: 0,
  angle: 0.5,
  spin: 2,
}

describe('burstParticles', () => {
  it('throws 14 paper scraps, 16 ink drops and 6 seal flecks', () => {
    const particles = burstParticles(7, { x: 640, y: 300 })
    expect(particles.filter((particle) => particle.kind === 'scrap').length).toBe(14)
    expect(particles.filter((particle) => particle.kind === 'drop' && particle.tone !== 'seal').length).toBe(16)
    expect(particles.filter((particle) => particle.kind === 'drop' && particle.tone === 'seal').length).toBe(6)
  })

  it('starts every particle on the seal and sends it upward', () => {
    const particles = burstParticles(7, { x: 640, y: 300 })
    const offSeal = particles.filter((particle) => Math.hypot(particle.start.x - 640, particle.start.y - 300) > 30)
    const falling = particles.filter((particle) => particle.velocity.y >= 0)
    expect(offSeal).toEqual([])
    expect(falling).toEqual([])
  })

  it('throws the same burst for the same seed and a new one for a new seed', () => {
    const origin = { x: 640, y: 300 }
    expect(burstParticles(7, origin)).toEqual(burstParticles(7, origin))
    expect(burstParticles(8, origin)[0]).not.toEqual(burstParticles(7, origin)[0])
  })
})

describe('particleAt', () => {
  it('puts a particle on its start point at the moment of the burst', () => {
    expect(particleAt(drop, 0)).toEqual({ x: 100, y: 200, angle: 0.5, flip: 1, opacity: 1 })
  })

  it('slows the throw with drag and pulls the particle down with gravity', () => {
    const pose = particleAt(drop, 1)
    expect(pose.x).toBeCloseTo(163.21, 2)
    expect(pose.y).toBeCloseTo(278.24, 2)
    expect(pose.angle).toBeCloseTo(2.5, 5)
  })

  it('fades the particle out over the last 0.7 seconds of the two-second burst', () => {
    expect(particleAt(drop, 1.3).opacity).toBe(1)
    expect(particleAt(drop, 1.65).opacity).toBeCloseTo(0.5, 5)
    expect(particleAt(drop, 2).opacity).toBe(0)
  })
})

describe('tornOutline', () => {
  it('keeps the top and left edges straight, as a cut edge, and tears the other two', () => {
    const outline = tornOutline(() => 1, 10, 8)
    expect(outline).toEqual([
      { x: -5, y: -4 },
      { x: 5, y: -4 },
      { x: 5.8, y: -2 },
      { x: 5.8, y: 0 },
      { x: 5.8, y: 2 },
      { x: 5.8, y: 4 },
      { x: 2.5, y: 4.8 },
      { x: 0, y: 4.8 },
      { x: -2.5, y: 4.8 },
      { x: -5, y: 4 },
    ])
  })
})
