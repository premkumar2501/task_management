export const Status = {
  TODO: "TODO",
  IN_PROGRESS: "IN_PROGRESS",
  DONE: "DONE",
} as const;

export const Priority = {
  LOW: "LOW",
  MEDIUM: "MEDIUM",
  HIGH: "HIGH",
} as const;

export const ApiMethods = {
  GET: "GET",
  POST: "POST",
  PUT: "PUT",
  PATCH: "PATCH",
  DELETE: "DELETE",
} as const;

export type Status = (typeof Status)[keyof typeof Status];
export type Priority = (typeof Priority)[keyof typeof Priority];
export type ApiMethod = (typeof ApiMethods)[keyof typeof ApiMethods];
