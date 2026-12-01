import jwt, { type JwtPayload } from 'jsonwebtoken'
import { env } from '../config/env.js'

export interface AuthenticatedUser {
  id: string
  email: string
}

export interface AuthTokenPayload extends JwtPayload, AuthenticatedUser {}

function durationInSeconds(duration: string): number {
  const match = /^(\d+)(ms|s|m|h|d|w|y)$/i.exec(duration)
  const amountValue = match?.[1]
  const unitValue = match?.[2]?.toLowerCase()

  if (!amountValue || !unitValue) {
    throw new Error('JWT_EXPIRES_IN must be a positive duration.')
  }

  const amount = Number(amountValue)
  if (!Number.isSafeInteger(amount) || amount <= 0) {
    throw new Error('JWT_EXPIRES_IN must be a positive duration.')
  }

  let multiplier: number
  switch (unitValue) {
    case 'ms':
      multiplier = 0.001
      break
    case 's':
      multiplier = 1
      break
    case 'm':
      multiplier = 60
      break
    case 'h':
      multiplier = 3_600
      break
    case 'd':
      multiplier = 86_400
      break
    case 'w':
      multiplier = 604_800
      break
    case 'y':
      multiplier = 31_536_000
      break
    default:
      throw new Error('JWT_EXPIRES_IN must be a positive duration.')
  }

  return Math.max(1, Math.ceil(amount * multiplier))
}

export function generateJwt(user: AuthenticatedUser): string {
  return jwt.sign(
    { id: user.id, email: user.email },
    env.JWT_SECRET,
    { expiresIn: durationInSeconds(env.JWT_EXPIRES_IN) },
  )
}

export function verifyJwt(token: string): AuthTokenPayload {
  const payload = jwt.verify(token, env.JWT_SECRET)

  if (
    typeof payload !== 'object'
    || payload === null
    || typeof payload.id !== 'string'
    || typeof payload.email !== 'string'
  ) {
    throw new jwt.JsonWebTokenError('Token payload is invalid.')
  }

  return {
    id: payload.id,
    email: payload.email,
  }
}
