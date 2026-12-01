import { prisma } from "../config/prisma.js";
import type { TaskStatus } from "../generated/prisma/client.js";

async function getDashboardStats(userId: string) {
  const projectOwnership = { project: { ownerId: userId } };
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  const [totalTasks, todo, inProgress, done, overdueTasks] =
    await prisma.$transaction([
      prisma.task.count({ where: projectOwnership }),
      prisma.task.count({ where: { ...projectOwnership, status: "TODO" } }),
      prisma.task.count({
        where: { ...projectOwnership, status: "IN_PROGRESS" },
      }),
      prisma.task.count({ where: { ...projectOwnership, status: "DONE" } }),
      prisma.task.count({
        where: {
          ...projectOwnership,
          dueDate: { lt: today },
          status: { not: "DONE" },
        },
      }),
    ]);

  const tasksByStatus: Record<TaskStatus, number> = {
    TODO: todo,
    IN_PROGRESS: inProgress,
    DONE: done,
  };

  return { totalTasks, tasksByStatus, overdueTasks };
}

export default {
  getDashboardStats,
};
