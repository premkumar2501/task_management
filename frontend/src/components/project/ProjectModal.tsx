import { useState, type FormEvent } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import type { Project } from "../../types";
import { Modal } from "../ui/Modal";
import { Button } from "../ui/Button";

interface ProjectModalProps {
  project?: Project;
  onClose: () => void;
  onSave: (
    project: Pick<Project, "name" | "description">,
  ) => Promise<string | null>;
}

const inputClass =
  "mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm font-normal text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-brand-400 focus:ring-4 focus:ring-brand-100";

export default function ProjectModal({
  project,
  onClose,
  onSave,
}: ProjectModalProps) {
  const [name, setName] = useState(project?.name ?? "");
  const [description, setDescription] = useState(project?.description ?? "");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim()) {
      setError("Please enter a project name.");
      return;
    }
    setSaving(true);
    try {
      const saveError = await onSave({
        name: name.trim(),
        description: description.trim(),
      });
      if (saveError) setError(saveError);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      onClose={onClose}
      heading="PROJECT DETAILS"
      title={project ? "Edit project" : "Create a project"}
      description="Set a name and description for this project."
    >
      <form onSubmit={submit} className="space-y-5">
        <label className="block text-xs font-semibold text-slate-700">
          Project name
          <input
            autoFocus
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="e.g. Website redesign"
            className={inputClass}
          />
        </label>
        <label className="block text-xs font-semibold text-slate-700">
          Description{" "}
          <span className="ml-1 font-normal text-slate-400">Optional</span>
          <textarea
            rows={3}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="What are you working on?"
            className={`${inputClass} resize-y`}
          />
        </label>
        {error && (
          <p className="text-xs font-medium text-rose-600" role="alert">
            {error}
          </p>
        )}
        <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
          <Dialog.Close asChild>
            <Button type="button" disabled={saving} variant="text">
              Cancel
            </Button>
          </Dialog.Close>
          <Button disabled={saving} variant="contained">
            {saving ? "Saving…" : project ? "Save changes" : "Create project"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
