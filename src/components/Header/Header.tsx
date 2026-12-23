import type { ReactNode } from 'react'
import { NavLink } from 'react-router'
import { Logo } from '../Logo/Logo.tsx'
import { AvatarMenu } from './AvatarMenu.tsx'
import styles from './Header.module.css'

// design.md 6.3. White pill: logo, centred links, avatar. The links follow
// the IA; Paper's "Analytics" is out of the MVP (PRD section 5).
const links = [
  { to: '/', label: 'Dashboard' },
  { to: '/not-to-dos', label: 'Not-to-do’s' },
  { to: '/projects', label: 'Projects' },
  { to: '/log', label: 'Activity log' },
]

type HeaderProps = {
  name: string
  onLogOut: () => void
  /** The running timer, shown before the avatar. */
  timer?: ReactNode
}

export function Header({ name, onLogOut, timer }: HeaderProps) {
  return (
    <header className={styles.header}>
      <div className={styles.side}>
        <Logo />
      </div>
      <nav className={styles.nav} aria-label="Main">
        {links.map(({ to, label }) => (
          <NavLink key={to} to={to} end className={`${styles.link} type-nav`}>
            {label}
          </NavLink>
        ))}
      </nav>
      <div className={`${styles.side} ${styles.end}`}>
        {timer}
        <AvatarMenu name={name} onLogOut={onLogOut} />
      </div>
    </header>
  )
}
