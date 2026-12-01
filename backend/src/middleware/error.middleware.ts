import type { ErrorRequestHandler } from 'express'
import { Prisma } from '../generated/prisma/client.js'
import { ZodError } from 'zod'
import { HttpError } from '../utils/http-error.js'

export const errorHandler: ErrorRequestHandler = (error: unknown, _req, res, _next) => {
  if (error instanceof HttpError) {
    res.status(error.statusCode).json({ status: 'error', message: error.message })
    return
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === 'P2002') {
      res.status(409).json({ status: 'error', message: 'A record with that value already exists.' })
      return
    }

    if (error.code === 'P2025') {
      res.status(404).json({ status: 'error', message: 'The requested record was not found.' })
      return
    }

    if (error.code === 'P2003') {
      res.status(409).json({ status: 'error', message: 'A related record could not be found.' })
      return
    }
  }

  if (error instanceof ZodError) {
    res.status(400).json({
      status: 'error',
      message: 'Request validation failed.',
      errors: error.issues.map((issue) => ({
        field: issue.path.length > 0 ? issue.path.join('.') : 'body',
        message: issue.message,
      })),
    })
    return
  }

  if (error instanceof SyntaxError && 'status' in error && error.status === 400) {
    res.status(400).json({ status: 'error', message: 'The request body contains invalid JSON.' })
    return
  }

  console.error('Unhandled API error:', error instanceof Error ? error.name : 'Unknown error')
  res.status(500).json({ status: 'error', message: 'An unexpected error occurred.' })
}
