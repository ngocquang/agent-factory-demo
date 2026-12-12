import { describe, expect, it } from 'vitest'
import { isAllowed, isTextEntry, matchShortcut } from './shortcuts.ts'
import type { KeyInput, ShortcutAction } from './shortcuts.ts'

function press(key: string, extra: Partial<KeyInput> = {}): ShortcutAction | null {
  return matchShortcut({ key, altKey: false, ctrlKey: false, metaKey: false, isComposing: false, ...extra })
}

describe('matchShortcut', () => {
  it('maps the letter keys whatever the case', () => {
    expect(press('n')).toEqual({ type: 'focusAdd' })
    expect(press('N')).toEqual({ type: 'focusAdd' })
    expect(press('e')).toEqual({ type: 'editTask' })
    expect(press('P')).toEqual({ type: 'cyclePriority' })
    expect(press('/')).toEqual({ type: 'focusSearch' })
    expect(press('?')).toEqual({ type: 'toggleHelp' })
  })

  it('maps Space, Delete, Backspace, and Escape', () => {
    expect(press(' ')).toEqual({ type: 'toggleTask' })
    expect(press('Delete')).toEqual({ type: 'deleteTask' })
    expect(press('Backspace')).toEqual({ type: 'deleteTask' })
    expect(press('Escape')).toEqual({ type: 'dismiss' })
  })

  it('maps 1 to 9 to the list position and leaves 0 alone', () => {
    expect(press('1')).toEqual({ type: 'openList', position: 1 })
    expect(press('9')).toEqual({ type: 'openList', position: 9 })
    expect(press('0')).toBeNull()
  })

  it('moves the focus with the arrows and the task with Alt and the arrows', () => {
    expect(press('ArrowUp')).toEqual({ type: 'moveFocus', delta: -1 })
    expect(press('ArrowDown')).toEqual({ type: 'moveFocus', delta: 1 })
    expect(press('ArrowUp', { altKey: true })).toEqual({ type: 'shiftTask', delta: -1 })
    expect(press('ArrowDown', { altKey: true })).toEqual({ type: 'shiftTask', delta: 1 })
  })

  it('does not take Alt with a letter or a digit', () => {
    expect(press('n', { altKey: true })).toBeNull()
    expect(press('1', { altKey: true })).toBeNull()
  })

  it('ignores a key while Ctrl or Meta is down', () => {
    expect(press('n', { ctrlKey: true })).toBeNull()
    expect(press('ArrowUp', { metaKey: true })).toBeNull()
  })

  it('ignores a key during an IME composition', () => {
    expect(press('n', { isComposing: true })).toBeNull()
    expect(press('Process', { isComposing: true })).toBeNull()
  })
})

describe('isTextEntry', () => {
  it('is true for a text input, a textarea, a select, and a contenteditable element', () => {
    expect(isTextEntry({ tagName: 'INPUT', isContentEditable: false, inputType: 'text' })).toBe(true)
    expect(isTextEntry({ tagName: 'INPUT', isContentEditable: false, inputType: 'search' })).toBe(true)
    expect(isTextEntry({ tagName: 'INPUT', isContentEditable: false, inputType: 'date' })).toBe(true)
    expect(isTextEntry({ tagName: 'textarea', isContentEditable: false, inputType: '' })).toBe(true)
    expect(isTextEntry({ tagName: 'SELECT', isContentEditable: false, inputType: '' })).toBe(true)
    expect(isTextEntry({ tagName: 'DIV', isContentEditable: true, inputType: '' })).toBe(true)
  })

  it('is false for a radio, a checkbox, a button, and the page', () => {
    expect(isTextEntry({ tagName: 'INPUT', isContentEditable: false, inputType: 'radio' })).toBe(false)
    expect(isTextEntry({ tagName: 'INPUT', isContentEditable: false, inputType: 'checkbox' })).toBe(false)
    expect(isTextEntry({ tagName: 'BUTTON', isContentEditable: false, inputType: '' })).toBe(false)
    expect(isTextEntry({ tagName: 'BODY', isContentEditable: false, inputType: '' })).toBe(false)
  })
})

describe('isAllowed', () => {
  const idle = { typing: false, menuOpen: false, helpOpen: false }

  it('allows every action when nothing blocks it', () => {
    expect(isAllowed({ type: 'deleteTask' }, idle)).toBe(true)
  })

  it('blocks every action while a text field has the focus', () => {
    expect(isAllowed({ type: 'focusAdd' }, { ...idle, typing: true })).toBe(false)
    expect(isAllowed({ type: 'dismiss' }, { ...idle, typing: true })).toBe(false)
    expect(isAllowed({ type: 'toggleHelp' }, { ...idle, typing: true })).toBe(false)
  })

  it('blocks every action while a menu is open', () => {
    expect(isAllowed({ type: 'dismiss' }, { ...idle, menuOpen: true })).toBe(false)
    expect(isAllowed({ type: 'toggleHelp' }, { ...idle, menuOpen: true })).toBe(false)
  })

  it('lets only the help key and Escape through while the help sheet is open', () => {
    const help = { ...idle, helpOpen: true }
    expect(isAllowed({ type: 'toggleHelp' }, help)).toBe(true)
    expect(isAllowed({ type: 'dismiss' }, help)).toBe(true)
    expect(isAllowed({ type: 'deleteTask' }, help)).toBe(false)
    expect(isAllowed({ type: 'openList', position: 2 }, help)).toBe(false)
  })
})
