import type { RequestHandler } from "express";
import type { ParamsDictionary } from "express-serve-static-core";
import taskService from "../services/task.service.js";
import type {
  CreateTaskInput,
  UpdateTaskInput,
} from "../validators/task.validator.js";
import {
  taskIdParamsSchema,
  taskQuerySchema,
} from "../validators/task.validator.js";
import { projectIdParamsSchema } from "../validators/project.validator.js";
import projectController from "./project.controller.js";

const createTask: RequestHandler<
  ParamsDictionary,
  unknown,
  CreateTaskInput
> = async (req, res) => {
  const user = req.user as { id: string; email: string }
  const task = await taskService.createTask(user.id, req.body);

  res.status(201).json({ status: "success", data: task });
};

const fetchTasks: RequestHandler = async (req, res) => {
  const user = req.user as { id: string; email: string }
  const filters = taskQuerySchema.parse(req.query);
  const result = await taskService.fetchTasks(user.id, filters);

  res.status(200).json(result);
};

const getProjectTasks: RequestHandler = async (req, res) => {
  const user = req.user as { id: string; email: string }
  const { projectId } = projectIdParamsSchema.parse(req.params);
  await projectController.isProjectExist(projectId, user.id);
  const filters = taskQuerySchema.parse(req.query);
  const result = await taskService.fetchTasks(user.id, {
    ...filters,
    projectId,
  });

  res.status(200).json(result);
};

const getTask: RequestHandler = async (req, res) => {
  const user = req.user as { id: string; email: string }
  const { taskId } = taskIdParamsSchema.parse(req.params);
  const task = await taskService.getTask(taskId, user.id);

  res.status(200).json({ status: "success", data: task });
};

const updateTask: RequestHandler<
  ParamsDictionary,
  unknown,
  UpdateTaskInput
> = async (req, res) => {
  const user = req.user as { id: string; email: string }
  const { taskId } = taskIdParamsSchema.parse(req.params);
  const task = await taskService.updateTask(taskId, user.id, req.body);

  res.status(200).json({ status: "success", data: task });
};

const deleteTask: RequestHandler = async (req, res) => {
  const user = req.user as { id: string; email: string }
  const { taskId } = taskIdParamsSchema.parse(req.params);

  await taskService.deleteTask(taskId, user.id);
  res.status(204).end();
};

export default {
  createTask,
  fetchTasks,
  getProjectTasks,
  getTask,
  updateTask,
  deleteTask,
};
