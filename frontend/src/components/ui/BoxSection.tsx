import type React from "react";

export const BoxSection = ({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) => {
  return (
    <section
      className={`rounded-2xl border border-slate-200 bg-white p-5 shadow-sm shadow-slate-900/[0.03] ${className || ""}`}
    >
      {children}
    </section>
  );
};
