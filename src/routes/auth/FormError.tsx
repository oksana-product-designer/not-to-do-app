import { Icon } from '../../components/Icon/Icon.tsx'
import styles from './AuthForms.module.css'

// One message for the whole form ("That email and password don’t match"),
// read out by screen readers as soon as it appears.
export function FormError({ message }: { message: string | null }) {
  return (
    <div role="alert" aria-live="assertive" className={styles.alertRegion}>
      {message && (
        <p className={`${styles.formError} type-error`}>
          <Icon name="alert" small />
          {message}
        </p>
      )}
    </div>
  )
}
