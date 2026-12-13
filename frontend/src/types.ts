export type TaskStatus = "To Do" | "In Progress" | "Done";
export type TaskPriority = "High" | "Medium" | "Low";

export interface Project {
  id: string;
  name: string;
  description: string;
  color?: string;
  taskCount?: number;
}

export interface Task {
  id: string;
  projectId: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string;
  assignee: string;
  assigneeId: string;
}

export interface Users {
  id: string;
  name: string;
  email: string;
}

export type TaskInput = Omit<Task, "id" | "projectId">;
