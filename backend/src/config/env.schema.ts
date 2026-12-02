import { z } from 'zod'

export const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65_535).default(3000),
  CORS_ORIGINS: z.string()
    .default('http://localhost:5173,https://task-management-ivory-beta.vercel.app')
    .transform((value) => value.split(',').map((origin) => origin.trim()).filter(Boolean))
    .pipe(z.array(z.string().url()).min(1, 'At least one CORS origin is required')),
  DATABASE_URL: z.string()
    .url()
    .refine(
      (value) => value.startsWith('postgresql://') || value.startsWith('postgres://'),
      'DATABASE_URL must use the PostgreSQL protocol',
    ),
  JWT_SECRET: z.string().min(32, 'JWT_SECRET must be at least 32 characters'),
  JWT_EXPIRES_IN: z.string()
    .regex(/^\d+(?:ms|s|m|h|d|w|y)$/i, 'JWT_EXPIRES_IN must be a duration such as 15m or 1d')
    .default('1d'),
})

export type AppEnv = z.infer<typeof envSchema>
