import { describe, expect, it } from 'vitest'
import { createTaskSchema, taskQuerySchema, updateTaskSchema } from '../src/validators/task.validator.js'

describe('task request schemas', () => {
  it('coerces pagination values and applies defaults', () => {
    const result = taskQuerySchema.safeParse({
      status: 'IN_PROGRESS',
      search: ' design ',
      page: '2',
      limit: '25',
      dueDate: '2026-12-01',
    })

    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data).toMatchObject({
        status: 'IN_PROGRESS',
        search: 'design',
        page: 2,
        limit: 25,
        dueDate: '2026-12-01',
      })
    }
  })

  it('accepts clearing an assignee and rejects empty updates', () => {
    const createResult = createTaskSchema.safeParse({
      projectId: '00000000-0000-4000-8000-000000000101',
      title: 'Review designs',
      dueDate: '2026-12-10',
      assignedTo: null,
    })

    expect(createResult.success).toBe(true)
    if (createResult.success) {
      expect(createResult.data.dueDate).toBeInstanceOf(Date)
      expect(createResult.data.assignedTo).toBeNull()
    }

    expect(updateTaskSchema.safeParse({}).success).toBe(false)
  })

  it('rejects missing and malformed due dates', () => {
    expect(createTaskSchema.safeParse({
      projectId: '00000000-0000-4000-8000-000000000101',
      title: 'No due date',
    }).success).toBe(false)
    expect(createTaskSchema.safeParse({
      projectId: '00000000-0000-4000-8000-000000000101',
      title: 'Invalid due date',
      dueDate: null,
    }).success).toBe(false)
  })
})
