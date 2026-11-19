import { useLayoutEffect, useRef, useState } from 'react'
import type { RefObject } from 'react'
import { strikePath } from '../app/strikePath.ts'
import type { LineBox } from '../app/strikePath.ts'
import './InkStrike.css'

type InkStrikeProps = {
  readonly seed: string
  readonly textRef: RefObject<HTMLSpanElement | null>
  readonly draw: boolean
}

type Edges = { top: number; bottom: number; left: number; right: number }

function lineBoxesOf(text: HTMLElement, frame: DOMRect): LineBox[] {
  const range = document.createRange()
  range.selectNodeContents(text)
  const lines: Edges[] = []
  for (const rect of Array.from(range.getClientRects())) {
    if (rect.width < 1) continue
    const line = lines.find((candidate) => Math.abs(candidate.top - rect.top) < rect.height / 2)
    if (line === undefined) {
      lines.push({ top: rect.top, bottom: rect.bottom, left: rect.left, right: rect.right })
    } else {
      line.left = Math.min(line.left, rect.left)
      line.right = Math.max(line.right, rect.right)
      line.bottom = Math.max(line.bottom, rect.bottom)
    }
  }
  return lines.map((line) => ({
    left: line.left - frame.left,
    width: line.right - line.left,
    middle: line.top - frame.top + (line.bottom - line.top) * 0.6,
  }))
}

export function InkStrike({ seed, textRef, draw }: InkStrikeProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const [lines, setLines] = useState<LineBox[]>([])

  useLayoutEffect(() => {
    const text = textRef.current
    const svg = svgRef.current
    if (text === null || svg === null) return
    const measure = () => setLines(lineBoxesOf(text, svg.getBoundingClientRect()))
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(svg)
    void document.fonts.ready.then(measure)
    return () => observer.disconnect()
  }, [textRef])

  return (
    <svg
      ref={svgRef}
      className="ink-strike"
      data-draw={draw || undefined}
      style={{ '--lines': Math.max(lines.length, 1) }}
      aria-hidden="true"
    >
      {lines.map((line, index) => (
        <g key={index} style={{ '--line': index }}>
          <path className="ink-strike-main" pathLength={1} d={strikePath(seed, line, index)} />
          <path
            className="ink-strike-dry"
            pathLength={1}
            d={strikePath(`${seed}~`, { ...line, middle: line.middle + 1.2 }, index)}
          />
        </g>
      ))}
    </svg>
  )
}
