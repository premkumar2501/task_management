import { Router } from 'express'
import { authRoutes } from './auth.routes.js'
import { dashboardRoutes } from './dashboard.routes.js'
import { projectRoutes } from './project.routes.js'
import { taskRoutes } from './task.routes.js'

const router = Router()

router.use('/auth', authRoutes)
router.use('/projects', projectRoutes)
router.use('/dashboard', dashboardRoutes)
router.use('/tasks', taskRoutes)

export default router