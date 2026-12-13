import { prisma } from "../config/prisma.js";
import type { Prisma } from "../generated/prisma/client.js";
import type {
  CreateTaskInput,
  TaskQuery,
  UpdateTaskInput,
} from "../validators/task.validator.js";
import { HttpError } from "../utils/http-error.js";
import projectController from "../controllers/project.controller.js";
import authService from "./auth.service.js";

const taskSelect = {
  id: true,
  projectId: true,
  title: true,
  description: true,
  status: true,
  priority: true,
  dueDate: true,
  assignedToId: true,
  createdAt: true,
  updatedAt: true,
  assignedTo: {
    select: { id: true, name: true },
  },
  project: {
    select: { id: true, name: true },
  },
} satisfies Prisma.TaskSelect;

async function assertAssigneeExists(
  assignedToId: string | null,
): Promise<void> {
  if (assignedToId === null) {
    return;
  }
  const user = await authService.getUserById({
    where: { id: assignedToId },
    select: { id: true },
  });

  if (!user) {
    throw new HttpError(400, "The assigned user does not exist.");
  }
}

async function assertTaskOwner(taskId: string, userId: string): Promise<void> {
  const task = await prisma.task.findUnique({
    where: { id: taskId },
    select: {
      project: {
        select: { ownerId: true },
      },
    },
  });

  if (!task) {
    throw new HttpError(404, "Task not found.");
  }

  if (task.project.ownerId !== userId) {
    throw new HttpError(403, "You do not have permission to access this task.");
  }
}

async function createTask(userId: string, input: CreateTaskInput) {
  await projectController.isProjectExist(input.projectId, userId);
  await assertAssigneeExists(input.assignedTo ?? null);

  const data: Prisma.TaskUncheckedCreateInput = {
    projectId: input.projectId,
    title: input.title,
    dueDate: input.dueDate,
    ...(input.description !== undefined
      ? { description: input.description }
      : {}),
    ...(input.status !== undefined ? { status: input.status } : {}),
    ...(input.priority !== undefined ? { priority: input.priority } : {}),
    ...(input.assignedTo !== undefined
      ? { assignedToId: input.assignedTo }
      : {}),
  };

  return prisma.task.create({
    data,
    select: taskSelect,
  });
}

async function fetchTasks(
  userId: string,
  filters: TaskQuery & { projectId?: string },
) {
  const dueDateFilter: Prisma.DateTimeFilter = {};
  if (filters.dueDate) {
    const startOfDay = new Date(`${filters.dueDate}T00:00:00.000Z`);
    const startOfNextDay = new Date(startOfDay);
    startOfNextDay.setUTCDate(startOfNextDay.getUTCDate() + 1);
    dueDateFilter.gte = startOfDay;
    dueDateFilter.lt = startOfNextDay;
  }
  if (filters.dueBefore) {
    const endOfDay = new Date(`${filters.dueBefore}T00:00:00.000Z`);
    endOfDay.setUTCDate(endOfDay.getUTCDate() + 1);
    if (!dueDateFilter.lt || endOfDay < dueDateFilter.lt) {
      dueDateFilter.lt = endOfDay;
    }
  }

  const where: Prisma.TaskWhereInput = {
    project: { ownerId: userId },
    ...(filters.projectId ? { projectId: filters.projectId } : {}),
    ...(filters.status ? { status: filters.status } : {}),
    ...(filters.priority ? { priority: filters.priority } : {}),
    ...(Object.keys(dueDateFilter).length > 0
      ? { dueDate: dueDateFilter }
      : {}),
    ...(filters.assigneeId ? { assignedToId: filters.assigneeId } : {}),
    ...(filters.search
      ? { title: { contains: filters.search, mode: "insensitive" } }
      : {}),
  };
  const skip = (filters.page - 1) * filters.limit;

  const [total, tasks] = await prisma.$transaction([
    prisma.task.count({ where }),
    prisma.task.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip,
      take: filters.limit,
      select: taskSelect,
    }),
  ]);

  return {
    data: tasks,
    meta: {
      total,
      page: filters.page,
      limit: filters.limit,
      totalPages: Math.ceil(total / filters.limit),
    },
  };
}

async function getTask(taskId: string, userId: string) {
  const task = await prisma.task.findUnique({
    where: { id: taskId },
    select: {
      ...taskSelect,
      project: {
        select: { id: true, name: true, ownerId: true },
      },
    },
  });

  if (!task) {
    throw new HttpError(404, "Task not found.");
  }

  if (task.project.ownerId !== userId) {
    throw new HttpError(403, "You do not have permission to access this task.");
  }

  return {
    ...task,
    project: {
      id: task.project.id,
      name: task.project.name,
    },
  };
}

async function updateTask(
  taskId: string,
  userId: string,
  input: UpdateTaskInput,
) {
  await assertTaskOwner(taskId, userId);

  if (input.assignedTo !== undefined) {
    await assertAssigneeExists(input.assignedTo);
  }

  const data: Prisma.TaskUncheckedUpdateInput = {
    ...(input.title !== undefined ? { title: input.title } : {}),
    ...(input.description !== undefined
      ? { description: input.description }
      : {}),
    ...(input.status !== undefined ? { status: input.status } : {}),
    ...(input.priority !== undefined ? { priority: input.priority } : {}),
    ...(input.dueDate !== undefined ? { dueDate: input.dueDate } : {}),
    ...(input.assignedTo !== undefined
      ? { assignedToId: input.assignedTo }
      : {}),
  };

  return prisma.task.update({
    where: { id: taskId },
    data,
    select: taskSelect,
  });
}

async function deleteTask(taskId: string, userId: string): Promise<void> {
  await assertTaskOwner(taskId, userId);
  await prisma.task.delete({ where: { id: taskId } });
}

export default {
  createTask,
  fetchTasks,
  getTask,
  updateTask,
  deleteTask,
};
