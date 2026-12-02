import React from "react";
import { Button } from "../ui/Button";

interface PageHeaderProps {
  title: string;
  heading: string;
  description: string;
  action: (prop: null) => void;
  icon?: React.ReactNode;
  disabled?: boolean;
  buttonText: string;
}

export const PageHeader = ({
  title,
  heading,
  description,
  action,
  icon,
  disabled = false,
  buttonText,
}: PageHeaderProps) => {
  return (
    <div className="mb-8 flex flex-col justify-between gap-5 sm:mb-10 sm:flex-row sm:items-end">
      <div>
        <p className="text-[10px] font-bold tracking-[0.16em] text-brand-500">
          {title.toUpperCase()}
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          {heading}
        </h1>
        <p className="mt-2 text-sm text-muted">{description}</p>
      </div>
      <Button
        onClick={() => action(null)}
        variant="contained"
        disabled={disabled}
      >
        {icon ? icon : null}
        {buttonText}
      </Button>
    </div>
  );
};
