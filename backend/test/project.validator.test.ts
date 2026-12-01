import { describe, expect, it } from 'vitest'
import { createProjectSchema, projectQuerySchema, updateProjectSchema } from '../src/validators/project.validator.js'

describe('project request schemas', () => {
  it('trims project fields and allows clearing the description', () => {
    const createResult = createProjectSchema.safeParse({ name: '  Website refresh  ' })
    const updateResult = updateProjectSchema.safeParse({ description: null })

    expect(createResult.success).toBe(true)
    if (createResult.success) {
      expect(createResult.data.name).toBe('Website refresh')
    }

    expect(updateResult.success).toBe(true)
    if (updateResult.success) {
      expect(updateResult.data.description).toBeNull()
    }
  })

  it('rejects updates without any editable fields', () => {
    expect(updateProjectSchema.safeParse({}).success).toBe(false)
  })

  it('coerces and defaults project pagination', () => {
    const defaultResult = projectQuerySchema.safeParse({})
    const pagedResult = projectQuerySchema.safeParse({ page: '3', limit: '20' })

    expect(defaultResult.success).toBe(true)
    if (defaultResult.success) {
      expect(defaultResult.data).toEqual({ page: 1, limit: 10 })
    }

    expect(pagedResult.success).toBe(true)
    if (pagedResult.success) {
      expect(pagedResult.data).toEqual({ page: 3, limit: 20 })
    }
  })
})
