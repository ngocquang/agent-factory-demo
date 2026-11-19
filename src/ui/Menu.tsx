import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useId, useRef, useState } from 'react'
import type { KeyboardEvent, ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { EASE_OUT } from '../app/motion.ts'
import { CheckGlyph } from './icons.tsx'
import './Menu.css'

export type MenuEntry =
  | { readonly kind: 'action'; readonly key: string; readonly label: string; readonly onSelect: () => void }
  | {
      readonly kind: 'choice'
      readonly key: string
      readonly label: string
      readonly checked: boolean
      readonly onSelect: () => void
    }
  | { readonly kind: 'heading'; readonly key: string; readonly label: string }
  | { readonly kind: 'divider'; readonly key: string }

type Align = 'start' | 'end'

type Placement = {
  readonly vertical: { readonly top: number } | { readonly bottom: number }
  readonly side: { readonly left: number } | { readonly right: number }
  readonly origin: string
  readonly rise: number
}

const MENU_WIDTH = 232
const ENTRY_HEIGHT = 44
const GAP = 6
const EDGE = 8

function placementFor(trigger: HTMLElement, align: Align, entryCount: number): Placement {
  const rect = trigger.getBoundingClientRect()
  const viewportWidth = document.documentElement.clientWidth
  const height = entryCount * ENTRY_HEIGHT + 16
  const opensUp = rect.bottom + GAP + height > window.innerHeight - EDGE && rect.top - GAP - height > EDGE
  return {
    vertical: opensUp ? { bottom: window.innerHeight - rect.top + GAP } : { top: rect.bottom + GAP },
    side:
      align === 'start'
        ? { left: Math.max(EDGE, Math.min(rect.left, viewportWidth - MENU_WIDTH - EDGE)) }
        : { right: Math.max(EDGE, viewportWidth - rect.right) },
    origin: `${opensUp ? 'bottom' : 'top'} ${align === 'start' ? 'left' : 'right'}`,
    rise: opensUp ? 4 : -4,
  }
}

function MenuEntryView({ entry, onDone }: { readonly entry: MenuEntry; readonly onDone: () => void }) {
  switch (entry.kind) {
    case 'heading':
      return (
        <p className="menu-heading" role="presentation">
          {entry.label}
        </p>
      )
    case 'divider':
      return <hr className="menu-divider" />
    case 'action':
      return (
        <button
          type="button"
          role="menuitem"
          tabIndex={-1}
          className="menu-item"
          onClick={() => {
            onDone()
            entry.onSelect()
          }}
        >
          {entry.label}
        </button>
      )
    case 'choice':
      return (
        <button
          type="button"
          role="menuitemradio"
          aria-checked={entry.checked}
          tabIndex={-1}
          className="menu-item"
          onClick={() => {
            onDone()
            entry.onSelect()
          }}
        >
          <span className="menu-mark">{entry.checked && <CheckGlyph />}</span>
          {entry.label}
        </button>
      )
    default: {
      const exhaustive: never = entry
      return exhaustive
    }
  }
}

type MenuProps = {
  readonly label: string
  readonly trigger: ReactNode
  readonly triggerClassName: string
  readonly entries: readonly MenuEntry[]
  readonly align: Align
}

export function Menu({ label, trigger, triggerClassName, entries, align }: MenuProps) {
  const [placement, setPlacement] = useState<Placement | null>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const menuId = useId()
  const open = placement !== null

  useEffect(() => {
    if (!open) return
    menuRef.current?.querySelector<HTMLElement>('[role^="menuitem"]')?.focus({ preventScroll: true })
    function onPointerDown(event: PointerEvent) {
      const target = event.target
      if (target instanceof Node && (menuRef.current?.contains(target) || triggerRef.current?.contains(target))) return
      setPlacement(null)
    }
    function onViewportChange() {
      setPlacement(null)
    }
    document.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('resize', onViewportChange)
    window.addEventListener('scroll', onViewportChange, { capture: true, passive: true })
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('resize', onViewportChange)
      window.removeEventListener('scroll', onViewportChange, { capture: true })
    }
  }, [open])

  function close(returnFocus: boolean) {
    setPlacement(null)
    if (returnFocus) triggerRef.current?.focus({ preventScroll: true })
  }

  function toggle() {
    const button = triggerRef.current
    if (button === null) return
    setPlacement(open ? null : placementFor(button, align, entries.length))
  }

  function onMenuKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const items = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('[role^="menuitem"]'))
    const index = items.findIndex((item) => item === document.activeElement)
    const focusAt = (next: number) => items.at((next + items.length) % items.length)?.focus()
    if (event.key === 'ArrowDown') focusAt(index + 1)
    else if (event.key === 'ArrowUp') focusAt(index - 1)
    else if (event.key === 'Home') focusAt(0)
    else if (event.key === 'End') focusAt(items.length - 1)
    else if (event.key === 'Escape') close(true)
    else if (event.key === 'Tab') {
      close(false)
      return
    } else return
    event.preventDefault()
  }

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className={triggerClassName}
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={toggle}
      >
        {trigger}
      </button>
      {createPortal(
        <AnimatePresence>
          {placement !== null && (
            <motion.div
              key="menu"
              ref={menuRef}
              id={menuId}
              role="menu"
              aria-label={label}
              className="menu"
              style={{ ...placement.vertical, ...placement.side, transformOrigin: placement.origin }}
              initial={{ opacity: 0, scale: 0.96, y: placement.rise }}
              animate={{ opacity: 1, scale: 1, y: 0, transition: { duration: 0.22, ease: EASE_OUT } }}
              exit={{ opacity: 0, scale: 0.98, transition: { duration: 0.14, ease: EASE_OUT } }}
              onKeyDown={onMenuKeyDown}
            >
              {entries.map((entry) => (
                <MenuEntryView key={entry.key} entry={entry} onDone={() => close(true)} />
              ))}
            </motion.div>
          )}
        </AnimatePresence>,
        document.body,
      )}
    </>
  )
}
