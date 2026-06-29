"use client";

import React, { useState, useEffect, useRef } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api";
import { Search, Filter, ChevronLeft, ChevronRight, Activity, User, Clock } from "lucide-react";

interface ActivityItem {
  _id: string;
  action: string;
  entity?: string;
  entityId?: string;
  details?: string;
  ipAddress?: string;
  timestamp: string;
  userId?: { _id: string; fullName: string; email: string; role: string };
}

const ACTION_BADGE_MAP: Record<string, "success" | "destructive" | "warning" | "default" | "secondary"> = {
  "Created": "success",
  "Approved": "success",
  "Submitted": "default",
  "Updated": "warning",
  "Deleted": "destructive",
  "Rejected": "destructive",
  "Cancelled": "secondary",
  "Login": "default",
};

function getActionVariant(action: string): "success" | "destructive" | "warning" | "default" | "secondary" {
  for (const [key, variant] of Object.entries(ACTION_BADGE_MAP)) {
    if (action.includes(key)) return variant;
  }
  return "secondary";
}

export default function ActivityLogsPage() {
  const [logs, setLogs] = useState<ActivityItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  async function loadLogs(pg: number, searchTerm: string) {
    setIsLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(pg),
        limit: "15",
        ...(searchTerm && { search: searchTerm }),
      });
      const res = await api.get(`/activity-logs?${params}`);
      if (res.data.success) {
        setLogs(res.data.data.items);
        setTotal(res.data.data.pagination.total);
        setTotalPages(res.data.data.pagination.totalPages);
      }
    } catch {
      /* handled by empty state */
    }
    setIsLoading(false);
  }

  useEffect(() => {
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setPage(1);
      loadLogs(1, search);
    }, 300);
    return () => clearTimeout(timerRef.current);
  }, [search]);

  useEffect(() => {
    loadLogs(page, search);
  }, [page]);

  return (
    <div className="flex-1 flex flex-col p-8 space-y-6 animate-in fade-in zoom-in-95 duration-200">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-[var(--color-text-primary)]">
            Activity Logs
          </h2>
          <p className="text-sm text-[var(--color-text-secondary)] mt-1">
            Audit trail of all system activities and user actions.
          </p>
        </div>
        <div className="flex items-center gap-2 text-[12px] text-[var(--color-text-secondary)] bg-[var(--color-surface)] px-3 py-1.5 rounded-[var(--radius-md)] border border-[var(--color-border)]">
          <Activity className="h-3.5 w-3.5" />
          {total} total entries
        </div>
      </div>

      {/* Search Bar */}
      <Card className="p-4">
        <div className="flex items-center gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--color-text-secondary)]" />
            <Input
              placeholder="Search by action, details, or entity..."
              className="pl-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
      </Card>

      {/* Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-[var(--color-surface)] border-b border-[var(--color-border)]">
                {["Action", "User", "Role", "Details", "Timestamp"].map((h) => (
                  <th
                    key={h}
                    className="px-5 py-3 text-left text-[11px] font-semibold text-[var(--color-text-secondary)] uppercase tracking-widest"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                Array.from({ length: 8 }).map((_, i) => (
                  <tr key={i} className="border-b border-[var(--color-border)]">
                    {Array.from({ length: 5 }).map((_, j) => (
                      <td key={j} className="px-5 py-4">
                        <Skeleton className="h-4 w-full" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : logs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-16 text-center">
                    <div className="flex flex-col items-center gap-2">
                      <Activity className="h-8 w-8 text-[var(--color-text-muted)]" />
                      <p className="text-sm font-medium text-[var(--color-text-secondary)]">
                        No activity logs found
                      </p>
                      <p className="text-[12px] text-[var(--color-text-muted)]">
                        Try adjusting your search query.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr
                    key={log._id}
                    className="border-b border-[var(--color-border)] hover:bg-[var(--color-surface)] transition-colors"
                  >
                    <td className="px-5 py-3.5">
                      <Badge variant={getActionVariant(log.action)}>{log.action}</Badge>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <div className="h-7 w-7 rounded-full bg-[var(--color-brand)]/10 flex items-center justify-center text-[11px] font-bold text-[var(--color-brand)]">
                          {log.userId?.fullName?.charAt(0) || "S"}
                        </div>
                        <div>
                          <p className="text-[13px] font-medium text-[var(--color-text-primary)]">
                            {log.userId?.fullName ?? "System"}
                          </p>
                          <p className="text-[11px] text-[var(--color-text-muted)]">
                            {log.userId?.email ?? ""}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      {log.userId?.role && (
                        <span className="text-[11px] px-2 py-0.5 rounded-full bg-[var(--color-surface)] text-[var(--color-text-secondary)] border border-[var(--color-border)]">
                          {log.userId.role}
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-[13px] text-[var(--color-text-secondary)] max-w-xs truncate">
                      {log.details ?? "—"}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-1.5 text-[12px] text-[var(--color-text-muted)]">
                        <Clock className="h-3 w-3" />
                        {new Date(log.timestamp).toLocaleString("en-US", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-5 py-3 border-t border-[var(--color-border)] bg-[var(--color-surface)]">
            <p className="text-[12px] text-[var(--color-text-muted)]">
              Page {page} of {totalPages} · {total} entries
            </p>
            <div className="flex gap-1">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
