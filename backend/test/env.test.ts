import { describe, expect, it } from 'vitest'
import { envSchema } from '../src/config/env.schema.js'

const validEnvironment = {
  DATABASE_URL: 'postgresql://user:password@localhost:5432/task_management?schema=public',
  JWT_SECRET: 'a-secure-test-secret-with-more-than-thirty-two-characters',
}

describe('environment configuration', () => {
  it('applies safe defaults to a valid environment', () => {
    const result = envSchema.safeParse(validEnvironment)

    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.PORT).toBe(3000)
      expect(result.data.NODE_ENV).toBe('development')
      expect(result.data.CORS_ORIGINS).toEqual(['http://localhost:5173'])
      expect(result.data.JWT_EXPIRES_IN).toBe('1d')
    }
  })

  it('rejects invalid ports, non-PostgreSQL URLs, and weak JWT secrets', () => {
    const result = envSchema.safeParse({
      PORT: '70000',
      DATABASE_URL: 'mysql://user:password@localhost:3306/tasks',
      JWT_SECRET: 'too-short',
    })

    expect(result.success).toBe(false)
  })

  it('rejects invalid JWT expiration durations', () => {
    const result = envSchema.safeParse({
      ...validEnvironment,
      JWT_EXPIRES_IN: 'tomorrow',
    })

    expect(result.success).toBe(false)
  })

  it('accepts multiple configured CORS origins', () => {
    const result = envSchema.safeParse({
      ...validEnvironment,
      CORS_ORIGINS: 'https://app.example.com, https://admin.example.com',
    })

    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.CORS_ORIGINS).toEqual([
        'https://app.example.com',
        'https://admin.example.com',
      ])
    }
  })

  it('rejects invalid or empty CORS origins', () => {
    expect(
      envSchema.safeParse({
        ...validEnvironment,
        CORS_ORIGINS: 'not-a-url',
      }).success,
    ).toBe(false)
    expect(
      envSchema.safeParse({
        ...validEnvironment,
        CORS_ORIGINS: ' , ',
      }).success,
    ).toBe(false)
  })
})
