import type { RequestHandler } from 'express'
import type { ParamsDictionary } from 'express-serve-static-core'
import { z } from 'zod'

export function validateRequest<TSchema extends z.ZodType>(
  schema: TSchema,
): RequestHandler<ParamsDictionary, unknown, z.output<TSchema>> {
  return (req, res, next) => {
    const result = schema.safeParse(req.body)

    if (!result.success) {
      res.status(400).json({
        status: 'error',
        message: 'Request validation failed.',
        errors: result.error.issues.map((issue) => ({
          field: issue.path.length > 0 ? issue.path.join('.') : 'body',
          message: issue.message,
        })),
      })
      return
    }

    req.body = result.data
    next()
  }
}
