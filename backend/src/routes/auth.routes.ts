import { Router } from 'express'
import { login, signup } from '../controllers/auth.controller.js'
import { validateRequest } from '../middleware/validate-request.middleware.js'
import { loginSchema, signupSchema } from '../validators/auth.validator.js'

export const authRoutes = Router()

authRoutes.post('/signup', validateRequest(signupSchema), signup)
authRoutes.post('/login', validateRequest(loginSchema), login)
