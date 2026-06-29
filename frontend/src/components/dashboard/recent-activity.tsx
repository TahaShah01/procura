import React from "react";
import { Card } from "@/components/ui/card";
import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";

interface Activity {
  _id: string;
  action: string;
  details?: string;
  timestamp?: string;
  createdAt?: string;
  userId?: { fullName: string };
}

interface RecentActivityProps {
  activities?: Activity[];
  isLoading?: boolean;
}

function timeAgo(date: string) {
  const diff = Date.now() - new Date(date).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

// Map actions to timeline colors dynamically
function getColorForAction(action: string) {
  if (action.includes("Quotation")) return "bg-[var(--color-brand)]";
  if (action.includes("approved")) return "bg-[var(--color-success)]";
  if (action.includes("rejected")) return "bg-[var(--color-danger)]";
  if (action.includes("Vendor")) return "bg-[var(--color-warning)]";
  return "bg-[var(--color-brand)]";
}

export function RecentActivity({ activities, isLoading }: RecentActivityProps) {
  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="text-[15px] font-semibold text-[var(--color-text-primary)]">
            Recent Activity
          </h3>
          <p className="text-[12px] text-[var(--color-text-secondary)] mt-0.5">
            Latest system events
          </p>
        </div>
        <Link
          href="/activity-logs"
          className="text-[12px] text-[var(--color-brand)] hover:underline"
        >
          View all →
        </Link>
      </div>

      <div className="space-y-0">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex gap-4 py-3 border-b border-[var(--color-border)] last:border-0">
              <Skeleton className="w-2 h-2 rounded-full mt-2" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-3 w-3/4" />
                <Skeleton className="h-3 w-1/4" />
              </div>
            </div>
          ))
        ) : activities?.length === 0 ? (
          <p className="text-sm text-[var(--color-text-secondary)] py-4 text-center">No recent activities.</p>
        ) : (
          activities?.map((a) => (
            <div
              key={a._id}
              className="flex items-start gap-4 py-3.5 border-b border-[var(--color-border)] last:border-0"
            >
              <div
                className={`w-2 h-2 rounded-full ${getColorForAction(a.action)} mt-2 flex-shrink-0`}
              />
              <div className="flex-1 min-w-0">
                <p className="text-[13px] text-[var(--color-text-primary)] leading-relaxed">
                  <span className="font-medium text-[var(--color-text-primary)]">
                    {a.userId?.fullName ?? "System"}
                  </span>{" "}
                  — {a.action}
                  {a.details ? ` (${a.details})` : ""}
                </p>
              </div>
              <span className="text-[11px] text-[var(--color-text-secondary)] flex-shrink-0 mt-0.5">
                {timeAgo(a.timestamp || a.createdAt || new Date().toISOString())}
              </span>
            </div>
          ))
        )}
      </div>
    </Card>
  );
}
