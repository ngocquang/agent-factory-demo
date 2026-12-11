import { AnimatePresence, motion } from 'motion/react'
import { EASE_IN, EASE_OUT } from '../app/motion.ts'
import type { ToastNote } from '../app/toast.ts'
import './Toast.css'

type ToastProps = {
  readonly note: ToastNote | null
  readonly onUndo: (hadFocus: boolean) => void
}

export function Toast({ note, onUndo }: ToastProps) {
  return (
    <div className="toast-region" aria-live="polite">
      <AnimatePresence mode="popLayout">
        {note !== null && (
          <motion.div
            key={note.id}
            className="toast"
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1, transition: { duration: 0.3, ease: EASE_OUT } }}
            exit={{ opacity: 0, y: 10, transition: { duration: 0.18, ease: EASE_IN } }}
          >
            <p className="toast-message">{note.message}</p>
            <button type="button" className="toast-undo" onClick={(event) => onUndo(document.activeElement === event.currentTarget)}>
              Hoàn tác
            </button>
            <span className="toast-timer" aria-hidden="true" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
