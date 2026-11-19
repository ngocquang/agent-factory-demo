import { motion, useReducedMotion } from 'motion/react'
import { EASE_INK } from '../app/motion.ts'
import './EmptyPage.css'

const STROKES = [
  { d: 'M16 128c40-3.6 82-2.2 124-1.2 22 .5 44 .2 66-1.6', width: 1.4 },
  { d: 'M80 126.5c-9.6-11-10.4-27.4-1.6-36.6 7.8-6.4 34.6-6.6 43.6-.4 9.4 8.6 9 25.2-.8 37', width: 2.6 },
  { d: 'M93.4 86.6c-.6-5.8.2-10.2 2.4-13.2h15.4c2.4 3 3 7.4 2.6 13', width: 2.2 },
  { d: 'M91.2 73.2c5.8-2.4 18.8-2.6 25.6.2', width: 2 },
  { d: 'M79.6 107.6c13.6 4.8 30.6 4.6 45.6-.2', width: 1.2 },
  { d: 'M104.4 74.8c12.4-17.8 26.2-36 41.8-52.6M141.4 27.4l7.6 6', width: 2.8 },
  { d: 'M26 110c9.4-16.6 25.4-17.8 24.2-5.4-1.2 9.6-15 8.6-9.8-2.6 5.4-11.4 22-12.6 27.2 1.6', width: 1.8 },
]

export function EmptyPage() {
  const reduceMotion = useReducedMotion() === true
  return (
    <div className="blank">
      <svg className="blank-art" viewBox="0 0 220 150" aria-hidden="true">
        {STROKES.map((stroke, index) => (
          <motion.path
            key={stroke.d}
            d={stroke.d}
            strokeWidth={stroke.width}
            initial={reduceMotion ? { opacity: 0 } : { pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{
              pathLength: { duration: 0.5, delay: 0.12 + index * 0.14, ease: EASE_INK },
              opacity: { duration: reduceMotion ? 0.3 : 0.05, delay: 0.12 + index * 0.14 },
            }}
          />
        ))}
        <motion.circle
          className="blank-drop"
          cx="172"
          cy="121.4"
          r="3.4"
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.12 + STROKES.length * 0.14 + 0.2, type: 'spring', visualDuration: 0.3, bounce: 0.5 }}
        />
      </svg>
      <p className="blank-note">Viết việc đầu tiên của bạn lên dòng kẻ phía trên nhé.</p>
    </div>
  )
}
