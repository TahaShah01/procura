import React from "react";
import { Skeleton } from "@/components/ui/skeleton";

interface StatsCardProps {
  label: string;
  value?: number;
  subLabel?: string;
  icon: React.ReactNode;
  gradientFrom: string;
  gradientTo: string;
  borderColor: string;
  iconBg: string;
  iconColor: string;
  isLoading?: boolean;
}

export function StatsCard({
  label,
  value,
  subLabel,
  icon,
  gradientFrom,
  gradientTo,
  borderColor,
  iconBg,
  iconColor,
  isLoading,
}: StatsCardProps) {
  return (
    <div
      className={`relative overflow-hidden rounded-[var(--radius-lg)] border ${borderColor} bg-gradient-to-br ${gradientFrom} ${gradientTo} p-6 transition-all hover:scale-[1.01] bg-[var(--color-card)]`}
    >
      <div className="flex items-start justify-between mb-4">
        <p className="text-[12px] font-medium text-[var(--color-text-secondary)] uppercase tracking-widest">
          {label}
        </p>
        <div
          className={`w-9 h-9 rounded-[var(--radius-md)] ${iconBg} flex items-center justify-center ${iconColor}`}
        >
          {icon}
        </div>
      </div>
      {isLoading ? (
        <Skeleton className="h-9 w-20 mb-2" />
      ) : (
        <p className="text-4xl font-bold text-[var(--color-text-primary)] tabular-nums">
          {value}
        </p>
      )}
      <p className="text-[12px] text-[var(--color-text-secondary)] mt-2">
        {subLabel}
      </p>
    </div>
  );
}
