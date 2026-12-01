export const AUTH = {
    LOGIN: "/auth/login",
    SIGNUP: "/auth/signup",
}

export const PROJECTS = {
    GET_PROJECTS: "/projects",
    FETCH_PROJECT: (projectId: string) => `/projects/${projectId}`,
    CREATE_PROJECT: "/projects",
    UPDATE_PROJECT: (projectId: string) => `/projects/${projectId}`,
    DELETE_PROJECT: (projectId: string) => `/projects/${projectId}`,
}

export const TASKS = {
    CREATE: "/tasks/create",
    UPDATE: (taskId: string) => `/tasks/${taskId}`,
    DELETE: (taskId: string) => `/tasks/${taskId}`,
    FETCH: (taskId: string) => `/tasks/${taskId}`,
    GET: "/tasks"
}