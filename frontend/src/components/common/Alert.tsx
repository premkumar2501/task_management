type AlertProps = {
  message: string;
  type: "success" | "error";
  role?: "alert" | "status";
};

export const Alert = ({ message, type, role }: AlertProps) => {
  const borderColor = type === "error" ? "rose" : "emerald";
  return (
    <div
      className={`mb-4 rounded-xl border border-${borderColor}-200 bg-${borderColor}-50 px-4 py-3 text-xs text-${borderColor}-800`}
      role={role}
    >
      {message}
    </div>
  );
};
