import { useId, useLayoutEffect, useRef, type ReactNode } from 'react'
import { IconButton } from '../Button/Button.tsx'
import styles from './Dialog.module.css'

// design.md 6.14. The browser's own <dialog>: it keeps focus inside, closes on
// Escape and gives focus back to whatever opened it. Full screen on phones.
// Put data-autofocus on the field that should receive focus first.

type DialogProps = {
  title: string
  onClose: () => void
  children: ReactNode
}

export function Dialog({ title, onClose, children }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  // A layout effect, so closing runs while the dialog is still on the page;
  // otherwise the browser has nowhere to return focus from.
  useLayoutEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    dialog.showModal()
    dialog.querySelector<HTMLElement>('[data-autofocus]')?.focus()
    return () => dialog.close()
  }, [])

  return (
    <dialog
      ref={ref}
      className={styles.dialog}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
    >
      <header className={styles.header}>
        <h2 id={titleId} className="type-title-section">
          {title}
        </h2>
        <IconButton icon="close" label="Close" className={styles.close} onClick={onClose} />
      </header>
      {children}
    </dialog>
  )
}
