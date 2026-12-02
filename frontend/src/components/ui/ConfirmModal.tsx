import { useCallback, useState } from "react";
import { TriangleAlert } from "lucide-react";
import { Modal } from "./Modal";
import { Button } from "./Button";
import { Toast } from "../common/Toast";

interface ConfirmModalProps {
  title: string;
  description: string;
  confirmLabel: string;
  onClose: () => void;
  onConfirm: () => Promise<string | null>;
}

export default function ConfirmModal({
  title,
  description,
  confirmLabel,
  onClose,
  onConfirm,
}: ConfirmModalProps) {
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const dismissError = useCallback(() => setError(""), []);

  async function confirm() {
    setError("");
    setPending(true);
    try {
      const result = await onConfirm();
      if (result) {
        setError(result);
      } else {
        onClose();
      }
    } finally {
      setPending(false);
    }
  }

  return (
    <Modal
      onClose={() => {
        if (!pending) onClose();
      }}
      heading="CONFIRM DELETION"
      title={title}
      description={description}
    >
      <div className="flex items-start gap-3 rounded-xl border border-rose-100 bg-rose-50 p-4">
        <TriangleAlert
          size={18}
          className="mt-0.5 shrink-0 text-rose-600"
          aria-hidden="true"
        />
        <p className="text-sm leading-6 text-rose-900">{description}</p>
      </div>
      {error && (
        <Toast message={error} type="error" onDismiss={dismissError} />
      )}
      <div className="mt-6 flex justify-end gap-2 border-t border-slate-100 pt-4">
        <Button
          type="button"
          disabled={pending}
          onClick={onClose}
          variant="text"
        >
          Cancel
        </Button>
        <Button
          type="button"
          disabled={pending}
          onClick={() => void confirm()}
          variant="contained"
        >
          {pending ? "Deleting…" : confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}
