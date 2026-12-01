import type { Request } from 'express'
import { HttpError } from './http-error.js'

export function requireAuthenticatedUser(req: Pick<Request, 'user'>): NonNullable<Request['user']> {
  if (!req.user) {
    throw new HttpError(401, 'Authentication is required.')
  }

  return req.user
}
