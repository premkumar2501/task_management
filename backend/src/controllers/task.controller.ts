import type { RequestHandler } from "express";
import type { ParamsDictionary } from "express-serve-static-core";
import {
  createTask as createTaskRecord,
  deleteTask as deleteTaskRecord,
  getTask as getTaskRecord,
  getTasks as getTaskRecords,
  updateTask as updateTaskRecord,
} from "../services/task.service.js";
import type {
  CreateTaskInput,
  UpdateTaskInput,
} from "../validators/task.validator.js";
import {
  taskIdParamsSchema,
  taskQuerySchema,
} from "../validators/task.validator.js";
import { requireAuthenticatedUser } from "../utils/require-authenticated-user.js";

export const createTask: RequestHandler<
  ParamsDictionary,
  unknown,
  CreateTaskInput
> = async (req, res) => {
  const user = requireAuthenticatedUser(req);
  const task = await createTaskRecord(user.id, req.body);

  res.status(201).json({ status: "success", data: task });
};

export const getTasks: RequestHandler = async (req, res) => {
  const user = requireAuthenticatedUser(req);
  const filters = taskQuerySchema.parse(req.query);
  const result = await getTaskRecords(user.id, filters);

  res.status(200).json(result);
};

export const getTask: RequestHandler = async (req, res) => {
  const user = requireAuthenticatedUser(req);
  const { taskId } = taskIdParamsSchema.parse(req.params);
  const task = await getTaskRecord(taskId, user.id);

  res.status(200).json({ status: "success", data: task });
};

export const updateTask: RequestHandler<
  ParamsDictionary,
  unknown,
  UpdateTaskInput
> = async (req, res) => {
  const user = requireAuthenticatedUser(req);
  const { taskId } = taskIdParamsSchema.parse(req.params);
  const task = await updateTaskRecord(taskId, user.id, req.body);

  res.status(200).json({ status: "success", data: task });
};

export const deleteTask: RequestHandler = async (req, res) => {
  const user = requireAuthenticatedUser(req);
  const { taskId } = taskIdParamsSchema.parse(req.params);

  await deleteTaskRecord(taskId, user.id);
  res.status(204).end();
};
