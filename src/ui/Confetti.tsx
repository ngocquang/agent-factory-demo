import { useEffect, useEffectEvent, useRef } from 'react'
import { BURST_SECONDS, burstParticles, particleAt } from '../app/confetti.ts'
import type { Particle, Tone } from '../app/confetti.ts'
import type { Point } from '../app/geometry.ts'
import './Confetti.css'

export type Burst = {
  readonly id: number
  readonly origin: Point
}

type ConfettiProps = {
  readonly burst: Burst
  readonly onDone: () => void
}

const TONES: readonly Tone[] = ['paper', 'paper-shade', 'rule', 'ink-faint', 'ink', 'violet', 'seal']

type Palette = (tone: Tone) => string

function readPalette(): Palette {
  const style = getComputedStyle(document.documentElement)
  const colors = new Map(TONES.map((tone) => [tone, style.getPropertyValue(`--${tone}`).trim()]))
  return (tone) => colors.get(tone) ?? 'transparent'
}

function draw(context: CanvasRenderingContext2D, particle: Particle, seconds: number, palette: Palette) {
  const pose = particleAt(particle, seconds)
  if (pose.opacity <= 0) return
  context.save()
  context.globalAlpha = pose.opacity
  context.translate(pose.x, pose.y)
  context.rotate(pose.angle)
  if (particle.kind === 'scrap') {
    context.scale(1, Math.max(0.08, Math.abs(pose.flip)))
    context.beginPath()
    particle.outline.forEach((point, index) => {
      if (index === 0) context.moveTo(point.x, point.y)
      else context.lineTo(point.x, point.y)
    })
    context.closePath()
    context.fillStyle = palette(pose.flip >= 0 ? particle.front : particle.back)
    context.fill()
    context.lineWidth = 0.8
    context.strokeStyle = palette('ink-faint')
    context.stroke()
  } else {
    context.beginPath()
    context.ellipse(0, 0, particle.radius * 1.15, particle.radius, 0, 0, Math.PI * 2)
    context.fillStyle = palette(particle.tone)
    context.fill()
  }
  context.restore()
}

export function Confetti({ burst, onDone }: ConfettiProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const finish = useEffectEvent(onDone)

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d') ?? null
    if (canvas === null || context === null) {
      finish()
      return
    }
    const ratio = window.devicePixelRatio || 1
    const width = canvas.clientWidth
    const height = canvas.clientHeight
    canvas.width = Math.round(width * ratio)
    canvas.height = Math.round(height * ratio)
    const particles = burstParticles(burst.id, burst.origin)
    const palette = readPalette()
    const startedAt = performance.now()
    let frame = 0

    function paint(now: number) {
      if (context === null) return
      const seconds = (now - startedAt) / 1000
      context.setTransform(ratio, 0, 0, ratio, 0, 0)
      context.clearRect(0, 0, width, height)
      if (seconds >= BURST_SECONDS) {
        finish()
        return
      }
      for (const particle of particles) draw(context, particle, seconds, palette)
      frame = requestAnimationFrame(paint)
    }

    frame = requestAnimationFrame(paint)
    return () => cancelAnimationFrame(frame)
  }, [burst])

  return <canvas ref={canvasRef} className="confetti" aria-hidden="true" />
}
