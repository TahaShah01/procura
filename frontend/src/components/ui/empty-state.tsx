/* eslint-disable */
// @ts-nocheck
import React from "react";
import { cn } from "@/lib/utils";
import { FolderX } from "lucide-react";

interface EmptyStateProps extends React.HTMLAttributes<HTMLDivElement> {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className,
  ...props
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex min-h-[300px] flex-col items-center justify-center rounded-[var(--radius-xl)] border border-dashed border-[var(--color-border)] bg-[var(--color-background)] p-8 text-center animate-in fade-in duration-300",
        className
      )}
      {...props}
    >
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[var(--color-sidebar)] mb-4">
        {icon ? (
          <div className="text-[var(--color-text-secondary)]">{icon}</div>
        ) : (
          <FolderX className="h-8 w-8 text-[var(--color-text-secondary)]" />
        )}
      </div>
      <h3 className="text-[var(--text-title)] font-semibold text-[var(--color-text-primary)] mb-2">
        {title}
      </h3>
      {description && (
        <p className="max-w-sm text-[var(--text-body)] text-[var(--color-text-secondary)] mb-6">
          {description}
        </p>
      )}
      {action && <div>{action}</div>}
    </div>
  );
}
