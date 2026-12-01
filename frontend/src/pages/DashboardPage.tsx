import { useEffect, useState } from "react";
import {
  ArrowRight,
  Check,
  CircleAlert,
  CircleCheck,
  ListTodo,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/auth-context";
import { StatusPill } from "../components/TaskTable";
import { apiClient } from "../utils/apiClient";
import {
  type ApiEnvelope,
  type DashboardStats,
} from "../utils/apiModels";
import { fetchAllProjects, fetchAllTasks } from "../utils/workspaceApi";
import type { Project, Task } from "../types";

export default function DashboardPage() {
  const { user } = useAuth();
  const [dashboard, setDashboard] = useState<DashboardStats | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(() => {
      async function loadDashboard() {
        setLoading(true);
        setError("");
        const [statsResult, projectsResult, tasksResult] = await Promise.all([
          apiClient<ApiEnvelope<DashboardStats>>("/dashboard"),
          fetchAllProjects(),
          fetchAllTasks(),
        ]);
        if (!active) return;

        const stats = statsResult.data?.data;
        if (statsResult.error || !stats) {
          setError(
            statsResult.error ??
              "The server returned an invalid dashboard response.",
          );
        } else {
          setDashboard(stats);
        }
        if (projectsResult.error) {
          setError((current) => current || projectsResult.error || "");
        } else {
          setProjects(projectsResult.data ?? []);
        }
        if (tasksResult.error) {
          setError((current) => current || tasksResult.error || "");
        } else {
          setTasks(tasksResult.data ?? []);
        }
        setLoading(false);
      }
      void loadDashboard();
    }, 0);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [reloadKey]);

  const completed = dashboard?.tasksByStatus.DONE ?? 0;
  const pending =
    (dashboard?.tasksByStatus.TODO ?? 0) +
    (dashboard?.tasksByStatus.IN_PROGRESS ?? 0);
  const overdue = dashboard?.overdueTasks ?? 0;
  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
  const statusCounts = [
    {
      status: "To Do",
      amount: dashboard?.tasksByStatus.TODO ?? 0,
      color: "bg-slate-400",
    },
    {
      status: "In Progress",
      amount: dashboard?.tasksByStatus.IN_PROGRESS ?? 0,
      color: "bg-amber-400",
    },
    { status: "Done", amount: completed, color: "bg-emerald-500" },
  ];
  const upcoming = [...tasks]
    .filter((task) => task.status !== "Done")
    .sort((a, b) =>
      (a.dueDate || "9999-12-31").localeCompare(b.dueDate || "9999-12-31"),
    )
    .slice(0, 5);
  const stats = [
    {
      label: "Total tasks",
      note: "ACROSS ALL PROJECTS",
      value: dashboard?.totalTasks ?? 0,
      icon: ListTodo,
      iconClass: "bg-brand-50 text-brand-600",
    },
    {
      label: "Completed tasks",
      note: "NICE WORK",
      value: completed,
      icon: CircleCheck,
      iconClass: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Pending tasks",
      note: "KEEP IT MOVING",
      value: pending,
      icon: Check,
      iconClass: "bg-sky-50 text-sky-600",
    },
    {
      label: "Overdue tasks",
      note: "NEEDS A LOOK",
      value: overdue,
      icon: CircleAlert,
      iconClass: "bg-rose-50 text-rose-600",
    },
  ];

  return (
    <div className="mx-auto max-w-5xl">
      {error && (
        <div
          className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800"
          role="alert"
        >
          <span>{error}</span>
          <button
            className="font-semibold underline"
            onClick={() => setReloadKey((current) => current + 1)}
          >
            Try again
          </button>
        </div>
      )}
      {loading && (
        <div
          className="flex items-center justify-center gap-3 py-12 text-xs text-muted"
          role="status"
        >
          <span className="size-5 animate-spin rounded-full border-2 border-brand-100 border-t-brand-500" />
          Loading dashboard…
        </div>
      )}
      <div className="mb-8 flex flex-col justify-between gap-5 sm:mb-9 sm:flex-row sm:items-end">
        <div>
          <p className="text-[10px] font-bold tracking-[0.16em] text-brand-500">
            {today.toUpperCase()}
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            Good morning, {user?.name.split(/\s+/)[0] ?? "there"}{" "}
            <span className="text-amber-500">✳</span>
          </h1>
          <p className="mt-2 text-sm text-muted">
            Here’s a little snapshot of what’s moving today.
          </p>
        </div>
        <Link
          to="/projects"
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-600 transition hover:border-brand-200 hover:text-brand-600"
        >
          Browse projects <ArrowRight size={15} />
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map(({ label, note, value, icon: Icon, iconClass }) => (
          <article
            key={label}
            className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm shadow-slate-900/[0.03] sm:p-5"
          >
            <div className="flex items-center justify-between gap-2">
              <span
                className={`grid size-9 place-items-center rounded-xl ${iconClass}`}
              >
                <Icon size={18} />
              </span>
              <span className="text-right text-[8px] font-bold tracking-wider text-slate-400 sm:text-[9px]">
                {note}
              </span>
            </div>
            <strong className="mt-5 block text-3xl font-semibold tracking-tight text-ink">
              {value}
            </strong>
            <span className="mt-1 block text-xs text-slate-500">{label}</span>
          </article>
        ))}
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-900/[0.03]">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[9px] font-bold tracking-[0.15em] text-brand-500">
                THE BIG PICTURE
              </p>
              <h2 className="mt-1 text-base font-semibold text-ink">
                Tasks by status
              </h2>
            </div>
            <span className="text-[10px] text-slate-400">
              {dashboard?.totalTasks ?? 0} total
            </span>
          </div>
          <div className="mt-6 space-y-5">
            {statusCounts.map((item) => (
              <div key={item.status}>
                <div className="mb-2 flex justify-between text-[11px] text-slate-600">
                  <span>{item.status}</span>
                  <strong className="font-semibold text-slate-700">
                    {item.amount}
                  </strong>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                  <span
                    className={`block h-full rounded-full transition-all ${item.color}`}
                    style={{
                      width: `${dashboard?.totalTasks ? (item.amount / dashboard.totalTasks) * 100 : 0}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
          <p className="mt-5 border-t border-slate-100 pt-4 text-[10px] text-slate-400">
            Keep the momentum going, one task at a time.
          </p>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-900/[0.03]">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[9px] font-bold tracking-[0.15em] text-brand-500">
                ON YOUR RADAR
              </p>
              <h2 className="mt-1 text-base font-semibold text-ink">Up next</h2>
            </div>
            <Link
              to="/projects"
              className="inline-flex items-center gap-1 text-[10px] font-semibold text-brand-600 hover:text-brand-700"
            >
              See all <ArrowRight size={13} />
            </Link>
          </div>
          <div className="mt-4 divide-y divide-slate-100">
            {upcoming.map((task) => {
              const project = projects.find(
                (item) => item.id === task.projectId,
              );
              return (
                <Link
                  to={`/projects/${task.projectId}/tasks`}
                  className="flex min-h-12 items-center gap-3 py-2"
                  key={task.id}
                >
                  <span className="size-3.5 shrink-0 rounded-full border border-slate-300" />
                  <span className="flex min-w-0 flex-1 flex-col gap-1">
                    <strong className="truncate text-[11px] font-semibold text-slate-700">
                      {task.title}
                    </strong>
                    <small className="text-[10px] text-slate-400">
                      {project?.name ?? "Project"} ·{" "}
                      {task.dueDate
                        ? new Date(
                            `${task.dueDate}T12:00:00`,
                          ).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                          })
                        : "No due date"}
                    </small>
                  </span>
                  <StatusPill status={task.status} />
                </Link>
              );
            })}
            {upcoming.length === 0 && (
              <p className="py-6 text-xs text-slate-400">
                You’re all caught up. Enjoy the breathing room.
              </p>
            )}
          </div>
        </section>
      </div>

      <section className="mt-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-900/[0.03]">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[9px] font-bold tracking-[0.15em] text-brand-500">
              KEEP THINGS ORGANIZED
            </p>
            <h2 className="mt-1 text-base font-semibold text-ink">
              Your projects
            </h2>
          </div>
          <Link
            to="/projects"
            className="inline-flex items-center gap-1 text-[10px] font-semibold text-brand-600 hover:text-brand-700"
          >
            All projects <ArrowRight size={13} />
          </Link>
        </div>
        <div className="mt-4 grid gap-2 md:grid-cols-3">
          {projects.slice(0, 3).map((project) => {
            const count = tasks.filter(
              (task) => task.projectId === project.id,
            ).length;
            return (
              <Link
                className="flex min-w-0 items-center gap-3 rounded-xl border border-slate-100 p-3 transition hover:border-brand-200 hover:bg-brand-50/40"
                to={`/projects/${project.id}/tasks`}
                key={project.id}
              >
                <span className="size-2.5 rounded-md bg-brand-500" />
                <span className="flex min-w-0 flex-1 flex-col gap-1">
                  <strong className="truncate text-[11px] font-semibold text-slate-700">
                    {project.name}
                  </strong>
                  <small className="text-[10px] text-slate-400">
                    {count} {count === 1 ? "task" : "tasks"}
                  </small>
                </span>
                <ArrowRight size={15} className="text-slate-400" />
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
