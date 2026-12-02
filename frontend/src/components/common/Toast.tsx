import { useEffect } from "react";
import { CircleAlert, CircleCheck, X } from "lucide-react";

interface ToastProps {
  message: string;
  type: "success" | "error";
  onDismiss: () => void;
  action?: {
    label: string;
    onClick: () => void;
  };
}

const styles = {
  success: {
    Icon: CircleCheck,
    container: "border-emerald-200 bg-emerald-50 text-emerald-800",
    icon: "text-emerald-600",
  },
  error: {
    Icon: CircleAlert,
    container: "border-rose-200 bg-rose-50 text-rose-800",
    icon: "text-rose-600",
  },
};

export function Toast({ message, type, onDismiss, action }: ToastProps) {
  useEffect(() => {
    const timer = window.setTimeout(onDismiss, 5000);
    return () => window.clearTimeout(timer);
  }, [message, type, onDismiss]);

  const { Icon, container, icon } = styles[type];

  return (
    <div
      className={`fixed right-4 top-4 z-[100] flex w-[calc(100%-2rem)] max-w-md items-start gap-3 rounded-xl border px-4 py-3 text-sm shadow-lg ${container}`}
      role={type === "error" ? "alert" : "status"}
    >
      <Icon size={18} className={`mt-0.5 shrink-0 ${icon}`} aria-hidden="true" />
      <p className="min-w-0 flex-1 leading-5">{message}</p>
      {action && (
        <button
          type="button"
          className="shrink-0 font-semibold underline underline-offset-2"
          onClick={() => {
            action.onClick();
            onDismiss();
          }}
        >
          {action.label}
        </button>
      )}
      <button
        type="button"
        className="shrink-0 opacity-70 transition hover:opacity-100"
        onClick={onDismiss}
        aria-label="Dismiss notification"
      >
        <X size={17} />
      </button>
    </div>
  );
}
