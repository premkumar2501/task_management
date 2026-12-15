import {
  CalendarDays,
  MoreHorizontal,
  Plus,
  Trash2,
  GripVertical,
} from "lucide-react";
import type { Task, TaskStatus } from "../../types";
import { useState } from "react";

interface KanbanBoardProps {
  tasks: Task[];
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  onAdd: () => void;
  updateTaskStatus: (taskId: string, status: TaskStatus) => void;
}

const columns: { status: TaskStatus }[] = [
  { status: "To Do" },
  { status: "In Progress" },
  { status: "Done" },
];

function initials(name: string) {
  return (
    name
      .split(/\s+/)
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase() || "—"
  );
}

function dateLabel(date: string) {
  if (!date) return "No due date";
  return new Date(`${date}T12:00:00`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

function statusDot(status: TaskStatus) {
  if (status === "Done") return "bg-emerald-500";
  if (status === "In Progress") return "bg-amber-400";
  return "bg-slate-400";
}

function priorityStyle(priority: Task["priority"]) {
  if (priority === "High") return "bg-rose-50 text-rose-700";
  if (priority === "Medium") return "bg-amber-50 text-amber-700";
  return "bg-emerald-50 text-emerald-700";
}

export default function KanbanBoard({
  tasks,
  onEdit,
  onDelete,
  onAdd,
  updateTaskStatus,
}: KanbanBoardProps) {
  const [overStatus, setOverStatus] = useState<string | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);

  return (
    <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-3">
      {columns.map(({ status }) => {
        const columnTasks = tasks.filter((task) => task.status === status);
        return (
          <section
            className={`min-h-60 rounded-2xl border p-3 transition ${
              overStatus === status
                ? "border-brand-400 bg-brand-50/60"
                : "border-slate-200 bg-slate-100/80"
            }`}
            key={status}
            aria-label={`${status} tasks`}
            onDragOver={(e: any) => {
              e.preventDefault();
              setOverStatus(status);
            }}
            onDrop={(e) => {
              e.preventDefault();
              const taskId = e.dataTransfer.getData("taskid");
              const task = columnTasks.find((task) => task.id === taskId);
              if (!task) {
                updateTaskStatus(taskId, status);
              } else {
                setOverStatus(null);
                setDraggingId(null);
              }
            }}
          >
            <header className="flex items-center justify-between pb-3">
              <div className="flex items-center gap-2">
                <span className={`size-2 rounded-full ${statusDot(status)}`} />
                <h3 className="text-xs font-semibold text-slate-700">
                  {status}
                </h3>
                <span className="grid min-w-5 place-items-center rounded-md bg-slate-200 px-1.5 py-0.5 text-[10px] text-slate-500">
                  {columnTasks.length}
                </span>
              </div>
              <button
                onClick={onAdd}
                className="grid size-8 place-items-center rounded-lg text-slate-400 transition hover:bg-white hover:text-brand-600"
                aria-label={`Add task to ${status}`}
              >
                <Plus size={17} />
              </button>
            </header>
            <div className="space-y-2">
              {columnTasks.map((task) => (
                <article
                  className={`rounded-xl border border-slate-200/80 bg-white p-3 shadow-sm ${
                    draggingId === task.id ? "opacity-50" : ""
                  }`}
                  key={task.id}
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.setData("taskid", task.id);
                    e.dataTransfer.effectAllowed = "move";
                    setDraggingId(task.id);
                  }}
                  onDragEnd={() => {
                    setOverStatus(null);
                    setDraggingId(null);
                  }}
                >
                  <div className="flex h-7 items-center justify-between">
                    <span
                      className={`rounded-md px-2 py-1 text-[9px] font-bold ${priorityStyle(task.priority)}`}
                    >
                      {task.priority}
                    </span>
                    <div className="flex items-center">
                      <button
                        onClick={() => onEdit(task)}
                        className="grid size-7 place-items-center rounded-md text-slate-400 transition hover:bg-brand-50 hover:text-brand-600"
                        aria-label={`Edit ${task.title}`}
                      >
                        <MoreHorizontal size={17} />
                      </button>

                      <button
                        onClick={() => onDelete(task)}
                        className="grid size-7 place-items-center rounded-md text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                        aria-label={`Delete ${task.title}`}
                      >
                        <Trash2 size={14} />
                      </button>

                      <GripVertical
                        size={17}
                        className="text-slate-400 cursor-move"
                      />
                    </div>
                  </div>
                  <button
                    className="mt-1 block text-left text-xs font-semibold leading-5 text-slate-800 hover:text-brand-600"
                    onClick={() => onEdit(task)}
                  >
                    {task.title}
                  </button>
                  {task.description && (
                    <p className="mt-1 line-clamp-2 text-[10px] leading-4 text-slate-500">
                      {task.description}
                    </p>
                  )}
                  <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5">
                    <span className="inline-flex items-center gap-1.5 text-[10px] text-slate-500">
                      <CalendarDays size={13} />
                      {dateLabel(task.dueDate)}
                    </span>
                    <span
                      className="grid size-6 place-items-center rounded-full bg-brand-100 text-[8px] font-bold text-brand-700"
                      title={task.assignee || "Unassigned"}
                    >
                      {initials(task.assignee)}
                    </span>
                  </div>
                </article>
              ))}
              {columnTasks.length === 0 && (
                <div className="rounded-lg border border-dashed border-slate-300 py-5 text-center text-[10px] text-slate-400">
                  Nothing here yet
                </div>
              )}
            </div>
            <button
              onClick={onAdd}
              className="mt-2 flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-[11px] font-medium text-slate-500 transition hover:bg-white hover:text-brand-600"
            >
              <Plus size={15} />
              Add task
            </button>
          </section>
        );
      })}
    </div>
  );
}
