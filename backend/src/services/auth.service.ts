import { prisma } from "../config/prisma.js";
import type { SignupInput } from "../validators/auth.validator.js";
import { hashPassword } from "../utils/password.js";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
}

const publicUserSelect = {
  id: true,
  name: true,
  email: true,
} as const;

async function createUser(input: SignupInput): Promise<AuthUser> {
  const passwordHash = await hashPassword(input.password);

  return prisma.user.create({
    data: {
      name: input.name,
      email: input.email,
      passwordHash,
    },
    select: publicUserSelect,
  });
}

const getUserById = async (params: any): Promise<AuthUser | null> => {
  const user = await prisma.user.findUnique(params);
  return user;
};

export default {
  createUser,
  getUserById,
};
