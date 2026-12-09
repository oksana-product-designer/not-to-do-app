import type { AnchorHTMLAttributes } from 'react'
import { Link, type LinkProps } from 'react-router'
import styles from './TextLink.module.css'

// design.md 3.2 `link`: inline link, medium weight, always underlined
// (never color alone). Hover thickens the underline to 2px.
// Pass `to` for a page in the app, `href` for anything outside it.

type TextLinkProps = (LinkProps & { href?: never }) | (AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; to?: never })

export function TextLink(props: TextLinkProps) {
  if ('to' in props && props.to !== undefined) {
    const { className, ...rest } = props
    return <Link className={[styles.link, typeof className === 'string' ? className : ''].filter(Boolean).join(' ')} {...rest} />
  }
  const { className, ...rest } = props as AnchorHTMLAttributes<HTMLAnchorElement>
  return <a className={[styles.link, className ?? ''].filter(Boolean).join(' ')} {...rest} />
}
