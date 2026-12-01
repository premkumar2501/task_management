import express from 'express'
import { errorHandler } from './middleware/error.middleware.js'
import { authRoutes } from './routes/auth.routes.js'

export const app = express()

app.use(express.json())
app.use('/api/auth', authRoutes)

app.get('/health', (_request, response) => {
  response.status(200).json({ status: 'ok' })
})

app.use(errorHandler)
