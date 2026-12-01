import { prisma } from '../config/prisma.js'
import type { LoginInput, SignupInput } from '../validators/auth.validator.js'
import { comparePassword, hashPassword } from '../utils/password.js'

export interface AuthUser {
  id: string
  name: string
  email: string
}

const publicUserSelect = {
  id: true,
  name: true,
  email: true,
} as const

export async function createUser(input: SignupInput): Promise<AuthUser | null> {
  const existingUser = await prisma.user.findUnique({
    where: { email: input.email },
    select: { id: true },
  })

  if (existingUser) {
    return null
  }

  const passwordHash = await hashPassword(input.password)

  return prisma.user.create({
    data: {
      name: input.name,
      email: input.email,
      passwordHash,
    },
    select: publicUserSelect,
  })
}

export async function authenticateUser(input: LoginInput): Promise<AuthUser | null> {
  const user = await prisma.user.findUnique({
    where: { email: input.email },
    select: {
      ...publicUserSelect,
      passwordHash: true,
    },
  })

  if (!user || !(await comparePassword(input.password, user.passwordHash))) {
    return null
  }

  return {
    id: user.id,
    name: user.name,
    email: user.email,
  }
}
