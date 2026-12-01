import { useEffect, useState } from "react";
import {
  ArrowLeft,
  CalendarDays,
  LayoutGrid,
  List,
  Plus,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import { Link, useParams } from "react-router-dom";
import KanbanBoard from "../components/KanbanBoard";
import TaskModal from "../components/TaskModal";
import TaskTable from "../components/TaskTable";
import SelectField from "../components/ui/SelectField";
import type { Task, TaskInput } from "../types";
import { apiClient } from "../utils/apiClient";
import {
  mapProject,
  mapTask,
  toApiTaskInput,
  type ApiEnvelope,
  type ApiProject,
  type ApiTask,
  type ApiTaskPriority,
  type ApiTaskStatus,
  type PaginatedResponse,
} from "../utils/apiModels";

const pageSize = 10;
const filterSelectClass =
  "inline-flex h-10 w-full items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 text-[11px] text-slate-600 outline-none transition focus:border-brand-400 focus:ring-4 focus:ring-brand-100 sm:w-auto";

export default function TasksPage() {
  const { projectId = "" } = useParams();
  const [project, setProject] = useState<ReturnType<typeof mapProject> | null>(
    null,
  );
  const [tasks, setTasks] = useState<Task[]>([]);
  const [meta, setMeta] = useState<PaginatedResponse<ApiTask>["meta"] | null>(
    null,
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [view, setView] = useState<"board" | "list">("board");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [status, setStatus] = useState<ApiTaskStatus | "">("");
  const [priority, setPriority] = useState<ApiTaskPriority | "">("");
  const [dueBefore, setDueBefore] = useState("");
  const [page, setPage] = useState(1);
  const [modalTask, setModalTask] = useState<Task | null | undefined>(
    undefined,
  );

  useEffect(() => {
    const timer = window.setTimeout(
      () => setDebouncedSearch(search.trim()),
      300,
    );
    return () => window.clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    if (!projectId) return;
    let active = true;
    const timer = window.setTimeout(() => {
      async function loadProjectTasks() {
        setLoading(true);
        setError("");

        const query = new URLSearchParams({
          page: String(page),
          limit: String(pageSize),
        });
        if (status) query.set("status", status);
        if (priority) query.set("priority", priority);
        if (debouncedSearch) query.set("search", debouncedSearch);
        if (dueBefore) query.set("dueBefore", dueBefore);

        const [projectResult, taskResult] = await Promise.all([
          apiClient<ApiEnvelope<ApiProject>>(
            `/projects/${encodeURIComponent(projectId)}`,
          ),
          apiClient<PaginatedResponse<ApiTask>>(
            `/projects/${encodeURIComponent(projectId)}/tasks?${query}`,
          ),
        ]);
        if (!active) return;

        if (projectResult.error || !projectResult.data?.data) {
          setProject(null);
          setError(
            projectResult.error ??
              "The server returned an invalid project response.",
          );
          setTasks([]);
          setMeta(null);
          setLoading(false);
          return;
        }
        setProject(mapProject(projectResult.data.data));

        if (taskResult.error || !taskResult.data) {
          setError(
            taskResult.error ?? "The server returned an invalid task response.",
          );
          setTasks([]);
          setMeta(null);
          setLoading(false);
          return;
        }

        setTasks(taskResult.data.data.map(mapTask));
        setMeta(taskResult.data.meta);
        setLoading(false);
        const lastPage = Math.max(1, taskResult.data.meta.totalPages);
        if (page > lastPage) setPage(lastPage);
      }
      void loadProjectTasks();
    }, 0);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [
    projectId,
    page,
    status,
    priority,
    debouncedSearch,
    dueBefore,
    refreshKey,
  ]);

  async function save(input: TaskInput): Promise<string | null> {
    const isEditing = Boolean(modalTask?.id);
    const result = await apiClient<ApiEnvelope<ApiTask>>(
      isEditing
        ? `/tasks/${encodeURIComponent(modalTask?.id ?? "")}`
        : "/tasks/create",
      {
        method: isEditing ? "PUT" : "POST",
        body: toApiTaskInput(input, isEditing ? undefined : projectId),
      },
    );
    if (result.error) return result.error;
    if (!result.data?.data) return "The server returned an invalid task response.";

    const updatedTask = mapTask(result.data.data);
    if (isEditing) {
      setTasks((current) =>
        current.map((task) => (task.id === updatedTask.id ? updatedTask : task)),
      );
      setSuccess("Task updated.");
    } else {
      setSuccess("Task created.");
    }
    setModalTask(undefined);
    setRefreshKey((current) => current + 1);
    return null;
  }

  async function deleteTask(task: Task) {
    if (!window.confirm(`Delete “${task.title}”?`)) return;
    setError("");
    const result = await apiClient<null>(
      `/tasks/${encodeURIComponent(task.id)}`,
      { method: "DELETE" },
    );
    if (result.error) {
      setError(result.error);
      return;
    }
    setTasks((current) => current.filter((item) => item.id !== task.id));
    setMeta((current) =>
      current ? { ...current, total: Math.max(0, current.total - 1) } : current,
    );
    setSuccess("Task deleted.");
    setRefreshKey((current) => current + 1);
  }

  const pageCount = Math.max(1, meta?.totalPages ?? 0);

  if (!project && !loading && !error) {
    return (
      <div className="mx-auto flex max-w-5xl flex-col items-center py-20 text-center">
        <h1 className="text-2xl font-semibold text-ink">Project not found</h1>
        <p className="mt-2 text-sm text-muted">
          It may have been deleted, or the link is out of date.
        </p>
        <Link
          className="mt-5 inline-flex h-10 items-center rounded-lg bg-brand-500 px-4 text-xs font-semibold text-white hover:bg-brand-600"
          to="/projects"
        >
          Back to projects
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl">
      <Link
        to="/projects"
        className="mb-5 inline-flex items-center gap-2 text-xs font-medium text-slate-500 transition hover:text-brand-600"
      >
        <ArrowLeft size={15} />
        All projects
      </Link>
      {error && (
        <div
          className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800"
          role="alert"
        >
          {error}
        </div>
      )}
      {success && (
        <div
          className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800"
          role="status"
        >
          {success}
        </div>
      )}
      <div className="mb-7 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="text-[10px] font-bold tracking-[0.16em] text-brand-500">
            PROJECT WORKSPACE
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            {project?.name ?? "Project tasks"}
          </h1>
          <p className="mt-2 text-sm text-muted">
            {project?.description || "A shared space to keep your work moving."}
          </p>
        </div>
        <button
          onClick={() => setModalTask(null)}
          disabled={!project}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-brand-500 px-4 text-xs font-semibold text-white shadow-lg shadow-brand-500/20 transition hover:-translate-y-0.5 hover:bg-brand-600 disabled:opacity-50"
        >
          <Plus size={17} />
          Add task
        </button>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm shadow-slate-900/[0.03]">
        <div className="grid gap-2 sm:grid-cols-2 lg:flex lg:items-center">
          <label className="flex h-10 items-center gap-2 rounded-lg border border-slate-200 px-3 text-slate-400 focus-within:border-brand-400 focus-within:ring-4 focus-within:ring-brand-100 lg:w-52">
            <Search size={15} />
            <input
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="Search tasks…"
              aria-label="Search tasks by title"
              className="min-w-0 flex-1 bg-transparent text-xs text-slate-700 outline-none placeholder:text-slate-400"
            />
          </label>
          <div className="relative">
            <SlidersHorizontal
              size={13}
              className="pointer-events-none absolute left-3 top-1/2 z-10 -translate-y-1/2 text-slate-400"
            />
            <SelectField
              value={status}
              onChange={(value) => {
                setStatus(value as ApiTaskStatus | "");
                setPage(1);
              }}
              options={[
                { value: "TODO", label: "To Do" },
                { value: "IN_PROGRESS", label: "In Progress" },
                { value: "DONE", label: "Done" },
              ]}
              placeholder="All statuses"
              label="Filter by status"
              className={`${filterSelectClass} pl-8`}
            />
          </div>
          <SelectField
            value={priority}
            onChange={(value) => {
              setPriority(value as ApiTaskPriority | "");
              setPage(1);
            }}
            options={[
              { value: "HIGH", label: "High priority" },
              { value: "MEDIUM", label: "Medium priority" },
              { value: "LOW", label: "Low priority" },
            ]}
            placeholder="All priorities"
            label="Filter by priority"
            className={filterSelectClass}
          />
          <label className="flex h-10 items-center gap-2 rounded-lg border border-slate-200 px-3 text-slate-400 focus-within:border-brand-400 focus-within:ring-4 focus-within:ring-brand-100">
            <CalendarDays size={14} />
            <input
              type="date"
              value={dueBefore}
              onChange={(event) => {
                setDueBefore(event.target.value);
                setPage(1);
              }}
              aria-label="Show tasks due on or before"
              className="min-w-0 bg-transparent text-[10px] text-slate-600 outline-none"
            />
          </label>
          <div className="flex rounded-lg bg-slate-100 p-1 sm:col-span-2 lg:ml-auto">
            <button
              onClick={() => setView("board")}
              aria-label="Kanban board view"
              className={`inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-md px-3 text-[10px] transition lg:flex-none ${view === "board" ? "bg-white text-brand-600 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
            >
              <LayoutGrid size={14} />
              Board
            </button>
            <button
              onClick={() => setView("list")}
              aria-label="List view"
              className={`inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-md px-3 text-[10px] transition lg:flex-none ${view === "list" ? "bg-white text-brand-600 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
            >
              <List size={14} />
              List
            </button>
          </div>
        </div>
      </div>
      <p className="my-4 text-[11px] text-slate-400">
        {meta?.total ?? 0} {(meta?.total ?? 0) === 1 ? "task" : "tasks"}{" "}
        {search || status || priority || dueBefore
          ? "found"
          : "in this project"}
      </p>

      {loading ? (
        <div
          className="flex items-center justify-center gap-3 py-16 text-xs text-muted"
          role="status"
        >
          <span className="size-5 animate-spin rounded-full border-2 border-brand-100 border-t-brand-500" />
          Loading tasks…
        </div>
      ) : view === "board" ? (
        <KanbanBoard
          tasks={tasks}
          onEdit={setModalTask}
          onDelete={(task) => void deleteTask(task)}
          onAdd={() => setModalTask(null)}
        />
      ) : (
        <TaskTable
          tasks={tasks}
          onEdit={setModalTask}
          onDelete={(task) => void deleteTask(task)}
        />
      )}

      <div className="mt-4 flex items-center justify-between text-[11px] text-slate-500">
        <button
          className="inline-flex h-9 items-center rounded-lg border border-slate-200 bg-white px-3 font-medium transition hover:border-brand-200 hover:text-brand-600 disabled:opacity-40"
          disabled={page <= 1 || loading}
          onClick={() => setPage((current) => Math.max(1, current - 1))}
        >
          Previous
        </button>
        <span>
          Page <strong className="text-slate-700">{meta?.page ?? page}</strong>{" "}
          of <strong className="text-slate-700">{pageCount}</strong>
        </span>
        <button
          className="inline-flex h-9 items-center rounded-lg border border-slate-200 bg-white px-3 font-medium transition hover:border-brand-200 hover:text-brand-600 disabled:opacity-40"
          disabled={page >= pageCount || loading}
          onClick={() =>
            setPage((current) => Math.min(pageCount, current + 1))
          }
        >
          Next
        </button>
      </div>
      {modalTask !== undefined && (
        <TaskModal
          task={modalTask ?? undefined}
          onClose={() => setModalTask(undefined)}
          onSave={save}
        />
      )}
    </div>
  );
}
