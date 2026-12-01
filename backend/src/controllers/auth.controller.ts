import type { RequestHandler } from 'express'
import type { ParamsDictionary } from 'express-serve-static-core'
import { prisma } from '../config/prisma.js'
import type { LoginInput, SignupInput } from '../validators/auth.validator.js'
import { comparePassword, hashPassword } from '../utils/password.js'
import { generateJwt } from '../utils/jwt.js'

type AuthResponse = {
  status: 'success'
  data: {
    user: {
      id: string
      name: string
      email: string
    }
    token: string
  }
}

export const signup: RequestHandler<ParamsDictionary, unknown, SignupInput> = async (req, res) => {
  const { name, email, password } = req.body
  const existingUser = await prisma.user.findUnique({
    where: { email },
    select: { id: true },
  })

  if (existingUser) {
    res.status(409).json({ status: 'error', message: 'An account with this email already exists.' })
    return
  }

  const passwordHash = await hashPassword(password)
  const user = await prisma.user.create({
    data: { name, email, passwordHash },
    select: { id: true, name: true, email: true },
  })
  const token = generateJwt({ id: user.id, email: user.email })

  res.status(201).json({
    status: 'success',
    data: { user, token },
  } satisfies AuthResponse)
}

export const login: RequestHandler<ParamsDictionary, unknown, LoginInput> = async (req, res) => {
  const { email, password } = req.body
  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, name: true, email: true, passwordHash: true },
  })

  if (!user || !(await comparePassword(password, user.passwordHash))) {
    res.status(401).json({ status: 'error', message: 'Email or password is incorrect.' })
    return
  }

  const token = generateJwt({ id: user.id, email: user.email })

  res.status(200).json({
    status: 'success',
    data: {
      user: { id: user.id, name: user.name, email: user.email },
      token,
    },
  } satisfies AuthResponse)
}
