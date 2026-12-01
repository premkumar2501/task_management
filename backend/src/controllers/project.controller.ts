import type { RequestHandler } from "express";
import type { ParamsDictionary } from "express-serve-static-core";
import {
  createProject as createProjectRecord,
  deleteProject as deleteProjectRecord,
  getProject as getProjectRecord,
  getProjects as getProjectRecords,
  updateProject as updateProjectRecord,
} from "../services/project.service.js";
import type {
  CreateProjectInput,
  UpdateProjectInput,
} from "../validators/project.validator.js";
import {
  projectIdParamsSchema,
  projectQuerySchema,
} from "../validators/project.validator.js";
import { requireAuthenticatedUser } from "../utils/require-authenticated-user.js";

export const createProject: RequestHandler<
  ParamsDictionary,
  unknown,
  CreateProjectInput
> = async (req, res) => {
  const user = requireAuthenticatedUser(req);
  const project = await createProjectRecord(req.body, user.id);

  res.status(201).json({ status: "success", data: project });
};

export const getProjects: RequestHandler = async (req, res) => {
  const user = requireAuthenticatedUser(req);
  const pagination = projectQuerySchema.parse(req.query);
  const result = await getProjectRecords(user.id, pagination);

  res.status(200).json(result);
};

export const getProject: RequestHandler = async (req, res) => {
  const user = requireAuthenticatedUser(req);
  const { projectId } = projectIdParamsSchema.parse(req.params);
  const project = await getProjectRecord(projectId, user.id);

  res.status(200).json({ status: "success", data: project });
};

export const updateProject: RequestHandler<
  ParamsDictionary,
  unknown,
  UpdateProjectInput
> = async (req, res) => {
  const user = requireAuthenticatedUser(req);
  const { projectId } = projectIdParamsSchema.parse(req.params);
  const project = await updateProjectRecord(projectId, user.id, req.body);

  res.status(200).json({ status: "success", data: project });
};

export const deleteProject: RequestHandler = async (req, res) => {
  const user = requireAuthenticatedUser(req);
  const { projectId } = projectIdParamsSchema.parse(req.params);

  await deleteProjectRecord(projectId, user.id);
  res.status(204).end();
};
