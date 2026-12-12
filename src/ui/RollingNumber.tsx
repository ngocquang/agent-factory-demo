import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import type { Variants } from 'motion/react'
import { EASE_OUT } from '../app/motion.ts'

const rollVariants: Variants = {
  enter: (direction: number) => ({ y: direction > 0 ? '65%' : '-65%', opacity: 0 }),
  center: { y: '0%', opacity: 1, transition: { duration: 0.32, ease: EASE_OUT } },
  exit: (direction: number) => ({
    y: direction > 0 ? '-65%' : '65%',
    opacity: 0,
    transition: { duration: 0.22, ease: EASE_OUT },
  }),
}

export function RollingNumber({ value }: { readonly value: number }) {
  const [shown, setShown] = useState({ value, direction: 1 })
  if (shown.value !== value) setShown({ value, direction: value > shown.value ? 1 : -1 })
  return (
    <span className="rolling-number">
      <AnimatePresence mode="popLayout" initial={false} custom={shown.direction}>
        <motion.span
          key={value}
          className="rolling-digit"
          custom={shown.direction}
          variants={rollVariants}
          initial="enter"
          animate="center"
          exit="exit"
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}
