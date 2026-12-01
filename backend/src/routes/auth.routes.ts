import { Router } from 'express'
import authController from '../controllers/auth.controller.js'
import { validateRequest } from '../middleware/validate.middleware.js'
import { loginSchema, signupSchema } from '../validators/auth.validator.js'

export const authRoutes = Router()

authRoutes.post('/signup', validateRequest(signupSchema), authController.signup)
authRoutes.post('/login', validateRequest(loginSchema), authController.login)
