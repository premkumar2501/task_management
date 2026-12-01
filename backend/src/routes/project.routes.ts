import { Router } from 'express'
import {
  createProject,
  deleteProject,
  getProject,
  getProjects,
  updateProject,
} from '../controllers/project.controller.js'
import { authMiddleware } from '../middleware/auth.middleware.js'
import {
  validateParams,
  validateQuery,
  validateRequest,
} from '../middleware/validate-request.middleware.js'
import {
  createProjectSchema,
  projectIdParamsSchema,
  projectQuerySchema,
  updateProjectSchema,
} from '../validators/project.validator.js'

export const projectRoutes = Router()

projectRoutes.post('/', authMiddleware, validateRequest(createProjectSchema), createProject)
projectRoutes.get('/', authMiddleware, validateQuery(projectQuerySchema), getProjects)
projectRoutes.get('/:projectId', authMiddleware, validateParams(projectIdParamsSchema), getProject)
projectRoutes.put('/:projectId', authMiddleware, validateParams(projectIdParamsSchema), validateRequest(updateProjectSchema), updateProject)
projectRoutes.delete('/:projectId', authMiddleware, validateParams(projectIdParamsSchema), deleteProject)
