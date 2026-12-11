import { AnimatePresence, motion } from 'motion/react'
import { Fragment, useEffect, useId, useRef } from 'react'
import { SHORTCUTS } from '../app/shortcuts.ts'
import { helpCardVariants, helpVariants } from '../app/motion.ts'
import { CloseGlyph } from './icons.tsx'
import './HelpSheet.css'

type HelpSheetProps = {
  readonly open: boolean
  readonly onClose: () => void
}

function HelpDialog({ onClose }: { readonly onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog === null) return
    const opener = document.activeElement
    if (!dialog.open) dialog.showModal()
    return () => {
      if (dialog.open) dialog.close()
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus()
    }
  }, [])

  return (
    <motion.dialog
      ref={dialogRef}
      className="help"
      aria-labelledby={titleId}
      variants={helpVariants}
      initial="hidden"
      animate="shown"
      exit="hidden"
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <motion.div className="help-card" variants={helpCardVariants}>
        <div className="help-head">
          <h2 className="help-title" id={titleId}>
            Keyboard shortcuts
          </h2>
          <button type="button" className="help-close" aria-label="Close keyboard shortcuts" onClick={onClose}>
            <CloseGlyph size={16} />
          </button>
        </div>
        <p className="help-lead">
          You can use the keyboard instead of the mouse. Shortcuts are disabled while you are typing in a field.
        </p>
        <dl className="help-list">
          {SHORTCUTS.map((shortcut) => (
            <div className="help-row" key={shortcut.id}>
              <dt className="help-keys">
                {shortcut.chords.map((chord) => (
                  <span className="help-chord" key={chord.join('+')}>
                    {chord.map((key, index) => (
                      <Fragment key={key}>
                        {index > 0 && <span aria-hidden="true">+</span>}
                        <kbd>{key}</kbd>
                      </Fragment>
                    ))}
                  </span>
                ))}
              </dt>
              <dd className="help-label-text">{shortcut.label}</dd>
            </div>
          ))}
        </dl>
      </motion.div>
    </motion.dialog>
  )
}

export function HelpSheet({ open, onClose }: HelpSheetProps) {
  return <AnimatePresence>{open && <HelpDialog key="help" onClose={onClose} />}</AnimatePresence>
}
