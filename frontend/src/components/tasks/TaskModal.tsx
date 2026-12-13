import { useEffect, useState, type FormEvent } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import SelectField from "../ui/SelectField";
import type { Task, TaskInput, Users } from "../../types";
import { Modal } from "../ui/Modal";
import { USER } from "../../utils/apiEndPoints";
import { apiClient } from "../../utils/apiClient";
import { ApiMethods } from "../../utils/constant";

interface TaskModalProps {
  task?: Task;
  onClose: () => void;
  onSave: (task: TaskInput) => Promise<string | null>;
}

const emptyTask: TaskInput = {
  title: "",
  description: "",
  status: "To Do",
  priority: "Medium",
  dueDate: "",
  assignee: "",
  assigneeId: ""
};

const inputClass =
  "mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm font-normal text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-brand-400 focus:ring-4 focus:ring-brand-100";
const labelClass = "block text-xs font-semibold text-slate-700";

export default function TaskModal({ task, onClose, onSave }: TaskModalProps) {
  const [form, setForm] = useState<TaskInput>(
    task
      ? {
          title: task.title,
          description: task.description,
          status: task.status,
          priority: task.priority,
          dueDate: task.dueDate,
          assignee: task.assignee,
          assigneeId: task.assigneeId
        }
      : emptyTask,
  );
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [users, setUsers] = useState<Users[]>([])

  function update<K extends keyof TaskInput>(key: K, value: TaskInput[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function fetchUser(search = undefined) {
    const queryUrl = search ? search : "";
    const response = (await apiClient(`${USER.FETCH + queryUrl}`, {
      method: ApiMethods.GET,
    })) as { data?: { data: Users[] } };
    if (response.data) {
      setUsers(response.data.data)
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.title.trim()) {
      setError("A task title is required.");
      return;
    }
    if (!form.dueDate) {
      setError("Please choose a due date.");
      return;
    }
    if (!form.assigneeId) {
      setError("Please assign the task to one member");
      return;
    }
    setSaving(true);
    try {
      const saveError = await onSave({
        ...form,
        title: form.title.trim(),
        description: form.description.trim(),
      });
      if (saveError) setError(saveError);
    } finally {
      setSaving(false);
    }
  }

  useEffect(() => {
    fetchUser();
  }, []);

  return (
    <Modal
      onClose={onClose}
      heading="TASK DETAILS"
      title={task ? "Edit task" : "Add a task"}
      description="Add or update task details."
    >
      <form onSubmit={submit} className="space-y-5">
        <label className={labelClass}>
          Task title
          <input
            autoFocus
            value={form.title}
            onChange={(event) => update("title", event.target.value)}
            placeholder="What needs to get done?"
            className={inputClass}
          />
        </label>
        <label className={labelClass}>
          Description{" "}
          <span className="ml-1 font-normal text-slate-400">Optional</span>
          <textarea
            rows={3}
            value={form.description}
            onChange={(event) => update("description", event.target.value)}
            placeholder="Add a few details…"
            className={`${inputClass} resize-y`}
          />
        </label>
        <label className={labelClass}>
            Assignee
            <SelectField
              value={form.assigneeId}
              onChange={(value) =>
                update("assigneeId", value as TaskInput["assigneeId"])
              }
              options={(users as Users[]).map((value) => ({
                value: value.id,
                label: value.name,
              }))}
              placeholder="Assign"
              label="Assignee"
              className="mt-2 inline-flex h-10 w-full items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 text-xs font-normal text-slate-700 outline-none transition focus:border-brand-400 focus:ring-4 focus:ring-brand-100"
            />
          </label>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className={labelClass}>
            Status
            <SelectField
              value={form.status}
              onChange={(value) =>
                update("status", value as TaskInput["status"])
              }
              options={["To Do", "In Progress", "Done"].map((value) => ({
                value,
                label: value,
              }))}
              placeholder="Choose status"
              label="Status"
              className="mt-2 inline-flex h-10 w-full items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 text-xs font-normal text-slate-700 outline-none transition focus:border-brand-400 focus:ring-4 focus:ring-brand-100"
            />
          </label>
          <label className={labelClass}>
            Priority
            <SelectField
              value={form.priority}
              onChange={(value) =>
                update("priority", value as TaskInput["priority"])
              }
              options={["High", "Medium", "Low"].map((value) => ({
                value,
                label: value,
              }))}
              placeholder="Choose priority"
              label="Priority"
              className="mt-2 inline-flex h-10 w-full items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 text-xs font-normal text-slate-700 outline-none transition focus:border-brand-400 focus:ring-4 focus:ring-brand-100"
            />
          </label>
          <label className={labelClass}>
            Due date
            <input
              type="date"
              value={form.dueDate}
              onChange={(event) => update("dueDate", event.target.value)}
              className={inputClass}
            />
          </label>
        </div>
        {error && (
          <p className="text-xs font-medium text-rose-600" role="alert">
            {error}
          </p>
        )}
        <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
          <Dialog.Close asChild>
            <button
              type="button"
              disabled={saving}
              className="inline-flex h-10 items-center justify-center rounded-lg border border-slate-200 px-4 text-xs font-semibold text-slate-600 transition hover:border-slate-300 hover:bg-slate-50"
            >
              Cancel
            </button>
          </Dialog.Close>
          <button
            disabled={saving}
            className="inline-flex h-10 items-center justify-center rounded-lg bg-brand-500 px-4 text-xs font-semibold text-white shadow-sm transition hover:bg-brand-600 focus:outline-none focus:ring-4 focus:ring-brand-100 disabled:cursor-wait disabled:opacity-70"
          >
            {saving ? "Saving…" : task ? "Save changes" : "Add task"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
