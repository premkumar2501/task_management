import { describe, expect, it } from 'vitest'
import { comparePassword, hashPassword } from '../src/utils/password.js'

describe('password utilities', () => {
  it('hashes passwords and compares the original value', async () => {
    const password = 'secure-password'
    const passwordHash = await hashPassword(password)

    expect(passwordHash).not.toBe(password)
    await expect(comparePassword(password, passwordHash)).resolves.toBe(true)
    await expect(comparePassword('different-password', passwordHash)).resolves.toBe(false)
  })
})
