export type ShortcutAction =
  | { readonly type: 'focusAdd' }
  | { readonly type: 'focusSearch' }
  | { readonly type: 'moveFocus'; readonly delta: -1 | 1 }
  | { readonly type: 'toggleTask' }
  | { readonly type: 'editTask' }
  | { readonly type: 'deleteTask' }
  | { readonly type: 'cyclePriority' }
  | { readonly type: 'shiftTask'; readonly delta: -1 | 1 }
  | { readonly type: 'openList'; readonly position: number }
  | { readonly type: 'toggleHelp' }
  | { readonly type: 'dismiss' }

type Binding = {
  readonly key: string
  readonly alt: boolean
  readonly action: ShortcutAction
}

export type Shortcut = {
  readonly id: string
  readonly chords: readonly (readonly string[])[]
  readonly label: string
  readonly bindings: readonly Binding[]
}

const listBindings: readonly Binding[] = Array.from({ length: 9 }, (_, index) => ({
  key: String(index + 1),
  alt: false,
  action: { type: 'openList', position: index + 1 },
}))

export const SHORTCUTS: readonly Shortcut[] = [
  {
    id: 'add',
    chords: [['N']],
    label: 'Write a new task',
    bindings: [{ key: 'n', alt: false, action: { type: 'focusAdd' } }],
  },
  {
    id: 'search',
    chords: [['/']],
    label: 'Search tasks in every list',
    bindings: [{ key: '/', alt: false, action: { type: 'focusSearch' } }],
  },
  {
    id: 'move',
    chords: [['↑'], ['↓']],
    label: 'Move between tasks',
    bindings: [
      { key: 'ArrowUp', alt: false, action: { type: 'moveFocus', delta: -1 } },
      { key: 'ArrowDown', alt: false, action: { type: 'moveFocus', delta: 1 } },
    ],
  },
  {
    id: 'toggle',
    chords: [['Space']],
    label: 'Mark the selected task done, or reopen it',
    bindings: [{ key: ' ', alt: false, action: { type: 'toggleTask' } }],
  },
  {
    id: 'edit',
    chords: [['E']],
    label: 'Edit the selected task’s title',
    bindings: [{ key: 'e', alt: false, action: { type: 'editTask' } }],
  },
  {
    id: 'delete',
    chords: [['Delete'], ['Backspace']],
    label: 'Delete the selected task. You have 5 seconds to undo',
    bindings: [
      { key: 'Delete', alt: false, action: { type: 'deleteTask' } },
      { key: 'Backspace', alt: false, action: { type: 'deleteTask' } },
    ],
  },
  {
    id: 'priority',
    chords: [['P']],
    label: 'Change priority: none, low, medium, high',
    bindings: [{ key: 'p', alt: false, action: { type: 'cyclePriority' } }],
  },
  {
    id: 'shift',
    chords: [
      ['Alt', '↑'],
      ['Alt', '↓'],
    ],
    label: 'Move an open task up or down one step',
    bindings: [
      { key: 'ArrowUp', alt: true, action: { type: 'shiftTask', delta: -1 } },
      { key: 'ArrowDown', alt: true, action: { type: 'shiftTask', delta: 1 } },
    ],
  },
  {
    id: 'lists',
    chords: [['1 to 9']],
    label: 'Open the list at that position',
    bindings: listBindings,
  },
  {
    id: 'help',
    chords: [['?']],
    label: 'Open or close this shortcuts sheet',
    bindings: [{ key: '?', alt: false, action: { type: 'toggleHelp' } }],
  },
  {
    id: 'dismiss',
    chords: [['Esc']],
    label: 'Close this sheet, a menu, the edit box or search',
    bindings: [{ key: 'Escape', alt: false, action: { type: 'dismiss' } }],
  },
]

const BINDINGS: readonly Binding[] = SHORTCUTS.flatMap((shortcut) => shortcut.bindings)

export type KeyInput = {
  readonly key: string
  readonly altKey: boolean
  readonly ctrlKey: boolean
  readonly metaKey: boolean
  readonly isComposing: boolean
}

export function matchShortcut(input: KeyInput): ShortcutAction | null {
  if (input.isComposing || input.ctrlKey || input.metaKey) return null
  const key = input.key.length === 1 ? input.key.toLowerCase() : input.key
  return BINDINGS.find((binding) => binding.key === key && binding.alt === input.altKey)?.action ?? null
}

export type FocusTarget = {
  readonly tagName: string
  readonly isContentEditable: boolean
  readonly inputType: string
}

const NON_TEXT_INPUTS: readonly string[] = [
  'button',
  'checkbox',
  'color',
  'file',
  'image',
  'radio',
  'range',
  'reset',
  'submit',
]

export function isTextEntry(target: FocusTarget): boolean {
  if (target.isContentEditable) return true
  const tag = target.tagName.toUpperCase()
  if (tag === 'INPUT') return !NON_TEXT_INPUTS.includes(target.inputType)
  return tag === 'TEXTAREA' || tag === 'SELECT'
}

export type KeyState = {
  readonly typing: boolean
  readonly menuOpen: boolean
  readonly helpOpen: boolean
}

export function isAllowed(action: ShortcutAction, state: KeyState): boolean {
  if (state.typing || state.menuOpen) return false
  if (state.helpOpen) return action.type === 'toggleHelp' || action.type === 'dismiss'
  return true
}
