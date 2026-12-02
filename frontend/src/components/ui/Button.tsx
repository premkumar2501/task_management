import React from "react";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode | string;
  variant: "contained" | "outlined" | "text";
}

export const Button = (props: ButtonProps) => {
  const variants = {
    contained:
      "inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-brand-500 px-4 text-xs font-semibold text-white shadow-lg shadow-brand-500/20 transition hover:-translate-y-0.5 hover:bg-brand-600",
    outlined:
      "inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-brand-500 px-4 text-xs font-semibold text-brand-500 shadow-lg shadow-brand-500/20 transition hover:-translate-y-0.5 hover:bg-brand-600",
    text: "inline-flex h-10 items-center justify-center rounded-lg px-4 text-xs font-semibold text-brown border border-brown-500 shadow-sm transition focus:outline-none focus:ring-4 focus:ring-brand-100 disabled:cursor-wait disabled:opacity-70",
  };
  return <button {...props} className={variants[props.variant]}></button>;
};
