import React from "react";
import { Card } from "@/components/ui/card";
import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";

interface TopVendor {
  name: string;
  count: number;
  pct: number;
}

interface VendorPerformanceProps {
  vendors?: TopVendor[];
  isLoading?: boolean;
}

export function VendorPerformanceCard({ vendors, isLoading }: VendorPerformanceProps) {
  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="text-[15px] font-semibold text-[var(--color-text-primary)]">
            Top Vendors
          </h3>
          <p className="text-[12px] text-[var(--color-text-secondary)] mt-0.5">
            By submission count
          </p>
        </div>
        <Link href="/vendors" className="text-[12px] text-[var(--color-brand)] hover:underline">
          View all →
        </Link>
      </div>
      
      <div className="space-y-4">
        {isLoading ? (
          Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex items-center gap-3">
              <Skeleton className="w-7 h-7 rounded-full" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-3 w-1/2" />
                <Skeleton className="h-2 w-full" />
              </div>
            </div>
          ))
        ) : vendors?.length === 0 ? (
          <p className="text-sm text-[var(--color-text-secondary)] py-4 text-center">No vendor data.</p>
        ) : (
          vendors?.map((v, i) => (
            <div key={v.name} className="flex items-center gap-3">
              <span className="text-[11px] text-[var(--color-text-secondary)] w-4 text-right">
                {i + 1}
              </span>
              <div className="w-7 h-7 rounded-full bg-[var(--color-surface)] border border-[var(--color-border)] flex items-center justify-center flex-shrink-0">
                <span className="text-[10px] font-semibold text-[var(--color-brand)]">
                  {v.name.charAt(0)}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[13px] text-[var(--color-text-primary)] font-medium truncate">
                  {v.name}
                </p>
                <div className="flex items-center gap-2 mt-1">
                  <div className="flex-1 h-1 rounded-full bg-[var(--color-border)] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[var(--color-brand)] transition-all duration-700"
                      style={{ width: `${v.pct}%` }}
                    />
                  </div>
                  <span className="text-[11px] text-[var(--color-text-secondary)] w-5 text-right tabular-nums">
                    {v.count}
                  </span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </Card>
  );
}
