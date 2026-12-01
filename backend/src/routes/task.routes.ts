import { Router } from 'express'
import {
  createTask,
  deleteTask,
  getTask,
  getTasks,
  updateTask,
} from '../controllers/task.controller.js'
import { authMiddleware } from '../middleware/auth.middleware.js'
import {
  validateParams,
  validateQuery,
  validateRequest,
} from '../middleware/validate-request.middleware.js'
import {
  createTaskSchema,
  taskIdParamsSchema,
  taskQuerySchema,
  updateTaskSchema,
} from '../validators/task.validator.js'

export const taskRoutes = Router()

taskRoutes.post('/create', authMiddleware, validateRequest(createTaskSchema), createTask)
taskRoutes.get('/', authMiddleware, validateQuery(taskQuerySchema), getTasks)
taskRoutes.get('/:taskId', authMiddleware, validateParams(taskIdParamsSchema), getTask)
taskRoutes.put(
  '/:taskId',
  authMiddleware,
  validateParams(taskIdParamsSchema),
  validateRequest(updateTaskSchema),
  updateTask,
)
taskRoutes.delete('/:taskId', authMiddleware, validateParams(taskIdParamsSchema), deleteTask)
