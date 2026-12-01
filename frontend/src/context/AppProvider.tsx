import { useEffect, useMemo, useState, type ReactNode } from "react";
import { initialProjects, initialTasks } from "../mockData";
import type { AppContextValue } from "./appContext";
import { AppContext } from "./appContext";
import type { Project, Task } from "../types";

function readStored<T>(key: string, fallback: T): T {
  const raw = localStorage.getItem(key);
  return raw ? (JSON.parse(raw) as T) : fallback;
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(() => {
      try {
        const storedProjects = readStored<Project[]>(
          "taskflow-projects",
          initialProjects,
        );
        const storedTasks = readStored<Task[]>("taskflow-tasks", initialTasks);
        if (active) {
          setProjects(storedProjects);
          setTasks(storedTasks);
        }
      } catch {
        if (active)
          setError(
            "We couldn’t load your saved workspace. Your sample workspace is ready to use.",
          );
      } finally {
        if (active) setLoading(false);
      }
    }, 420);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, []);

  const value = useMemo<AppContextValue>(() => {
    function persist(nextProjects: Project[], nextTasks: Task[]) {
      try {
        localStorage.setItem("taskflow-projects", JSON.stringify(nextProjects));
        localStorage.setItem("taskflow-tasks", JSON.stringify(nextTasks));
      } catch {
        setError(
          "Your changes could not be saved in this browser. Check that local storage is available.",
        );
      }
    }

    return {
      projects,
      tasks,
      loading,
      error,
      clearError: () => setError(""),
      saveProject: (input, id) => {
        let nextProjects: Project[];
        if (id) {
          nextProjects = projects.map((project) =>
            project.id === id ? { ...project, ...input } : project,
          );
        } else {
          const colors = ["violet", "blue", "amber", "green"];
          const project: Project = {
            ...input,
            id: `project-${crypto.randomUUID()}`,
            color: colors[projects.length % colors.length],
          };
          nextProjects = [...projects, project];
        }
        setProjects(nextProjects);
        persist(nextProjects, tasks);
      },
      deleteProject: (id) => {
        const nextProjects = projects.filter((project) => project.id !== id);
        const nextTasks = tasks.filter((task) => task.projectId !== id);
        setProjects(nextProjects);
        setTasks(nextTasks);
        persist(nextProjects, nextTasks);
      },
      saveTask: (input, projectId, id) => {
        const nextTasks = id
          ? tasks.map((task) => (task.id === id ? { ...task, ...input } : task))
          : [
              ...tasks,
              { ...input, projectId, id: `task-${crypto.randomUUID()}` },
            ];
        setTasks(nextTasks);
        persist(projects, nextTasks);
      },
      deleteTask: (id) => {
        const nextTasks = tasks.filter((task) => task.id !== id);
        setTasks(nextTasks);
        persist(projects, nextTasks);
      },
      updateTaskStatus: (id, status) => {
        const nextTasks = tasks.map((task) =>
          task.id === id ? { ...task, status } : task,
        );
        setTasks(nextTasks);
        persist(projects, nextTasks);
      },
    };
  }, [projects, tasks, loading, error]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
