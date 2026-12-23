import styles from './Tag.module.css'

// design.md 6.10. Outlined pill with the project's name.
export function Tag({ children }: { children: string }) {
  return (
    <span className={`${styles.tag} type-tag`} title={children}>
      {children}
    </span>
  )
}
