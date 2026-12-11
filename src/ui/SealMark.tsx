import { motion } from 'motion/react'
import { useEffect, useEffectEvent, useId, useRef, useState } from 'react'
import type { Point } from '../app/geometry.ts'
import { SEAL_LAND_MS } from '../app/motion.ts'
import './SealMark.css'

type SealMarkProps = {
  readonly stamp: boolean
  readonly onStamped: (center: Point) => void
}

export function SealMark({ stamp, onStamped }: SealMarkProps) {
  const [stamped] = useState(stamp)
  const wearId = useId()
  const sealRef = useRef<HTMLDivElement>(null)
  const land = useEffectEvent(() => {
    const seal = sealRef.current
    if (seal === null) return
    const box = seal.getBoundingClientRect()
    onStamped({ x: box.left + box.width / 2, y: box.top + box.height / 2 })
  })

  useEffect(() => {
    if (!stamped) return
    const timer = window.setTimeout(land, SEAL_LAND_MS)
    return () => window.clearTimeout(timer)
  }, [stamped])

  return (
    <div className="seal-block">
      <motion.div
        ref={sealRef}
        className="seal"
        initial={stamped ? { opacity: 0, scale: 1.6, rotate: -16 } : false}
        animate={{ opacity: 1, scale: 1, rotate: -6 }}
        transition={{ type: 'spring', visualDuration: 0.3, bounce: 0.34 }}
      >
        <svg viewBox="0 0 120 120" className="seal-art" role="img" aria-label="Con dấu đỏ: đã xong tất cả việc">
          <defs>
            <filter id={wearId} x="-6%" y="-6%" width="112%" height="112%">
              <feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="2" seed="11" result="noise" />
              <feDisplacementMap in="SourceGraphic" in2="noise" scale="1.8" xChannelSelector="R" yChannelSelector="G" result="rough" />
              <feTurbulence type="fractalNoise" baseFrequency="0.09 0.5" numOctaves="2" seed="4" result="grain" />
              <feColorMatrix in="grain" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -9 0 0 0 6.1" result="holes" />
              <feComposite in="rough" in2="holes" operator="in" />
            </filter>
          </defs>
          <g filter={`url(#${wearId})`}>
            <path
              className="seal-ground"
              d="M14.5 12.8c30.6-2.6 61.4-2.3 92-.6 2.2 31.4 2.4 62.8.9 94.4-30.7 2.5-61.6 2.2-92.4.5C12.9 75.8 12.6 44.3 14.5 12.8z"
            />
            <path
              className="seal-frame"
              d="M22.6 21.1c25-1.8 50-1.6 75.1-.3 1.4 25.9 1.5 51.7.4 77.6-25.1 1.7-50.3 1.5-75.4.3-1.4-25.8-1.4-51.7-.1-77.6z"
            />
            <text className="seal-text" x="60" y="56" textAnchor="middle">
              Xong
            </text>
            <text className="seal-text" x="60" y="88" textAnchor="middle">
              hết
            </text>
          </g>
        </svg>
        {stamped && <span className="seal-splash" aria-hidden="true" />}
      </motion.div>
      <p className="seal-note">Đã xong hết. Nghỉ một chút nhé.</p>
    </div>
  )
}
