import { prisma } from "../config/prisma.js";
import type { Prisma } from "../generated/prisma/client.js";
import type {
  CreateProjectInput,
  ProjectQuery,
  UpdateProjectInput,
} from "../validators/project.validator.js";
import { HttpError } from "../utils/http-error.js";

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

export async function assertProjectOwner(
  projectId: string,
  userId: string,
): Promise<void> {
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    select: { ownerId: true },
  });

  if (!project) {
    throw new HttpError(404, "Project not found.");
  }

  if (project.ownerId !== userId) {
    throw new HttpError(
      403,
      "You do not have permission to access this project.",
    );
  }
}

export async function createProject(
  input: CreateProjectInput,
  ownerId: string,
) {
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

export async function getProjects(ownerId: string, pagination: ProjectQuery) {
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

export async function getProject(projectId: string, ownerId: string) {
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    select: projectSelect,
  });

  if (!project) {
    throw new HttpError(404, "Project not found.");
  }

  if (project.ownerId !== ownerId) {
    throw new HttpError(
      403,
      "You do not have permission to access this project.",
    );
  }

  return project;
}

export async function updateProject(
  projectId: string,
  ownerId: string,
  input: UpdateProjectInput,
) {
  await assertProjectOwner(projectId, ownerId);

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

export async function deleteProject(
  projectId: string,
  ownerId: string,
): Promise<void> {
  await assertProjectOwner(projectId, ownerId);
  await prisma.project.delete({ where: { id: projectId } });
}
