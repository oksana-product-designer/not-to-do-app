import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { Avatar } from '../Avatar/Avatar.tsx'
import styles from './Header.module.css'

// design.md 6.6. Archive and Settings join the list with their own stories.
export function AvatarMenu({ name, onLogOut }: { name: string; onLogOut: () => void }) {
  const [open, setOpen] = useState(false)
  const menuId = useId()
  const root = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const menu = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    menu.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus()
    const closeOutside = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', closeOutside)
    return () => document.removeEventListener('pointerdown', closeOutside)
  }, [open])

  function handleKeyDown(event: KeyboardEvent) {
    const items = [...(menu.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [])]
    const current = items.indexOf(document.activeElement as HTMLElement)
    const moves: Record<string, number> = { ArrowDown: current + 1, ArrowUp: current - 1, Home: 0, End: -1 }
    if (event.key === 'Escape') {
      setOpen(false)
      trigger.current?.focus()
    } else if (event.key === 'Tab') {
      setOpen(false)
    } else if (event.key in moves) {
      event.preventDefault()
      items.at((moves[event.key] ?? 0) % items.length)?.focus()
    }
  }

  return (
    <div ref={root} className={styles.menuRoot}>
      <button
        ref={trigger}
        type="button"
        className={styles.trigger}
        aria-label="Account menu"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => setOpen((shown) => !shown)}
      >
        <Avatar size="small" name={name} />
      </button>
      {open && (
        <div ref={menu} id={menuId} role="menu" aria-label="Account menu" className={styles.menu} onKeyDown={handleKeyDown}>
          <button type="button" role="menuitem" tabIndex={-1} className={`${styles.item} type-value`} onClick={onLogOut}>
            Log out
          </button>
        </div>
      )}
    </div>
  )
}
