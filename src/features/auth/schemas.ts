import { z } from 'zod'

// One Zod schema per auth form (CLAUDE.md code rules). The form checks with it
// before calling Supabase, and the error messages here are what people see.
// PRD A1: name, email, password of at least 8 characters.

export const PASSWORD_MIN_LENGTH = 8

const email = z
  .string()
  .trim()
  .min(1, 'Enter your email.')
  .pipe(z.email('Enter an email like name@example.com.'))

const newPassword = z
  .string()
  .min(PASSWORD_MIN_LENGTH, `Use at least ${PASSWORD_MIN_LENGTH} characters.`)

export const signUpSchema = z.object({
  name: z.string().trim().min(1, 'Enter your name.').max(60, 'Keep it to 60 characters.'),
  email,
  password: newPassword,
  terms: z.literal(true, 'Agree to the Terms to continue.'),
})

export const logInSchema = z.object({
  email,
  password: z.string().min(1, 'Enter your password.'),
})

export const forgotSchema = z.object({ email })

export const resetSchema = z.object({ password: newPassword })

export type SignUpValues = z.infer<typeof signUpSchema>
export type LogInValues = z.infer<typeof logInSchema>

/** Field name to first error message, for showing under each field. */
export type FieldErrors<T> = Partial<Record<keyof T, string>>

export function fieldErrors<T>(error: z.ZodError<T> | z.ZodError<unknown>): FieldErrors<T> {
  const out: Record<string, string> = {}
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? '')
    if (key && !(key in out)) out[key] = issue.message
  }
  return out as FieldErrors<T>
}
