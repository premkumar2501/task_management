import { z } from 'zod'

const projectNameSchema = z.string()
  .trim()
  .min(1, 'Project name is required.')
  .max(120, 'Project name must be at most 120 characters.')

const projectDescriptionSchema = z.string()
  .trim()
  .max(2_000, 'Project description must be at most 2000 characters.')
  .nullable()

export const createProjectSchema = z.object({
  name: projectNameSchema,
  description: projectDescriptionSchema.optional(),
})

export const updateProjectSchema = createProjectSchema
  .partial()
  .refine((project) => Object.keys(project).length > 0, {
    message: 'At least one project field must be provided.',
  })

export const projectIdParamsSchema = z.object({
  projectId: z.uuid('Project id must be a valid UUID.'),
})

export const projectQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
})

export type CreateProjectInput = z.infer<typeof createProjectSchema>
export type UpdateProjectInput = z.infer<typeof updateProjectSchema>
export type ProjectQuery = z.infer<typeof projectQuerySchema>
