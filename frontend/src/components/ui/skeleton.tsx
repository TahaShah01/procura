/* eslint-disable */
// @ts-nocheck
import React from "react";
import { cn } from "@/lib/utils";

function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("animate-pulse rounded-md bg-[var(--color-sidebar)]/50", className)}
      {...props}
    />
  );
}

export { Skeleton };
