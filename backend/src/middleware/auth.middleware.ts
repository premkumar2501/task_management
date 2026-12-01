import type { RequestHandler } from 'express'
import jwt from 'jsonwebtoken'
import { verifyJwt } from '../utils/jwt.js'

export const authenticate: RequestHandler = (req, res, next) => {
  const authorization = req.get('authorization')
  const match = authorization?.match(/^Bearer\s+(\S+)$/i)

  if (!match?.[1]) {
    res.status(401).json({ status: 'error', message: 'A valid Bearer token is required.' })
    return
  }

  try {
    req.user = verifyJwt(match[1])
    next()
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      res.status(401).json({ status: 'error', message: 'The authentication token is invalid or expired.' })
      return
    }

    next(error)
  }
}

export const authMiddleware = authenticate
