import { useEffect, useRef } from 'react'
import { LIST_NAME_MAX, parseListName } from '../domain/parse.ts'
import type { ListName } from '../domain/types.ts'
import { useShake } from '../app/useShake.ts'

type ListNameFieldProps = {
  readonly initial: string
  readonly label: string
  readonly placeholder: string
  readonly requireName: boolean
  readonly onSubmit: (name: ListName, byKey: boolean) => void
  readonly onCancel: (byKey: boolean) => void
}

export function ListNameField({ initial, label, placeholder, requireName, onSubmit, onCancel }: ListNameFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const settled = useRef(false)
  const { ref: shakeRef, shake } = useShake<HTMLSpanElement>()

  useEffect(() => {
    inputRef.current?.focus()
    inputRef.current?.select()
  }, [])

  function finish(intent: 'submit' | 'blur' | 'cancel') {
    if (settled.current) return
    const name = intent === 'cancel' ? null : parseListName(inputRef.current?.value ?? '')
    if (name === null && intent === 'submit' && requireName) {
      shake()
      return
    }
    settled.current = true
    const byKey = intent !== 'blur'
    if (name === null) onCancel(byKey)
    else onSubmit(name, byKey)
  }

  return (
    <span ref={shakeRef} className="list-name-field">
      <input
        ref={inputRef}
        className="list-name-input"
        defaultValue={initial}
        maxLength={LIST_NAME_MAX}
        placeholder={placeholder}
        aria-label={label}
        onKeyDown={(event) => {
          if (event.nativeEvent.isComposing) return
          if (event.key === 'Enter') {
            event.preventDefault()
            finish('submit')
          } else if (event.key === 'Escape') {
            event.preventDefault()
            finish('cancel')
          }
        }}
        onBlur={() => finish('blur')}
      />
    </span>
  )
}
