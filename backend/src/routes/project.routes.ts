import { Router } from "express";
import projectController from "../controllers/project.controller.js";
import taskController from "../controllers/task.controller.js";
import { authMiddleware } from "../middleware/auth.middleware.js";
import {
  validateParams,
  validateQuery,
  validateRequest,
} from "../middleware/validate.middleware.js";
import {
  createProjectSchema,
  projectIdParamsSchema,
  projectQuerySchema,
  updateProjectSchema,
} from "../validators/project.validator.js";
import { taskQuerySchema } from "../validators/task.validator.js";

export const projectRoutes = Router();

projectRoutes.post(
  "/",
  authMiddleware,
  validateRequest(createProjectSchema),
  projectController.createProject,
);
projectRoutes.get(
  "/",
  authMiddleware,
  validateQuery(projectQuerySchema),
  projectController.fetchProjects,
);
projectRoutes.get(
  "/:projectId/tasks",
  authMiddleware,
  validateParams(projectIdParamsSchema),
  validateQuery(taskQuerySchema),
  taskController.getProjectTasks,
);
projectRoutes.get(
  "/:projectId",
  authMiddleware,
  validateParams(projectIdParamsSchema),
  projectController.getProject,
);
projectRoutes.put(
  "/:projectId",
  authMiddleware,
  validateParams(projectIdParamsSchema),
  validateRequest(updateProjectSchema),
  projectController.updateProject,
);
projectRoutes.delete(
  "/:projectId",
  authMiddleware,
  validateParams(projectIdParamsSchema),
  projectController.deleteProject,
);
