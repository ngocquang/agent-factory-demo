import type { Action } from '../domain/types.ts'

export const TOAST_MS = 5000

export type ToastNote = {
  readonly id: number
  readonly message: string
  readonly undo: Action
}
