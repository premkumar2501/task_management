import { CalendarDays, MoreHorizontal, Trash2 } from "lucide-react";
import type { Task, TaskStatus } from "../../types";

interface TaskTableProps {
  tasks: Task[];
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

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

function statusStyle(status: TaskStatus) {
  if (status === "Done") return "bg-emerald-50 text-emerald-700";
  if (status === "In Progress") return "bg-amber-50 text-amber-700";
  return "bg-slate-100 text-slate-600";
}

function priorityStyle(priority: Task["priority"]) {
  if (priority === "High") return "bg-rose-50 text-rose-700";
  if (priority === "Medium") return "bg-amber-50 text-amber-700";
  return "bg-emerald-50 text-emerald-700";
}

export default function TaskTable({ tasks, onEdit, onDelete }: TaskTableProps) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm shadow-slate-900/[0.03]">
      <table className="w-full min-w-[700px] border-collapse text-left">
        <thead className="bg-slate-50 text-[10px] font-semibold text-slate-500">
          <tr>
            <th className="px-4 py-3.5 sm:pl-5">Task</th>
            <th className="px-4 py-3.5">Status</th>
            <th className="px-4 py-3.5">Priority</th>
            <th className="px-4 py-3.5">Due date</th>
            <th className="px-4 py-3.5">Assignee</th>
            <th className="px-4 py-3.5">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 text-[11px] text-slate-600">
          {tasks.map((task) => (
            <tr key={task.id} className="transition hover:bg-slate-50/70">
              <td className="min-w-[220px] px-4 py-3 sm:pl-5">
                <button
                  className="block text-left font-semibold text-slate-700 hover:text-brand-600"
                  onClick={() => onEdit(task)}
                >
                  {task.title}
                </button>
                <span className="mt-1 block max-w-xs truncate text-[10px] text-slate-400">
                  {task.description || "No description"}
                </span>
              </td>
              <td className="px-4 py-3">
                <StatusPill status={task.status} />
              </td>
              <td className="px-4 py-3">
                <span
                  className={`rounded-md px-2 py-1 text-[9px] font-bold ${priorityStyle(task.priority)}`}
                >
                  {task.priority}
                </span>
              </td>
              <td className="px-4 py-3">
                <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-[10px] text-slate-500">
                  <CalendarDays size={13} />
                  {task.dueDate
                    ? new Date(`${task.dueDate}T12:00:00`).toLocaleDateString(
                        "en-US",
                        { month: "short", day: "numeric", year: "numeric" },
                      )
                    : "—"}
                </span>
              </td>
              <td className="px-4 py-3">
                <span className="inline-flex items-center gap-2 whitespace-nowrap">
                  <span className="grid size-6 place-items-center rounded-full bg-brand-100 text-[8px] font-bold text-brand-700">
                    {initials(task.assignee)}
                  </span>
                  {task.assignee || "Unassigned"}
                </span>
              </td>
              <td className="px-4 py-3">
                <div className="flex">
                  <button
                    onClick={() => onEdit(task)}
                    className="grid size-8 place-items-center rounded-lg text-slate-400 hover:bg-brand-50 hover:text-brand-600"
                    aria-label={`Edit ${task.title}`}
                  >
                    <MoreHorizontal size={18} />
                  </button>
                  <button
                    onClick={() => onDelete(task)}
                    className="grid size-8 place-items-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    aria-label={`Delete ${task.title}`}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
          {tasks.length === 0 && (
            <tr>
              <td className="h-20 text-center text-slate-400" colSpan={6}>
                No tasks match these filters.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export function StatusPill({ status }: { status: TaskStatus }) {
  return (
    <span
      className={`whitespace-nowrap rounded-md px-2 py-1 text-[9px] font-semibold ${statusStyle(status)}`}
    >
      {status}
    </span>
  );
}
