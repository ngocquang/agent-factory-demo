import { motion, useMotionTemplate } from 'motion/react'
import type { Lamp } from '../app/usePointerLight.ts'
import './PointerLamp.css'

export function PointerLamp({ lamp }: { readonly lamp: Lamp }) {
  const left = useMotionTemplate`${lamp.x}px`
  const top = useMotionTemplate`${lamp.y}px`
  return <motion.div className="lamp" aria-hidden="true" style={{ opacity: lamp.opacity, '--lamp-x': left, '--lamp-y': top }} />
}
