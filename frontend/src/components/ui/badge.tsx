/* eslint-disable */
// @ts-nocheck
import React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[12px] font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--color-brand)] focus:ring-offset-2 focus:ring-offset-[var(--color-background)]",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-[var(--color-brand)] text-[var(--color-text-primary)] hover:bg-[var(--color-brand-hover)]",
        secondary:
          "border-transparent bg-[var(--color-sidebar)] text-[var(--color-text-primary)] hover:opacity-80",
        destructive:
          "border-transparent bg-[var(--color-danger)] text-white hover:opacity-80",
        success:
          "border-transparent bg-[var(--color-success)] text-white hover:opacity-80",
        warning:
          "border-transparent bg-[var(--color-warning)] text-white hover:opacity-80",
        outline: "text-[var(--color-text-primary)] border-[var(--color-border)]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
