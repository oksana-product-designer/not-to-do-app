import styles from './Avatar.module.css'

// design.md 6.5. Small: the person's initials (photos come with story S2).
// Medium: an emoji on white, next to the greeting. Both are decorative.

type AvatarProps = { size: 'small'; name: string } | { size: 'medium'; emoji: string }

/** "Oks Popova" gives "OP". Uses whole characters, so emoji names don't break. */
function initials(name: string): string {
  const words = name.trim().split(/\s+/)
  const picked = words.length > 1 ? [words[0], words[words.length - 1]] : [words[0]]
  return picked.map((word) => [...(word ?? '')][0] ?? '').join('').toUpperCase()
}

export function Avatar(props: AvatarProps) {
  return props.size === 'small' ? (
    <span className={`${styles.avatar} ${styles.small} type-tag`} aria-hidden="true">
      {initials(props.name)}
    </span>
  ) : (
    <span className={`${styles.avatar} ${styles.medium}`} aria-hidden="true">
      {props.emoji}
    </span>
  )
}
