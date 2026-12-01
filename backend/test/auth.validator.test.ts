import { describe, expect, it } from 'vitest'
import { loginSchema, signupSchema } from '../src/validators/auth.validator.js'

describe('authentication request schemas', () => {
  it('normalizes signup name and email', () => {
    const result = signupSchema.safeParse({
      name: '  Alex Morgan  ',
      email: '  ALEX@example.com ',
      password: 'secure-password',
    })

    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.name).toBe('Alex Morgan')
      expect(result.data.email).toBe('alex@example.com')
    }
  })

  it('rejects malformed login fields and bcrypt-overlong passwords', () => {
    const result = loginSchema.safeParse({
      email: 'not-an-email',
      password: 'é'.repeat(37),
    })

    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues.map((issue) => issue.path[0])).toEqual(['email', 'password'])
    }
  })
})
