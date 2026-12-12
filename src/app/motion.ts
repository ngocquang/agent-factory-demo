import type { Transition, Variants } from 'motion/react'

type Bezier = [number, number, number, number]

export const EASE_OUT: Bezier = [0.22, 1, 0.36, 1]
export const EASE_IN: Bezier = [0.4, 0, 1, 1]
export const EASE_INK: Bezier = [0.55, 0.06, 0.32, 1]

export const STRIKE_HOLD_MS = 460

export const SEAL_LAND_MS = 230

export const layoutSpring: Transition = { type: 'spring', visualDuration: 0.34, bounce: 0.12 }

export const pageVariants: Variants = {
  enter: (direction: number) => ({ opacity: 0, x: direction * 28, rotateY: direction * -7 }),
  center: { opacity: 1, x: 0, rotateY: 0, transition: { duration: 0.34, ease: EASE_OUT, delay: 0.1 } },
  exit: (direction: number) => ({
    opacity: 0,
    x: direction * -24,
    rotateY: direction * 6,
    transition: { duration: 0.14, ease: EASE_IN },
  }),
}

export const PAGE_ENTRY_MS = 700

export function entryDelay(entering: boolean, index: number): number {
  return entering ? 0.16 + Math.min(index, 12) * 0.035 : 0
}

export const rowVariants: Variants = {
  enter: { opacity: 0, y: 8 },
  center: (delay: number) => ({ opacity: 1, y: 0, transition: { duration: 0.3, ease: EASE_OUT, delay } }),
}

export const rowTransition: Transition = { layout: layoutSpring }

export const rowExit = { opacity: 0, x: -18, transition: { duration: 0.2, ease: EASE_IN } }

export const dragLift = { scale: 1.015, boxShadow: '0 14px 28px -18px rgb(43 36 26 / 0.55)' }

export const resultsVariants: Variants = {
  enter: { opacity: 0, y: 8 },
  center: { opacity: 1, y: 0, transition: { duration: 0.26, ease: EASE_OUT, delay: 0.1 } },
  exit: { opacity: 0, transition: { duration: 0.14, ease: EASE_IN } },
}

export const resultDelay = (index: number): number => Math.min(index, 8) * 0.03

export const helpVariants: Variants = {
  hidden: { opacity: 0, transition: { duration: 0.15, ease: EASE_IN } },
  shown: { opacity: 1, transition: { duration: 0.25, ease: EASE_OUT } },
}

export const helpCardVariants: Variants = {
  hidden: { opacity: 0, y: 8, scale: 0.96, transition: { duration: 0.15, ease: EASE_IN } },
  shown: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.25, ease: EASE_OUT } },
}
