import { Router } from "express";
import taskController from "../controllers/task.controller.js";
import { authMiddleware } from "../middleware/auth.middleware.js";
import {
  validateParams,
  validateQuery,
  validateRequest,
} from "../middleware/validate.middleware.js";
import {
  createTaskSchema,
  taskIdParamsSchema,
  taskQuerySchema,
  updateTaskSchema,
} from "../validators/task.validator.js";

export const taskRoutes = Router();

taskRoutes.post(
  "/create",
  authMiddleware,
  validateRequest(createTaskSchema),
  taskController.createTask,
);
taskRoutes.get(
  "/",
  authMiddleware,
  validateQuery(taskQuerySchema),
  taskController.fetchTasks,
);
taskRoutes.get(
  "/:taskId",
  authMiddleware,
  validateParams(taskIdParamsSchema),
  taskController.getTask,
);
taskRoutes.put(
  "/:taskId",
  authMiddleware,
  validateParams(taskIdParamsSchema),
  validateRequest(updateTaskSchema),
  taskController.updateTask,
);
taskRoutes.delete(
  "/:taskId",
  authMiddleware,
  validateParams(taskIdParamsSchema),
  taskController.deleteTask,
);
