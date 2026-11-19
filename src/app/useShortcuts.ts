import { useEffect, useEffectEvent } from 'react'
import { matchShortcut, isAllowed, isTextEntry } from './shortcuts.ts'
import type { ShortcutAction } from './shortcuts.ts'
import { isMenuOpen, scopeOf } from './taskDom.ts'
import type { TaskScope } from './taskDom.ts'

type UseShortcutsOptions = {
  readonly helpOpen: boolean
  readonly onAction: (action: ShortcutAction, scope: TaskScope) => boolean
}

function repeatsFreely(action: ShortcutAction): boolean {
  return action.type === 'moveFocus' || action.type === 'shiftTask'
}

export function useShortcuts({ helpOpen, onAction }: UseShortcutsOptions) {
  const handle = useEffectEvent((event: KeyboardEvent) => {
    const action = matchShortcut(event)
    if (action === null) return
    if (event.repeat && !repeatsFreely(action)) return
    const target = event.target
    const typing =
      target instanceof HTMLElement &&
      isTextEntry({
        tagName: target.tagName,
        isContentEditable: target.isContentEditable,
        inputType: target instanceof HTMLInputElement ? target.type : '',
      })
    if (!isAllowed(action, { typing, menuOpen: isMenuOpen(), helpOpen })) return
    if (onAction(action, scopeOf(target))) event.preventDefault()
  })

  useEffect(() => {
    const listener = (event: KeyboardEvent) => handle(event)
    document.addEventListener('keydown', listener, true)
    return () => document.removeEventListener('keydown', listener, true)
  }, [])
}
