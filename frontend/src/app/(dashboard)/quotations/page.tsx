"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Plus, Search, FileText } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { useQuotations } from "@/hooks/useQuotations";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { QuotationFormDialog } from "@/components/quotations/QuotationFormDialog";
import { QuotationStatus } from "@/types";
import { IQuotationListItem } from "@/hooks/useQuotations";

const STATUS_FILTERS = [
  "All", "Draft", "Published", "Cancelled", "Closed",
];

const STATUS_COLOR: Record<string, "default" | "success" | "destructive" | "warning" | "secondary"> = {
  Draft: "secondary",
  Published: "warning",
  Closed: "success",
  Cancelled: "destructive",
};

function isOverdue(deadline: string) {
  return new Date(deadline) < new Date();
}

export default function QuotationsPage() {
  const { user } = useAuth();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [formOpen, setFormOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<IQuotationListItem | null>(null);

  const { data, isLoading, isError } = useQuotations({
    page,
    limit: 10,
    status: statusFilter,
    search,
    sortBy: "createdAt",
    order: "desc",
  });

  const quotations = data?.items ?? [];
  const pagination = data?.pagination;
  const canCreate = user?.role === "Administrator" || user?.role === "Procurement Officer";

  return (
    <div className="flex-1 flex flex-col p-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-[var(--color-text-primary)]">
            Quotation Requests
          </h2>
          <p className="text-sm text-[var(--color-text-secondary)] mt-1">
            {pagination?.total ?? 0} request{(pagination?.total ?? 0) !== 1 ? "s" : ""} total
          </p>
        </div>
        {canCreate && (
          <Button
            className="gap-2"
            onClick={() => { setEditTarget(null); setFormOpen(true); }}
          >
            <Plus className="h-4 w-4" />
            New Request
          </Button>
        )}
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--color-text-secondary)]" />
            <input
              type="text"
              placeholder="Search by title, ID or description…"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              className="w-full pl-9 pr-4 py-2 text-sm rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-background)] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-secondary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-brand)]/30"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
            className="text-sm rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-background)] text-[var(--color-text-primary)] px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[var(--color-brand)]/30"
          >
            {STATUS_FILTERS.map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
      </Card>

      {/* Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--color-border)] bg-[var(--color-surface)]">
                {["ID", "Title", "Category", "Vendors", "Deadline", "Status", ""].map((h) => (
                  <th
                    key={h}
                    className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-widest text-[var(--color-text-secondary)]"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <tr key={i} className="border-b border-[var(--color-border)] last:border-0">
                    {Array.from({ length: 7 }).map((_, j) => (
                      <td key={j} className="px-4 py-3"><Skeleton className="h-4 w-full" /></td>
                    ))}
                  </tr>
                ))
              ) : isError ? (
                <tr>
                  <td colSpan={7} className="px-4 py-16 text-center text-[var(--color-danger)] text-sm">
                    Failed to load quotations. Is the backend running?
                  </td>
                </tr>
              ) : quotations.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-16">
                    <EmptyState
                      icon={<FileText className="h-6 w-6" />}
                      title="No Quotations Found"
                      description={
                        search
                          ? "Try adjusting your search or filter."
                          : canCreate
                          ? "Create your first quotation request."
                          : "No quotations assigned to you yet."
                      }
                      action={
                        canCreate && !search ? (
                          <Button size="sm" onClick={() => { setEditTarget(null); setFormOpen(true); }}>
                            New Request
                          </Button>
                        ) : undefined
                      }
                    />
                  </td>
                </tr>
              ) : (
                quotations.map((q) => (
                  <tr
                    key={q._id}
                    className="border-b border-[var(--color-border)] last:border-0 hover:bg-[var(--color-surface)] transition-colors"
                  >
                    <td className="px-4 py-3">
                      <Link
                        href={`/quotations/${q._id}`}
                        className="font-mono text-[12px] text-[var(--color-brand)] hover:underline"
                      >
                        {q.quotationId}
                      </Link>
                    </td>
                    <td className="px-4 py-3 max-w-[220px]">
                      <Link
                        href={`/quotations/${q._id}`}
                        className="font-medium text-[var(--color-text-primary)] hover:text-[var(--color-brand)] transition-colors line-clamp-1"
                      >
                        {q.title}
                      </Link>
                      {q.estimatedBudget && (
                        <p className="text-[11px] text-[var(--color-text-secondary)] mt-0.5">
                          Budget: ${q.estimatedBudget.toLocaleString()}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3 text-[var(--color-text-secondary)]">
                      {q.category || <span className="text-[var(--color-text-secondary)] opacity-40">—</span>}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex -space-x-1.5">
                        {(q.assignedVendors ?? []).slice(0, 3).map((v) => (
                          <div
                            key={v._id}
                            title={v.companyName}
                            className="w-6 h-6 rounded-full bg-[var(--color-brand)]/10 border-2 border-[var(--color-card)] flex items-center justify-center text-[var(--color-brand)] text-[9px] font-bold"
                          >
                            {v.companyName?.charAt(0)}
                          </div>
                        ))}
                        {(q.assignedVendors ?? []).length > 3 && (
                          <div className="w-6 h-6 rounded-full bg-[var(--color-border)] border-2 border-[var(--color-card)] flex items-center justify-center text-[9px] text-[var(--color-text-secondary)] font-bold">
                            +{q.assignedVendors.length - 3}
                          </div>
                        )}
                        {(!q.assignedVendors || q.assignedVendors.length === 0) && (
                          <span className="text-[12px] text-[var(--color-text-secondary)] opacity-40">None</span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`text-[12px] ${
                          isOverdue(q.deadline) && q.status !== "Approved"
                            ? "text-[var(--color-danger)] font-medium"
                            : "text-[var(--color-text-secondary)]"
                        }`}
                      >
                        {new Date(q.deadline).toLocaleDateString("en-US", {
                          day: "2-digit", month: "short", year: "numeric",
                        })}
                        {isOverdue(q.deadline) && q.status !== "Approved" && " ⚠"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={STATUS_COLOR[q.status as QuotationStatus] ?? "default"}>
                        {q.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <Link
                        href={`/quotations/${q._id}`}
                        className="text-[12px] text-[var(--color-brand)] hover:underline"
                      >
                        View →
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pagination && pagination.totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-[var(--color-border)]">
            <p className="text-[12px] text-[var(--color-text-secondary)]">
              Showing {(page - 1) * 10 + 1}–{Math.min(page * 10, pagination.total)} of {pagination.total}
            </p>
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="h-8 w-8 p-0"
              >
                ‹
              </Button>
              {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={`w-8 h-8 text-[12px] rounded-[var(--radius-sm)] transition-colors ${
                    page === p
                      ? "bg-[var(--color-brand)] text-white"
                      : "text-[var(--color-text-secondary)] hover:bg-[var(--color-surface)]"
                  }`}
                >
                  {p}
                </button>
              ))}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                disabled={page === pagination.totalPages}
                className="h-8 w-8 p-0"
              >
                ›
              </Button>
            </div>
          </div>
        )}
      </Card>

      <QuotationFormDialog
        open={formOpen}
        onClose={() => setFormOpen(false)}
        quotation={editTarget}
      />
    </div>
  );
}
