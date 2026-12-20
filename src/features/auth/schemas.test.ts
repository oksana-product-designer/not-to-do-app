import { forgotSchema, logInSchema, resetSchema, signUpSchema } from './schemas'

const valid = { name: 'Oks', email: 'oks@example.com', password: '12345678', terms: true }

describe('sign up schema (PRD A1)', () => {
  it('accepts name, email, an 8 character password and the Terms box', () => {
    expect(signUpSchema.safeParse(valid).success).toBe(true)
  })

  it('refuses a password shorter than 8 characters', () => {
    const result = signUpSchema.safeParse({ ...valid, password: '1234567' })
    expect(result.success).toBe(false)
    expect(result.error?.issues[0]?.message).toBe('Use at least 8 characters.')
  })

  it('refuses a missing name, a bad email and an unticked Terms box', () => {
    const result = signUpSchema.safeParse({ name: ' ', email: 'nope', password: '12345678', terms: false })
    const paths = result.error?.issues.map((issue) => issue.path[0])
    expect(paths).toEqual(expect.arrayContaining(['name', 'email', 'terms']))
  })

  it('trims the email', () => {
    expect(signUpSchema.parse({ ...valid, email: '  oks@example.com ' }).email).toBe('oks@example.com')
  })
})

describe('other auth schemas', () => {
  it('log in needs an email and any password', () => {
    expect(logInSchema.safeParse({ email: 'a@b.co', password: 'x' }).success).toBe(true)
    expect(logInSchema.safeParse({ email: 'a@b.co', password: '' }).success).toBe(false)
  })

  it('forgot password needs a valid email', () => {
    expect(forgotSchema.safeParse({ email: 'a@b' }).success).toBe(false)
  })

  it('a new password needs 8 characters (PRD A3)', () => {
    expect(resetSchema.safeParse({ password: 'short' }).success).toBe(false)
    expect(resetSchema.safeParse({ password: 'long enough' }).success).toBe(true)
  })
})
