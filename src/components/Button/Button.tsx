import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Link, type LinkProps } from 'react-router'
import { Icon, type IconName } from '../Icon/Icon.tsx'
import styles from './Button.module.css'

// design.md 6.1. Pill button in four variants and two sizes.
// Use <Button> for actions and <ButtonLink> when it goes to another page.

export type ButtonVariant = 'primary' | 'secondary' | 'outlined' | 'danger'
export type ButtonSize = 'default' | 'compact'

type Shared = {
  variant?: ButtonVariant
  size?: ButtonSize
  /** Optional 24px icon, 8px before the label. */
  icon?: IconName
  /** Stretch to the width of the parent (auth cards, phones). */
  fullWidth?: boolean
  children: ReactNode
}

function buttonClass({ variant = 'primary', size = 'default', fullWidth = false }: Shared, extra?: string) {
  return [
    styles.button,
    styles[variant],
    size === 'compact' ? styles.compact : '',
    fullWidth ? styles.fullWidth : '',
    'type-button',
    extra ?? '',
  ]
    .filter(Boolean)
    .join(' ')
}

type ButtonProps = Shared & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'>

export function Button({ variant, size, icon, fullWidth, children, className, type = 'button', ...rest }: ButtonProps) {
  return (
    <button type={type} className={buttonClass({ variant, size, fullWidth, children }, className)} {...rest}>
      {icon && <Icon name={icon} />}
      <span>{children}</span>
    </button>
  )
}

type ButtonLinkProps = Shared & Omit<LinkProps, 'children'>

export function ButtonLink({ variant, size, icon, fullWidth, children, className, ...rest }: ButtonLinkProps) {
  return (
    <Link className={buttonClass({ variant, size, fullWidth, children }, typeof className === 'string' ? className : undefined)} {...rest}>
      {icon && <Icon name={icon} />}
      <span>{children}</span>
    </Link>
  )
}

type IconButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> & {
  icon: IconName
  /** Accessible name, read by screen readers ("Close", "Show password"). */
  label: string
}

// 24px icon in a 44px round hit area: dialog close, password eye.
export function IconButton({ icon, label, className, type = 'button', ...rest }: IconButtonProps) {
  return (
    <button type={type} aria-label={label} className={[styles.iconButton, className ?? ''].filter(Boolean).join(' ')} {...rest}>
      <Icon name={icon} />
    </button>
  )
}
