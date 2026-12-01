import type { RequestHandler } from "express";
import type { ParamsDictionary } from "express-serve-static-core";
import projectService from "../services/project.service.js";
import type {
  CreateProjectInput,
  UpdateProjectInput,
} from "../validators/project.validator.js";
import {
  projectIdParamsSchema,
  projectQuerySchema,
} from "../validators/project.validator.js";
import { HttpError } from "../utils/http-error.js";
import type { Prisma } from "../generated/prisma/client.js";
import { successResponse } from "../utils/apiResponse.js";

async function isProjectExist(
  projectId: string,
  userId: string,
): Promise<void> {
  const project = await projectService.getProjectById(projectId, {
    ownerId: true,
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

const createProject: RequestHandler<
  ParamsDictionary,
  unknown,
  CreateProjectInput
> = async (req, res) => {
  const user = req.user as { id: string; email: string };
  const project = await projectService.createProject(req.body, user.id);
  successResponse(res, 201, { project });
};

const fetchProjects: RequestHandler = async (req, res) => {
  const user = req.user as { id: string; email: string };
  const pagination = projectQuerySchema.parse(req.query);
  const result = await projectService.fetchProjects(user.id, pagination);

  successResponse(res, 200, { projects: result });
};

const getProject: RequestHandler = async (req, res) => {
  const user = req.user as { id: string; email: string };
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
  const { projectId } = projectIdParamsSchema.parse(req.params);
  const project = await projectService.getProjectById(projectId, projectSelect);
  if (!project) {
    throw new HttpError(404, "Project not found.");
  }

  if (project.ownerId !== user.id) {
    throw new HttpError(
      403,
      "You do not have permission to access this project.",
    );
  }
  successResponse(res, 200, { project });
};

const updateProject: RequestHandler<
  ParamsDictionary,
  unknown,
  UpdateProjectInput
> = async (req, res) => {
  const user = req.user as { id: string; email: string };
  const { projectId } = projectIdParamsSchema.parse(req.params);
  await isProjectExist(projectId, user.id);
  const project = await projectService.updateProject(projectId, req.body);

  successResponse(res, 200, { project });
};

const deleteProject: RequestHandler = async (req, res) => {
  const { projectId } = projectIdParamsSchema.parse(req.params);
  const user = req.user as { id: string; email: string };
  await isProjectExist(projectId, user.id);
  await projectService.deleteProject(projectId);
  successResponse(res, 204, { message: "Project deleted successfully." });
};

export default {
  createProject,
  fetchProjects,
  getProject,
  updateProject,
  deleteProject,
  isProjectExist,
};
