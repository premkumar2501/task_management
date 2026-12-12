import { apiClient, type ApiResult } from "./apiClient";
import {
  mapProject,
  mapTask,
  type ApiProject,
  type ApiTask,
  type PaginatedResponse,
} from "./apiModels";
import type { Project, Task } from "../types";
import { PROJECTS, TASKS } from "./apiEndPoints";

const pageLimit = 100;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isPaginatedResponse<T>(value: unknown): value is PaginatedResponse<T> {
  if (!isRecord(value) || !Array.isArray(value.data) || !isRecord(value.meta)) {
    return false;
  }

  return (
    Number.isInteger(value.meta.total) &&
    Number.isInteger(value.meta.page) &&
    Number.isInteger(value.meta.limit) &&
    Number.isInteger(value.meta.totalPages)
  );
}

function getPaginatedResponse<T>(value: unknown): PaginatedResponse<T> | null {
  if (isPaginatedResponse<T>(value)) return value;
  if (!isRecord(value) || value.status !== "success" || !isRecord(value.data)) {
    return null;
  }

  if (isPaginatedResponse<T>(value.data)) return value.data;

  const projects = value.data.projects;
  return isPaginatedResponse<T>(projects) ? projects : null;
}

async function fetchAllPages<T>(path: string): Promise<ApiResult<T[]>> {
  const firstPage = await apiClient<unknown>(
    `${path}?page=1&limit=${pageLimit}`,
  );
  if (firstPage.error || !firstPage.data) {
    return {
      data: null,
      error: firstPage.error ?? "The server returned an invalid list response.",
      status: firstPage.status,
    };
  }

  const firstPageData = getPaginatedResponse<T>(firstPage.data);
  if (!firstPageData) {
    return {
      data: null,
      error: "The server returned an invalid list response.",
      status: firstPage.status,
    };
  }
  const { data: firstItems, meta } = firstPageData;

  const pageResults = await Promise.all(
    Array.from({ length: Math.max(0, meta.totalPages - 1) }, (_, index) =>
      apiClient<unknown>(
        `${path}?page=${index + 2}&limit=${pageLimit}`,
      ),
    ),
  );
  const items = [...firstItems];
  for (const result of pageResults) {
    if (result.error || !result.data) {
      return {
        data: null,
        error: result.error ?? "The server returned an invalid list response.",
        status: result.status,
      };
    }
    const pageData = getPaginatedResponse<T>(result.data);
    if (!pageData) {
      return {
        data: null,
        error: "The server returned an invalid list response.",
        status: result.status,
      };
    }
    items.push(...pageData.data);
  }

  return { data: items, error: null, status: firstPage.status };
}

export async function fetchAllProjects(): Promise<ApiResult<Project[]>> {
  const result = await fetchAllPages<ApiProject>(PROJECTS.GET_PROJECTS);
  if (result.error || !result.data) {
    return {
      data: null,
      error: result.error,
      status: result.status,
    };
  }
  return {
    ...result,
    data: result.data.map((project, index) => mapProject(project, index)),
  };
}

export async function fetchAllTasks(): Promise<ApiResult<Task[]>> {
  const result = await fetchAllPages<ApiTask>(TASKS.FETCH);
  if (result.error || !result.data) {
    return {
      data: null,
      error: result.error,
      status: result.status,
    };
  }
  return { ...result, data: result.data.map(mapTask) };
}


