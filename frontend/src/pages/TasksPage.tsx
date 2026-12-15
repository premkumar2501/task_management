import { useCallback, useEffect, useState } from "react";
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
import KanbanBoard from "../components/tasks/KanbanBoard";
import TaskModal from "../components/tasks/TaskModal";
import TaskTable from "../components/tasks/TaskTable";
import ConfirmModal from "../components/ui/ConfirmModal";
import SelectField from "../components/ui/SelectField";
import type { Task, TaskInput, TaskStatus, Users } from "../types";
import { apiClient } from "../utils/apiClient";
import {
  mapProject,
  mapTask,
  toApiStatus,
  toApiTaskInput,
  type ApiEnvelope,
  type ApiProject,
  type ApiTask,
  type ApiTaskPriority,
  type ApiTaskStatus,
  type PaginatedResponse,
} from "../utils/apiModels";
import { Toast } from "../components/common/Toast";
import { PageHeader } from "../components/common/PageHeader";
import { PROJECTS, TASKS, USER } from "../utils/apiEndPoints";
import { ApiMethods } from "../utils/constant";
import { Pagination } from "../components/ui/Pagination";
import useDebounce from "../hooks/useDebounce";

const statusOptions = [
  { value: "ALL", label: "All statuses" },
  { value: "TODO", label: "To Do" },
  { value: "IN_PROGRESS", label: "In Progress" },
  { value: "DONE", label: "Done" },
];

const priorityOptions = [
  { value: "ALL", label: "All priorities" },
  { value: "HIGH", label: "High priority" },
  { value: "MEDIUM", label: "Medium priority" },
  { value: "LOW", label: "Low priority" },
];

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
  const [status, setStatus] = useState<ApiTaskStatus | "">("");
  const [priority, setPriority] = useState<ApiTaskPriority | "">("");
  const [dueBefore, setDueBefore] = useState("");
  const [page, setPage] = useState(1);
  const [modalTask, setModalTask] = useState<Task | null | undefined>(
    undefined,
  );
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null);
  const [users, setUsers] = useState<Users[]>([]);
  const [selectUser, setSelectUser] = useState<string>("");

  const debounceSearch = useDebounce(search, 300);
  const dismissToast = useCallback(() => {
    setError("");
    setSuccess("");
  }, []);

  async function fetchUser(search = undefined) {
    const queryUrl = search ? search : "";
    const response = (await apiClient(`${USER.FETCH + queryUrl}`, {
      method: ApiMethods.GET,
    })) as { data?: { data: Users[] } };
    if (response.data) {
      setUsers([{ id: "all", name: "ALL", email: "" }, ...response.data.data]);
    }
  }

  useEffect(() => {
    fetchUser();
    return () => setUsers([]);
  }, []);

  useEffect(() => {
    if (!projectId) return;
    let active = true;

    async function loadProjectTasks() {
      setLoading(true);
      setError("");

      try {
        const query = new URLSearchParams({
          page: String(page),
          limit: String(pageSize),
        });
        if (status) query.set("status", status);
        if (priority) query.set("priority", priority);
        if (debounceSearch) query.set("search", debounceSearch);
        if (dueBefore) query.set("dueBefore", dueBefore);
        if (selectUser !== "") query.set("assigneeId", selectUser);

        const [projectResult, taskResult] = await Promise.all([
          apiClient<ApiEnvelope<ApiProject>>(
            `${PROJECTS.GET_PROJECTS}/${encodeURIComponent(projectId)}`,
          ),
          apiClient<ApiEnvelope<PaginatedResponse<ApiTask>>>(
            `${PROJECTS.GET_PROJECTS}/${encodeURIComponent(projectId)}/tasks?${query}`,
          ),
        ]);
        if (!active) return;

        const apiProject = projectResult.data?.data;
        if (projectResult.error || !apiProject) {
          setProject(null);
          setError(
            projectResult.error ??
              "The server returned an invalid project response.",
          );
          setTasks([]);
          setMeta(null);
          return;
        }
        setProject(mapProject(apiProject));

        const taskPage = taskResult.data?.data;
        if (taskResult.error || !taskPage) {
          setError(
            taskResult.error ?? "The server returned an invalid task response.",
          );
          setTasks([]);
          setMeta(null);
          return;
        }
        setTasks(taskPage.data.map(mapTask));
        setMeta(taskPage.meta);
        const lastPage = Math.max(1, taskPage.meta.totalPages);
        if (page > lastPage) setPage(lastPage);
      } catch (loadError) {
        if (!active) return;
        setProject(null);
        setTasks([]);
        setMeta(null);
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Unable to load project tasks.",
        );
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadProjectTasks();

    return () => {
      active = false;
    };
  }, [
    projectId,
    page,
    status,
    priority,
    debounceSearch,
    dueBefore,
    refreshKey,
    selectUser,
  ]);

  async function save(input: TaskInput): Promise<string | null> {
    const isEditing = Boolean(modalTask?.id);
    const result = await apiClient<ApiEnvelope<ApiTask>>(
      isEditing ? TASKS.UPDATE(modalTask?.id || "") : TASKS.CREATE,
      {
        method: isEditing ? ApiMethods.PUT : ApiMethods.POST,
        body: toApiTaskInput(input, isEditing ? undefined : projectId),
      },
    );
    if (result.error) return result.error;
    if (!result.data?.data)
      return "The server returned an invalid task response.";

    const updatedTask = mapTask(result.data.data);
    if (isEditing) {
      setTasks((current) =>
        current.map((task) =>
          task.id === updatedTask.id ? updatedTask : task,
        ),
      );
      setSuccess("Task updated.");
    } else {
      setSuccess("Task created.");
    }
    setModalTask(undefined);
    setRefreshKey((current) => current + 1);
    return null;
  }

  async function updateTaskStatus(taskId: string, status: TaskStatus) {
    try {
      const result = await apiClient<ApiEnvelope<ApiTask>>(
        TASKS.UPDATE(taskId),
        {
          method: ApiMethods.PUT,
          body: {
            status: toApiStatus(status),
          },
        },
      );
      if (result.error) return result.error;
      if (!result.data?.data)
        return "The server returned an invalid task response.";
      const updatedTask = mapTask(result.data.data);

      setTasks((current) =>
        current.map((task) =>
          task.id === updatedTask.id ? updatedTask : task,
        ),
      );
      setSuccess("Task updated.");
    } catch (error) {
      console.error(error)
    }
  }

  async function deleteTask(task: Task): Promise<string | null> {
    setError("");
    const result = await apiClient<null>(TASKS.DELETE(task.id), {
      method: ApiMethods.DELETE,
    });
    if (result.error) return result.error;
    setTasks((current) => current.filter((item) => item.id !== task.id));
    setMeta((current) =>
      current ? { ...current, total: Math.max(0, current.total - 1) } : current,
    );
    setSuccess("Task deleted.");
    setRefreshKey((current) => current + 1);
    return null;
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
      {(error || success) && (
        <Toast
          message={error || success}
          type={error ? "error" : "success"}
          onDismiss={dismissToast}
        />
      )}
      <PageHeader
        title="Your Workspace"
        heading={project?.name ?? "Project tasks"}
        description={
          project?.description || "A shared space to keep your work moving."
        }
        action={setModalTask}
        icon={<Plus size={17} />}
        disabled={!project}
        buttonText="Add task"
      />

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
                setStatus(value === "ALL" ? "" : (value as ApiTaskStatus));
                setPage(1);
              }}
              options={statusOptions}
              placeholder="All statuses"
              label="Filter by status"
              className={`${filterSelectClass} pl-8`}
            />
          </div>
          <SelectField
            value={priority}
            onChange={(value) => {
              setPriority(value === "ALL" ? "" : (value as ApiTaskPriority));
              setPage(1);
            }}
            options={priorityOptions}
            placeholder="All priorities"
            label="Filter by priority"
            className={filterSelectClass}
          />
          <SelectField
            value={selectUser}
            onChange={(value) => {
              setSelectUser(value === "all" ? "" : value);
              setPage(1);
            }}
            options={(users as Users[]).map((value) => ({
              value: value.id,
              label: value.name,
            }))}
            placeholder="All users"
            label="Filter by user"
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
          onDelete={setTaskToDelete}
          onAdd={() => setModalTask(null)}
          updateTaskStatus={updateTaskStatus}
        />
      ) : (
        <TaskTable
          tasks={tasks}
          onEdit={setModalTask}
          onDelete={setTaskToDelete}
        />
      )}

      <Pagination
        page={page}
        pageCount={pageCount}
        loading={loading}
        meta={meta}
        setPage={setPage}
      />
      {modalTask !== undefined && (
        <TaskModal
          task={modalTask ?? undefined}
          onClose={() => setModalTask(undefined)}
          onSave={save}
        />
      )}
      {taskToDelete && (
        <ConfirmModal
          title={`Delete “${taskToDelete.title}”?`}
          description="This task will be permanently deleted. This action cannot be undone."
          confirmLabel="Delete task"
          onClose={() => setTaskToDelete(null)}
          onConfirm={() => deleteTask(taskToDelete)}
        />
      )}
    </div>
  );
}
