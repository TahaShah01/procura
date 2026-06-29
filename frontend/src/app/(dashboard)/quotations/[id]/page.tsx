"use client";

import React, { useState, use } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Calendar, DollarSign, Tag, Users, CheckCircle, XCircle, Ban } from "lucide-react";
import { useQuotation, useUpdateQuotationStatus } from "@/hooks/useQuotations";
import { useAuth } from "@/lib/auth-context";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { QuotationStatus } from "@/types";
import { QuotationFormDialog } from "@/components/quotations/QuotationFormDialog";
import { VendorBidDialog } from "@/components/quotations/VendorBidDialog";
import { IQuotationListItem } from "@/hooks/useQuotations";
import { api } from "@/lib/api";

const RFQ_STATUS_COLOR: Record<string, "default" | "success" | "destructive" | "warning" | "secondary"> = {
  Draft: "secondary",
  Published: "warning",
  Cancelled: "destructive",
  Closed: "success",
};

const BID_STATUS_COLOR: Record<string, "default" | "success" | "destructive" | "warning" | "secondary"> = {
  Draft: "secondary",
  Submitted: "default",
  "Under Review": "warning",
  Approved: "success",
  Rejected: "destructive",
  Withdrawn: "secondary",
};

type TabKey = "details" | "responses" | "history";

export default function QuotationDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { user } = useAuth();

  const { data: detail, isLoading, isError } = useQuotation(id);
  const updateStatus = useUpdateQuotationStatus();

  const [activeTab, setActiveTab] = useState<TabKey>("details");
  const [editOpen, setEditOpen] = useState(false);
  const [bidOpen, setBidOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState<QuotationStatus | null>(null);

  const canManage = user?.role === "Administrator" || user?.role === "Procurement Officer";
  const isDeadlinePassed = detail ? new Date(detail.deadline) < new Date() : false;

  const handleStatusChange = async (status: QuotationStatus) => {
    await updateStatus.mutateAsync({ id, status });
    setConfirmAction(null);
  };

  const handleApproveBid = async (responseId: string) => {
    if (!confirm("Are you sure you want to approve this bid? This will close the RFQ.")) return;
    try {
      const res = await api.post(`/quotations/${id}/approve`, { responseId });
      if (res.data.success) {
        window.location.reload();
      }
    } catch (e) {
      alert("Failed to approve bid");
    }
  };

  if (isError) {
    return (
      <div className="p-8 flex flex-col items-center gap-4">
        <p className="text-[var(--color-danger)] text-sm">Failed to load quotation.</p>
        <Button variant="outline" size="sm" onClick={() => router.push("/quotations")}>
          Back to Quotations
        </Button>
      </div>
    );
  }

  const TABS: { key: TabKey; label: string }[] = [
    { key: "details", label: "Details" },
    { key: "responses", label: `Responses (${detail?.responses?.length ?? 0})` },
    { key: "history", label: "History" },
  ];

  return (
    <div className="flex-1 flex flex-col p-8 space-y-6">
      {/* Breadcrumb + actions */}
      <div className="flex items-start justify-between gap-4">
        <nav className="flex items-center gap-2 text-sm text-[var(--color-text-secondary)]">
          <Link
            href="/quotations"
            className="flex items-center gap-1.5 hover:text-[var(--color-text-primary)] transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Quotations
          </Link>
          <span>/</span>
          <span className="font-mono text-[12px]">
            {isLoading ? "…" : detail?.quotationId}
          </span>
        </nav>

        {canManage && !isLoading && detail && (
          <div className="flex items-center gap-2">
            {detail.status !== "Closed" && detail.status !== "Cancelled" && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setEditOpen(true)}
              >
                Edit
              </Button>
            )}
            {detail.status !== "Cancelled" && detail.status !== "Closed" && (
              <Button
                variant="destructive"
                size="sm"
                className="gap-1.5"
                onClick={() => setConfirmAction("Cancelled")}
              >
                <Ban className="h-3.5 w-3.5" />
                Cancel RFQ
              </Button>
            )}
            {(detail.status === "Published") && (
              <Button
                variant="outline"
                size="sm"
                className="gap-1.5 text-[var(--color-brand)] border-[var(--color-brand)]/30 hover:bg-[var(--color-brand)]/10"
                onClick={() => window.location.href = "/comparison"}
              >
                <CheckCircle className="h-3.5 w-3.5" />
                Compare Bids →
              </Button>
            )}
          </div>
        )}

        {user?.role === "Vendor" && !isLoading && detail && !isDeadlinePassed && detail.status !== "Approved" && detail.status !== "Cancelled" && (
          <Button
            variant="default"
            size="sm"
            onClick={() => setBidOpen(true)}
            className="bg-[var(--color-brand)] hover:bg-[var(--color-brand-hover)] text-white"
          >
            Submit / Update Bid
          </Button>
        )}
      </div>

      {/* Hero card */}
      <Card className="p-6">
        {isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-7 w-2/3" />
            <Skeleton className="h-4 w-1/3" />
          </div>
        ) : detail ? (
          <>
            <div className="flex items-center gap-3 mb-2">
              <span className="font-mono text-[13px] text-[var(--color-text-secondary)]">
                {detail.quotationId}
              </span>
              <Badge variant={RFQ_STATUS_COLOR[detail.status] ?? "default"}>
                {detail.status}
              </Badge>
              {isDeadlinePassed && detail.status !== "Approved" && (
                <Badge variant="destructive">Overdue</Badge>
              )}
            </div>
            <h1 className="text-xl font-bold text-[var(--color-text-primary)]">{detail.title}</h1>
            <p className="text-sm text-[var(--color-text-secondary)] mt-1">
              By {detail.createdBy?.fullName ?? "—"} ·{" "}
              {new Date(detail.createdAt).toLocaleDateString("en-US", {
                day: "2-digit", month: "short", year: "numeric",
              })}
            </p>
          </>
        ) : null}
      </Card>

      {/* Main grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Tabs panel — 2/3 */}
        <div className="lg:col-span-2 space-y-4">
          <Card className="overflow-hidden">
            {/* Tab bar */}
            <div className="flex border-b border-[var(--color-border)]">
              {TABS.map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`px-5 py-3 text-[13px] font-medium border-b-2 transition-colors ${
                    activeTab === tab.key
                      ? "border-[var(--color-brand)] text-[var(--color-brand)]"
                      : "border-transparent text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="p-6">
              {/* Details tab */}
              {activeTab === "details" && (
                <div className="space-y-6">
                  {isLoading ? (
                    Array.from({ length: 4 }).map((_, i) => (
                      <Skeleton key={i} className="h-4 w-full" />
                    ))
                  ) : detail ? (
                    <>
                      {detail.responses && detail.responses.length > 0 && (
                        <div className="bg-[var(--color-surface)] border border-[var(--color-border)] p-4 rounded-[var(--radius-md)] mb-4">
                          <p className="text-[12px] font-semibold text-[var(--color-text-secondary)] uppercase tracking-widest mb-1">Bid Summary</p>
                          <p className="text-[13px] text-[var(--color-text-primary)]">
                            {detail.responses.length} vendor(s) have submitted bids. Lowest price:{" "}
                            <span className="font-semibold text-[var(--color-success)]">
                              ${Math.min(...detail.responses.map(r => r.proposedAmount || 0)).toLocaleString()}
                            </span>. Go to the{" "}
                            <a href="/comparison" className="text-[var(--color-brand)] hover:underline">Comparison page</a>{" "}
                            to evaluate and select a winner.
                          </p>
                        </div>
                      )}
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-widest text-[var(--color-text-secondary)] mb-2">
                          Description
                        </p>
                        <p className="text-sm text-[var(--color-text-primary)] leading-relaxed">
                          {detail.description}
                        </p>
                      </div>
                      <div className="grid grid-cols-2 gap-5">
                        {[
                          {
                            icon: <Tag className="h-3.5 w-3.5" />,
                            label: "Category",
                            value: detail.category || "—",
                          },
                          {
                            icon: <DollarSign className="h-3.5 w-3.5" />,
                            label: "Estimated Budget",
                            value: detail.estimatedBudget
                              ? `$${detail.estimatedBudget.toLocaleString()}`
                              : "Not specified",
                          },
                          {
                            icon: <Calendar className="h-3.5 w-3.5" />,
                            label: "Deadline",
                            value: new Date(detail.deadline).toLocaleDateString("en-US", {
                              day: "2-digit", month: "long", year: "numeric",
                            }),
                          },
                          {
                            icon: <Users className="h-3.5 w-3.5" />,
                            label: "Assigned Vendors",
                            value: `${detail.assignedVendors?.length ?? 0} vendor(s)`,
                          },
                        ].map(({ icon, label, value }) => (
                          <div key={label}>
                            <p className="text-[11px] text-[var(--color-text-secondary)] flex items-center gap-1.5 mb-1">
                              {icon} {label}
                            </p>
                            <p className="text-[13px] font-medium text-[var(--color-text-primary)]">
                              {value}
                            </p>
                          </div>
                        ))}
                      </div>
                    </>
                  ) : null}
                </div>
              )}

              {/* Responses tab */}
              {activeTab === "responses" && (
                <div className="space-y-4">
                  {isLoading ? (
                    Array.from({ length: 2 }).map((_, i) => (
                      <Skeleton key={i} className="h-28 w-full" />
                    ))
                  ) : !detail?.responses || detail.responses.length === 0 ? (
                    <div className="py-12 text-center">
                      <p className="text-sm text-[var(--color-text-secondary)]">
                        No vendor responses submitted yet.
                      </p>
                    </div>
                  ) : (
                    detail.responses.map((r) => (
                      <div
                        key={r._id}
                        className="border border-[var(--color-border)] rounded-[var(--radius-md)] p-5 space-y-4"
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-[13px] font-semibold text-[var(--color-text-primary)]">
                              {r.vendorId?.companyName}
                            </p>
                            <p className="text-[12px] text-[var(--color-text-secondary)]">
                              {r.vendorId?.email}
                            </p>
                          </div>
                          <Badge variant={BID_STATUS_COLOR[r.status] ?? "default"}>
                            {r.status}
                          </Badge>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          {[
                            { label: "Proposed Amount", value: `$${(r.proposedAmount || r.totalAmount || 0).toLocaleString()}` },
                            { label: "Delivery Duration", value: r.deliveryDuration || r.deliveryTerms || "—" },
                            ...(r.paymentTerms ? [{ label: "Payment Terms", value: r.paymentTerms }] : []),
                            ...(r.validityPeriod ? [{ label: "Validity", value: r.validityPeriod }] : []),
                          ].map(({ label, value }) => (
                            <div key={label}>
                              <p className="text-[11px] text-[var(--color-text-secondary)]">{label}</p>
                              <p className="text-[13px] font-medium text-[var(--color-text-primary)] mt-0.5">
                                {value}
                              </p>
                            </div>
                          ))}
                        </div>
                        {r.additionalNotes && (
                          <div className="pt-3 border-t border-[var(--color-border)]">
                            <p className="text-[11px] text-[var(--color-text-secondary)] mb-1">
                              Additional Notes
                            </p>
                            <p className="text-[13px] text-[var(--color-text-primary)]">
                              {r.additionalNotes}
                            </p>
                          </div>
                        )}
                        {r.submittedAt && (
                          <p className="text-[11px] text-[var(--color-text-secondary)]">
                            Submitted {new Date(r.submittedAt).toLocaleString()}
                          </p>
                        )}
                        {canManage && detail.status === "Published" && (
                          <div className="pt-3 border-t border-[var(--color-border)] flex items-center justify-end gap-2">
                            <p className="text-[11px] text-[var(--color-text-secondary)] flex-1">
                              Go to the Comparison page to select a winning bid.
                            </p>
                            <Button
                              size="sm"
                              variant="outline"
                              className="gap-1.5 text-[var(--color-brand)] border-[var(--color-brand)]/30"
                              onClick={() => window.location.href = "/comparison"}
                            >
                              Compare Bids →
                            </Button>
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* History tab */}
              {activeTab === "history" && (
                <div className="space-y-1 text-sm text-[var(--color-text-secondary)]">
                  <p>
                    Quotation history is tracked in the{" "}
                    <Link href="/activity-logs" className="text-[var(--color-brand)] hover:underline">
                      Activity Logs →
                    </Link>
                  </p>
                </div>
              )}
            </div>
          </Card>
        </div>

        {/* Sidebar — 1/3 */}
        <div className="space-y-4">
          <Card className="p-5">
            <h3 className="text-[13px] font-semibold text-[var(--color-text-primary)] uppercase tracking-widest mb-4">
              Assigned Vendors
            </h3>
            {isLoading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="flex items-center gap-2 mb-3">
                  <Skeleton className="w-7 h-7 rounded-full" />
                  <Skeleton className="h-4 flex-1" />
                </div>
              ))
            ) : !detail?.assignedVendors || detail.assignedVendors.length === 0 ? (
              <p className="text-[12px] text-[var(--color-text-secondary)]">No vendors assigned.</p>
            ) : (
              <div className="space-y-3">
                {detail.assignedVendors.map((v) => (
                  <div key={v._id} className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-[var(--color-brand)]/10 flex items-center justify-center text-[var(--color-brand)] text-[11px] font-bold flex-shrink-0">
                      {v.companyName?.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[12px] font-medium text-[var(--color-text-primary)] truncate">
                        {v.companyName}
                      </p>
                      <p className="text-[11px] text-[var(--color-text-secondary)] truncate">
                        {v.email}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>

      {/* Status change confirmation */}
      {confirmAction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-sm bg-[var(--color-card)] border border-[var(--color-border)] rounded-[var(--radius-lg)] p-6 space-y-4 shadow-2xl">
            <h3 className="text-[15px] font-semibold text-[var(--color-text-primary)]">
              {confirmAction} Quotation?
            </h3>
            <p className="text-sm text-[var(--color-text-secondary)]">
              Are you sure you want to mark this quotation as{" "}
              <span className="font-medium text-[var(--color-text-primary)]">{confirmAction}</span>?
            </p>
            <div className="flex gap-2 justify-end pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setConfirmAction(null)}
                disabled={updateStatus.isPending}
              >
                Cancel
              </Button>
              <Button
                variant={confirmAction === "Approved" ? "default" : "destructive"}
                size="sm"
                onClick={() => handleStatusChange(confirmAction)}
                disabled={updateStatus.isPending}
              >
                {updateStatus.isPending ? "Updating…" : `Confirm ${confirmAction}`}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Edit dialog */}
      <QuotationFormDialog
        open={editOpen}
        onClose={() => setEditOpen(false)}
        quotation={detail ? (detail as unknown as IQuotationListItem) : null}
      />

      {/* Vendor Bid dialog */}
      <VendorBidDialog
        open={bidOpen}
        onClose={() => setBidOpen(false)}
        quotationId={id}
        onSuccess={() => window.location.reload()}
      />
    </div>
  );
}
