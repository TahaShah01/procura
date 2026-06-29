"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowUpDown, Trophy, Zap, DollarSign, BarChart2 } from "lucide-react";
import {
  useComparableQuotations,
  useComparisonData,
  useApproveFromComparison,
} from "@/hooks/useComparison";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { QuotationStatus } from "@/types";

const STATUS_COLOR: Record<string, "default" | "success" | "destructive" | "warning" | "secondary"> = {
  Draft: "secondary",
  Published: "warning",
  Closed: "success",
  Cancelled: "destructive",
  Submitted: "default",
  "Under Review": "warning",
  Approved: "success",
  Rejected: "destructive",
  Withdrawn: "secondary",
};

type SortKey = "proposedAmount" | "deliveryDuration" | "submittedAt";

function parseDays(str: string) {
  const m = str?.match(/(\d+)/);
  return m ? parseInt(m[1], 10) : 9999;
}

export default function ComparisonPage() {
  const { data: quotations = [], isLoading: listLoading } = useComparableQuotations();
  const [selectedId, setSelectedId] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("proposedAmount");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const [confirmWinner, setConfirmWinner] = useState<{ quotationId: string; responseId: string; name: string } | null>(null);

  const { data: comparison, isLoading: detailLoading } = useComparisonData(selectedId);
  const approve = useApproveFromComparison();

  const handleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortKey(key); setSortDir("asc"); }
  };

  const sorted = [...(comparison?.responses ?? [])].sort((a, b) => {
    let va: number, vb: number;
    if (sortKey === "proposedAmount") { va = a.proposedAmount || 0; vb = b.proposedAmount || 0; }
    else if (sortKey === "deliveryDuration") { va = parseDays(a.deliveryDuration); vb = parseDays(b.deliveryDuration); }
    else { va = new Date(a.submittedAt ?? 0).getTime(); vb = new Date(b.submittedAt ?? 0).getTime(); }
    return sortDir === "asc" ? va - vb : vb - va;
  });

  const SortBtn = ({ col, label }: { col: SortKey; label: string }) => (
    <button
      onClick={() => handleSort(col)}
      className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-widest text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors group"
    >
      {label}
      <ArrowUpDown
        className={`h-3 w-3 transition-opacity ${sortKey === col ? "opacity-100 text-[var(--color-brand)]" : "opacity-30 group-hover:opacity-60"}`}
      />
    </button>
  );

  return (
    <div className="flex-1 flex flex-col p-8 space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-[var(--color-text-primary)]">
          Compare Quotations
        </h2>
        <p className="text-sm text-[var(--color-text-secondary)] mt-1">
          Compare vendor responses side-by-side to identify the best value.
        </p>
      </div>

      {/* Quotation Selector */}
      <Card className="p-5">
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-end">
          <div className="flex-1">
            <label className="text-[12px] font-medium text-[var(--color-text-secondary)] block mb-1.5">
              Select Quotation Request
            </label>
            <select
              value={selectedId}
              onChange={(e) => setSelectedId(e.target.value)}
              className="w-full text-sm rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-background)] text-[var(--color-text-primary)] px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[var(--color-brand)]/30"
            >
              <option value="">— Select a quotation to compare —</option>
              {listLoading ? (
                <option disabled>Loading…</option>
              ) : quotations.length === 0 ? (
                <option disabled>No quotations with vendor responses yet</option>
              ) : (
                quotations.map((q) => (
                  <option key={q._id} value={q._id}>
                    {q.quotationId} — {q.title}
                  </option>
                ))
              )}
            </select>
          </div>
          {selectedId && (
            <Link
              href={`/quotations/${selectedId}`}
              className="text-sm text-[var(--color-brand)] hover:underline whitespace-nowrap"
            >
              View full request →
            </Link>
          )}
        </div>
      </Card>

      {/* Empty state — no quotation selected */}
      {!selectedId && (
        <EmptyState
          icon={<BarChart2 className="h-6 w-6" />}
          title="No Quotation Selected"
          description="Select a quotation request above to compare vendor responses side by side."
        />
      )}

      {/* Comparison table */}
      {selectedId && (
        <>
          {/* Quotation summary strip */}
          {comparison && (
            <Card className="p-4">
              <div className="flex items-center gap-3 flex-wrap">
                <span className="font-mono text-[12px] text-[var(--color-text-secondary)]">
                  {comparison.quotation.quotationId}
                </span>
                <Badge variant={STATUS_COLOR[comparison.quotation.status] ?? "default"}>
                  {comparison.quotation.status}
                </Badge>
                <span className="text-[13px] font-semibold text-[var(--color-text-primary)]">
                  {comparison.quotation.title}
                </span>
                <span className="text-[12px] text-[var(--color-text-secondary)] ml-auto">
                  Deadline:{" "}
                  {new Date(comparison.quotation.deadline).toLocaleDateString("en-US", {
                    day: "2-digit", month: "short", year: "numeric",
                  })}
                </span>
              </div>
              {comparison.metrics.lowestAmount !== null && (
                <div className="flex gap-6 mt-3 pt-3 border-t border-[var(--color-border)]">
                  <div className="flex items-center gap-2 text-[12px]">
                    <DollarSign className="h-3.5 w-3.5 text-[var(--color-success)]" />
                    <span className="text-[var(--color-text-secondary)]">Best price:</span>
                    <span className="font-semibold text-[var(--color-success)]">
                      ${(comparison.metrics.lowestAmount || 0).toLocaleString()}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-[12px]">
                    <Zap className="h-3.5 w-3.5 text-[var(--color-brand)]" />
                    <span className="text-[var(--color-text-secondary)]">Fastest delivery:</span>
                    <span className="font-semibold text-[var(--color-brand)]">
                      {comparison.metrics.fastestDays} day(s)
                    </span>
                  </div>
                </div>
              )}
            </Card>
          )}

          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[var(--color-border)] bg-[var(--color-surface)]">
                    <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-widest text-[var(--color-text-secondary)]">
                      Vendor
                    </th>
                    <th className="px-4 py-3 text-left">
                      <SortBtn col="proposedAmount" label="Amount" />
                    </th>
                    <th className="px-4 py-3 text-left">
                      <SortBtn col="deliveryDuration" label="Delivery" />
                    </th>
                    <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-widest text-[var(--color-text-secondary)]">
                      Warranty
                    </th>
                    <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-widest text-[var(--color-text-secondary)]">
                      Payment Terms
                    </th>
                    <th className="px-4 py-3 text-left">
                      <SortBtn col="submittedAt" label="Submitted" />
                    </th>
                    <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-widest text-[var(--color-text-secondary)]">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {detailLoading ? (
                    Array.from({ length: 3 }).map((_, i) => (
                      <tr key={i} className="border-b border-[var(--color-border)]">
                        {Array.from({ length: 7 }).map((_, j) => (
                          <td key={j} className="px-4 py-4">
                            <Skeleton className="h-4 w-full" />
                          </td>
                        ))}
                      </tr>
                    ))
                  ) : sorted.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-16">
                        <EmptyState
                          icon={<BarChart2 className="h-6 w-6" />}
                          title="No Responses Yet"
                          description="Vendors haven't submitted responses for this quotation request."
                        />
                      </td>
                    </tr>
                  ) : (
                    sorted.map((r) => (
                      <tr
                        key={r._id}
                        className={`border-b border-[var(--color-border)] last:border-0 transition-colors ${
                          r.isBestValue
                            ? "bg-[var(--color-brand)]/5"
                            : "hover:bg-[var(--color-surface)]"
                        }`}
                      >
                        {/* Vendor */}
                        <td className="px-4 py-4">
                          <div className="flex items-start gap-2.5">
                            <div className="w-8 h-8 rounded-full bg-[var(--color-brand)]/10 flex items-center justify-center text-[var(--color-brand)] text-xs font-bold flex-shrink-0">
                              {r.vendorId?.companyName?.charAt(0)}
                            </div>
                            <div>
                              <p className="text-[13px] font-semibold text-[var(--color-text-primary)]">
                                {r.vendorId?.companyName}
                              </p>
                              <p className="text-[11px] text-[var(--color-text-secondary)]">
                                {r.vendorId?.email}
                              </p>
                              <div className="flex gap-1 mt-1.5 flex-wrap">
                                {r.isBestValue && (
                                  <span className="inline-flex items-center gap-0.5 text-[10px] font-bold px-2 py-0.5 rounded-full bg-[var(--color-brand)] text-white">
                                    <Trophy className="h-2.5 w-2.5" /> Best Value
                                  </span>
                                )}
                                {!r.isBestValue && r.isBestPrice && (
                                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[var(--color-success)]/15 text-[var(--color-success)]">
                                    Best Price
                                  </span>
                                )}
                                {!r.isBestValue && r.isFastest && (
                                  <span className="inline-flex items-center gap-0.5 text-[10px] font-bold px-2 py-0.5 rounded-full bg-[var(--color-brand)]/15 text-[var(--color-brand)]">
                                    <Zap className="h-2.5 w-2.5" /> Fastest
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* Amount */}
                        <td className="px-4 py-4">
                          <span
                            className={`text-[14px] font-bold ${
                              r.isBestPrice ? "text-[var(--color-success)]" : "text-[var(--color-text-primary)]"
                            }`}
                          >
                            ${(r.proposedAmount || 0).toLocaleString()}
                          </span>
                        </td>

                        {/* Delivery */}
                        <td className="px-4 py-4">
                          <span
                            className={`text-[13px] font-medium ${
                              r.isFastest ? "text-[var(--color-brand)]" : "text-[var(--color-text-primary)]"
                            }`}
                          >
                            {r.deliveryDuration}
                          </span>
                        </td>

                        <td className="px-4 py-4 text-[var(--color-text-secondary)] text-[13px]">
                          {r.warranty ?? "—"}
                        </td>
                        <td className="px-4 py-4 text-[var(--color-text-secondary)] text-[13px]">
                          {r.paymentTerms ?? "—"}
                        </td>
                        <td className="px-4 py-4 text-[var(--color-text-secondary)] text-[12px] whitespace-nowrap">
                          {r.submittedAt
                            ? new Date(r.submittedAt).toLocaleDateString("en-US", {
                                day: "2-digit", month: "short", year: "numeric",
                              })
                            : "—"}
                        </td>

                        {/* Action */}
                        <td className="px-4 py-4">
                          <Button
                            size="sm"
                            variant={r.isBestValue ? "default" : "outline"}
                            disabled={
                              comparison?.quotation.status === "Closed" ||
                              approve.isPending
                            }
                            onClick={() =>
                              setConfirmWinner({ quotationId: selectedId, responseId: r._id, name: r.vendorId?.companyName })
                            }
                          >
                            Select
                          </Button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {sorted.length > 0 && (
              <div className="px-4 py-3 border-t border-[var(--color-border)] flex items-center justify-between">
                <p className="text-[12px] text-[var(--color-text-secondary)]">
                  {sorted.length} response(s) · Sorted by{" "}
                  {sortKey === "proposedAmount" ? "Price" : sortKey === "deliveryDuration" ? "Delivery" : "Date"}{" "}
                  ({sortDir === "asc" ? "↑ Low to High" : "↓ High to Low"})
                </p>
              </div>
            )}
          </Card>
        </>
      )}

      {/* Confirm winner dialog */}
      {confirmWinner && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-sm bg-[var(--color-card)] border border-[var(--color-border)] rounded-[var(--radius-lg)] p-6 space-y-4 shadow-2xl">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[var(--color-brand)]/10 flex items-center justify-center">
                <Trophy className="h-5 w-5 text-[var(--color-brand)]" />
              </div>
              <h3 className="text-[15px] font-semibold text-[var(--color-text-primary)]">
                Select Winner
              </h3>
            </div>
            <p className="text-sm text-[var(--color-text-secondary)]">
              Award this quotation to{" "}
              <span className="font-semibold text-[var(--color-text-primary)]">
                {confirmWinner.name}
              </span>
              ? This will mark this RFQ as{" "}
              <span className="font-semibold text-[var(--color-success)]">Closed</span> and all other bids will be rejected.
            </p>
            <div className="flex gap-2 justify-end pt-1">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setConfirmWinner(null)}
                disabled={approve.isPending}
              >
                Cancel
              </Button>
              <Button
                size="sm"
                disabled={approve.isPending}
                onClick={async () => {
                  await approve.mutateAsync({ quotationId: confirmWinner.quotationId, responseId: confirmWinner.responseId });
                  setConfirmWinner(null);
                }}
              >
                {approve.isPending ? "Approving…" : "Confirm & Approve"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
