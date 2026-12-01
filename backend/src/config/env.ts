import 'dotenv/config'
import { envSchema } from './env.schema.js'

const parsedEnv = envSchema.safeParse(process.env)

if (!parsedEnv.success) {
  const details = parsedEnv.error.issues
    .map((issue) => `${issue.path.join('.') || 'environment'}: ${issue.message}`)
    .join('\n')

  throw new Error(`Invalid environment configuration:\n${details}`)
}

export const env = parsedEnv.data
