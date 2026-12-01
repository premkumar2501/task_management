import { prisma } from "../config/prisma.js";
import type { Prisma } from "../generated/prisma/client.js";
import type {
  CreateProjectInput,
  ProjectQuery,
  UpdateProjectInput,
} from "../validators/project.validator.js";

const projectSelect = {
  id: true,
  name: true,
  description: true,
  ownerId: true,
  createdAt: true,
  owner: {
    select: { id: true, name: true },
  },
  _count: {
    select: { tasks: true },
  },
} satisfies Prisma.ProjectSelect;

const getProjectById = async (
  projectId: string,
  select: Prisma.ProjectSelect,
) => {
  return prisma.project.findUnique({
    where: { id: projectId },
    select,
  });
};

async function createProject(input: CreateProjectInput, ownerId: string) {
  return prisma.project.create({
    data: {
      name: input.name,
      ownerId,
      ...(input.description !== undefined
        ? { description: input.description }
        : {}),
    },
    select: projectSelect,
  });
}

async function fetchProjects(ownerId: string, pagination: ProjectQuery) {
  const where: Prisma.ProjectWhereInput = { ownerId };
  const skip = (pagination.page - 1) * pagination.limit;

  const [total, projects] = await prisma.$transaction([
    prisma.project.count({ where }),
    prisma.project.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip,
      take: pagination.limit,
      select: projectSelect,
    }),
  ]);

  return {
    data: projects,
    meta: {
      total,
      page: pagination.page,
      limit: pagination.limit,
      totalPages: Math.ceil(total / pagination.limit),
    },
  };
}

async function updateProject(projectId: string, input: UpdateProjectInput) {
  const data: Prisma.ProjectUpdateInput = {
    ...(input.name !== undefined ? { name: input.name } : {}),
    ...(input.description !== undefined
      ? { description: input.description }
      : {}),
  };

  return prisma.project.update({
    where: { id: projectId },
    data,
    select: projectSelect,
  });
}

async function deleteProject(projectId: string): Promise<void> {
  await prisma.project.delete({ where: { id: projectId } });
}

export default {
  createProject,
  fetchProjects,
  getProjectById,
  updateProject,
  deleteProject,
};
