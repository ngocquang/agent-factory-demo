import { useMotionValue, useSpring, useTransform } from 'motion/react'
import type { MotionValue } from 'motion/react'
import { useEffect } from 'react'
import type { RefObject } from 'react'
import { tiltToward } from './pointerLight.ts'
import { isMenuOpen } from './taskDom.ts'
import { useMediaQuery } from './useMediaQuery.ts'

export type SheetTilt = {
  readonly rotateX: MotionValue<number>
  readonly rotateY: MotionValue<number>
  readonly transformPerspective: MotionValue<number>
  readonly originY: MotionValue<string>
}

export type Lamp = {
  readonly x: MotionValue<number>
  readonly y: MotionValue<number>
  readonly opacity: MotionValue<number>
}

export type PointerLight = {
  readonly enabled: boolean
  readonly tilt: SheetTilt
  readonly lamp: Lamp
}

const PERSPECTIVE_PX = 1800
const SETTLE_MS = 900
const tiltSpring = { stiffness: 90, damping: 20 }
const lampSpring = { stiffness: 140, damping: 26 }
const glowSpring = { stiffness: 50, damping: 18 }

function holdsTilt(event: PointerEvent): boolean {
  return event.buttons !== 0 || isMenuOpen() || document.querySelector('dialog[open]') !== null
}

export function usePointerLight(sheetRef: RefObject<HTMLElement | null>): PointerLight {
  const finePointer = useMediaQuery('(hover: hover) and (pointer: fine)')
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
  const enabled = finePointer && !reducedMotion
  const rotateX = useSpring(0, tiltSpring)
  const rotateY = useSpring(0, tiltSpring)
  const transformPerspective = useTransform([rotateX, rotateY], (angles: number[]): number =>
    angles.every((angle) => angle === 0) ? 0 : PERSPECTIVE_PX,
  )
  const originY = useMotionValue('50%')
  const x = useSpring(0, lampSpring)
  const y = useSpring(0, lampSpring)
  const opacity = useSpring(0, glowSpring)

  useEffect(() => {
    if (!enabled) {
      rotateX.jump(0)
      rotateY.jump(0)
      opacity.jump(0)
      return
    }
    let lit = false
    let settleTimer = 0

    function flatten() {
      rotateX.set(0)
      rotateY.set(0)
    }

    function onMove(event: PointerEvent) {
      if (event.pointerType === 'touch') return
      if (lit) {
        x.set(event.clientX)
        y.set(event.clientY)
      } else {
        x.jump(event.clientX)
        y.jump(event.clientY)
        lit = true
      }
      opacity.set(1)
      if (holdsTilt(event)) return
      const sheet = sheetRef.current
      if (sheet !== null) originY.set(`${window.scrollY + window.innerHeight / 2 - sheet.offsetTop}px`)
      const tilt = tiltToward(
        { x: event.clientX, y: event.clientY },
        { width: window.innerWidth, height: window.innerHeight },
      )
      rotateX.set(tilt.rotateX)
      rotateY.set(tilt.rotateY)
      window.clearTimeout(settleTimer)
      settleTimer = window.setTimeout(flatten, SETTLE_MS)
    }

    function onPress() {
      window.clearTimeout(settleTimer)
      rotateX.jump(0)
      rotateY.jump(0)
    }

    function onLeave() {
      lit = false
      opacity.set(0)
      window.clearTimeout(settleTimer)
      flatten()
    }

    const root = document.documentElement
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerdown', onPress, { capture: true })
    root.addEventListener('pointerleave', onLeave)
    window.addEventListener('blur', onLeave)
    return () => {
      window.clearTimeout(settleTimer)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onPress, { capture: true })
      root.removeEventListener('pointerleave', onLeave)
      window.removeEventListener('blur', onLeave)
    }
  }, [enabled, sheetRef, rotateX, rotateY, originY, x, y, opacity])

  return { enabled, tilt: { rotateX, rotateY, transformPerspective, originY }, lamp: { x, y, opacity } }
}
