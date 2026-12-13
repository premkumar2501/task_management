import type { Project, Task, TaskInput, TaskPriority, TaskStatus } from "../types";

export type ApiTaskStatus = "TODO" | "IN_PROGRESS" | "DONE";
export type ApiTaskPriority = "LOW" | "MEDIUM" | "HIGH";

export interface ApiProject {
  id: string;
  name: string;
  description: string | null;
  _count: { tasks: number };
}

export interface ApiTask {
  id: string;
  projectId: string;
  title: string;
  description: string | null;
  status: ApiTaskStatus;
  priority: ApiTaskPriority;
  dueDate: string;
  assignedTo: { id: string; name: string } | null;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface ApiEnvelope<T> {
  status: "success";
  data: T;
}

export interface DashboardStats {
  totalTasks: number;
  tasksByStatus: Record<ApiTaskStatus, number>;
  overdueTasks: number;
}

const projectColors = ["violet", "blue", "amber", "green"];

export function mapProject(project: ApiProject, index = 0): Project {
  return {
    id: project.id,
    name: project.name,
    description: project.description ?? "",
    color: projectColors[index % projectColors.length],
    taskCount: project._count.tasks,
  };
}

export function mapTask(task: ApiTask): Task {
  const status: Record<ApiTaskStatus, TaskStatus> = {
    TODO: "To Do",
    IN_PROGRESS: "In Progress",
    DONE: "Done",
  };
  const priority: Record<ApiTaskPriority, TaskPriority> = {
    LOW: "Low",
    MEDIUM: "Medium",
    HIGH: "High",
  };

  return {
    id: task.id,
    projectId: task.projectId,
    title: task.title,
    description: task.description ?? "",
    status: status[task.status],
    priority: priority[task.priority],
    dueDate: task.dueDate.slice(0, 10),
    assignee: task.assignedTo?.name ?? "",
    assigneeId: task.assignedTo?.id ?? ""
  };
}

export function toApiStatus(status: TaskStatus): ApiTaskStatus {
  const values: Record<TaskStatus, ApiTaskStatus> = {
    "To Do": "TODO",
    "In Progress": "IN_PROGRESS",
    Done: "DONE",
  };
  return values[status];
}

export function toApiPriority(priority: TaskPriority): ApiTaskPriority {
  const values: Record<TaskPriority, ApiTaskPriority> = {
    Low: "LOW",
    Medium: "MEDIUM",
    High: "HIGH",
  };
  return values[priority];
}

export function toApiTaskInput(
  input: TaskInput,
  projectId?: string,
): {
  projectId?: string;
  title: string;
  description: string;
  status: ApiTaskStatus;
  priority: ApiTaskPriority;
  dueDate: string;
  assignedTo: string
} {
  return {
    ...(projectId ? { projectId } : {}),
    title: input.title,
    description: input.description,
    status: toApiStatus(input.status),
    priority: toApiPriority(input.priority),
    dueDate: input.dueDate,
    assignedTo: input.assigneeId
  };
}
