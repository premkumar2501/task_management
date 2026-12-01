import { createContext } from 'react'
import type { Project, Task, TaskInput } from '../types'

export interface AppContextValue {
  projects: Project[]
  tasks: Task[]
  loading: boolean
  error: string
  clearError: () => void
  saveProject: (project: Omit<Project, 'id' | 'color'>, id?: string) => void
  deleteProject: (id: string) => void
  saveTask: (task: TaskInput, projectId: string, id?: string) => void
  deleteTask: (id: string) => void
  updateTaskStatus: (id: string, status: Task['status']) => void
}

export const AppContext = createContext<AppContextValue | null>(null)
