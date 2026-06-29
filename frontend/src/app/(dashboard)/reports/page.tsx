"use client";

import React, { useState } from "react";
import { FileText, Printer, CheckCircle, Clock, XCircle, AlertCircle } from "lucide-react";
import { useReportsSummary, useComparableQuotations } from "@/hooks/useComparison";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { QuotationStatus } from "@/types";
import { apiFetch } from "@/lib/api";

const STATUS_COLOR: Record<QuotationStatus, "default" | "success" | "destructive" | "warning" | "secondary"> = {
  Draft: "secondary",
  Pending: "warning",
  Submitted: "default",
  "Under Review": "warning",
  Approved: "success",
  Rejected: "destructive",
  Cancelled: "secondary",
};

export default function ReportsPage() {
  const { data: summary, isLoading: summaryLoading } = useReportsSummary();
  const { data: quotations = [], isLoading: listLoading } = useComparableQuotations();
  const [exportingId, setExportingId] = useState<string | null>(null);

  const handleExport = async (quotationId: string, quotationTitle: string) => {
    setExportingId(quotationId);
    try {
      // Fetch full quotation detail with responses
      const res = await apiFetch(`/api/comparison/quotations/${quotationId}`);
      if (!res.ok) throw new Error("Failed to load");
      const { data } = await res.json();
      const { quotation, responses } = data;

      const html = `
        <!DOCTYPE html>
        <html>
        <head>
          <title>Procura — ${quotationTitle}</title>
          <style>
            * { box-sizing: border-box; margin: 0; padding: 0; }
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; font-size: 13px; color: #1C1B1A; padding: 40px; }
            .header { display: flex; align-items: center; justify-content: space-between; border-bottom: 2px solid #1C1B1A; padding-bottom: 20px; margin-bottom: 30px; }
            .brand-name { font-size: 20px; font-weight: 800; color: #1C1B1A; letter-spacing: -0.5px; }
            .brand-sub { font-size: 11px; color: #66635E; }
            .export-date { font-size: 11px; color: #66635E; text-align: right; }
            .section { margin-bottom: 24px; }
            .section-title { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #66635E; border-bottom: 1px solid #E5E2DC; padding-bottom: 6px; margin-bottom: 14px; }
            .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
            .field-label { font-size: 10px; text-transform: uppercase; letter-spacing: 0.05em; color: #66635E; margin-bottom: 2px; }
            .field-value { font-size: 13px; color: #1C1B1A; font-weight: 500; }
            table { width: 100%; border-collapse: collapse; margin-top: 8px; }
            th { background: #F8F7F5; padding: 10px 12px; text-align: left; font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #66635E; border-bottom: 1px solid #E5E2DC; }
            td { padding: 12px; border-bottom: 1px solid #E5E2DC; font-size: 12px; color: #1C1B1A; vertical-align: top; }
            .best-price { color: #10B981; font-weight: 700; }
            .best-value-badge { display: inline-block; padding: 2px 6px; background: #000; color: #fff; border-radius: 4px; font-size: 9px; font-weight: 700; text-transform: uppercase; margin-top: 4px; }
            .footer { margin-top: 40px; padding-top: 16px; border-top: 1px solid #E5E2DC; font-size: 10px; color: #66635E; display: flex; justify-content: space-between; }
          </style>
        </head>
        <body>
          <div class="header">
            <div>
              <div class="brand-name">Procura</div>
              <div class="brand-sub">Procurement Intelligence</div>
            </div>
            <div class="export-date">
              <div style="font-weight:700;color:#1C1B1A;font-size:13px;margin-bottom:2px;">Quotation Report</div>
              <div>Generated: ${new Date().toLocaleDateString("en-US", { day: "2-digit", month: "long", year: "numeric" })}</div>
            </div>
          </div>

          <div class="section">
            <div class="section-title">Quotation Details</div>
            <div class="grid">
              <div><div class="field-label">Quotation ID</div><div class="field-value">${quotation.quotationId}</div></div>
              <div><div class="field-label">Status</div><div class="field-value">${quotation.status}</div></div>
              <div><div class="field-label">Title</div><div class="field-value">${quotation.title}</div></div>
              <div><div class="field-label">Deadline</div><div class="field-value">${new Date(quotation.deadline).toLocaleDateString("en-US")}</div></div>
              <div><div class="field-label">Category</div><div class="field-value">${quotation.category || "N/A"}</div></div>
              <div><div class="field-label">Estimated Budget</div><div class="field-value">${quotation.estimatedBudget ? "$" + quotation.estimatedBudget.toLocaleString() : "Not specified"}</div></div>
              <div style="grid-column: span 2;"><div class="field-label">Description</div><div class="field-value" style="font-weight:400;">${quotation.description}</div></div>
            </div>
          </div>

          ${responses.length > 0 ? `
          <div class="section" style="margin-top: 32px;">
            <div class="section-title">Vendor Responses (${responses.length})</div>
            <table>
              <thead>
                <tr>
                  <th>Vendor</th>
                  <th>Proposed Amount</th>
                  <th>Delivery Time</th>
                  <th>Warranty</th>
                  <th>Payment Terms</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                ${responses.map((r: any) => `
                  <tr>
                    <td>
                      <strong>${r.vendorId?.companyName ?? "—"}</strong><br>
                      <span style="color:#66635E;font-size:10px;">${r.vendorId?.email ?? ""}</span>
                      ${r.isBestValue ? `<br><div class="best-value-badge">Best Value</div>` : ""}
                    </td>
                    <td class="${r.isBestPrice ? 'best-price' : ''}">$${r.proposedAmount?.toLocaleString()}</td>
                    <td>${r.deliveryDuration ?? "—"}</td>
                    <td>${r.warranty ?? "—"}</td>
                    <td>${r.paymentTerms ?? "—"}</td>
                    <td>${r.status ?? "—"}</td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>
          ` : "<p style='color:#66635E;font-size:12px;font-style:italic;'>No vendor responses submitted for this quotation.</p>"}

          <div class="footer">
            <span>Procura — System Generated Report</span>
            <span>Confidential</span>
          </div>
        </body>
        </html>
      `;

      const win = window.open("", "_blank");
      if (win) {
        win.document.write(html);
        win.document.close();
        setTimeout(() => { win.print(); }, 500);
      }
    } catch (err) {
      console.error(err);
      alert("Failed to generate report.");
    } finally {
      setExportingId(null);
    }
  };

  return (
    <div className="flex-1 flex flex-col p-8 space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-[var(--color-text-primary)]">
          Reports & Analytics
        </h2>
        <p className="text-sm text-[var(--color-text-secondary)] mt-1">
          System overview and quotation export capabilities.
        </p>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { 
            label: "Total Quotations", 
            value: summary?.quotations.total ?? 0, 
            icon: <FileText className="h-4 w-4 text-[var(--color-brand)]" />,
            loading: summaryLoading 
          },
          { 
            label: "Approved", 
            value: summary?.quotations.approved ?? 0, 
            icon: <CheckCircle className="h-4 w-4 text-[var(--color-success)]" />,
            loading: summaryLoading 
          },
          { 
            label: "Pending Review", 
            value: summary?.quotations.pending ?? 0, 
            icon: <Clock className="h-4 w-4 text-[var(--color-warning)]" />,
            loading: summaryLoading 
          },
          { 
            label: "Rejected / Cancelled", 
            value: (summary?.quotations.rejected ?? 0) + (summary?.quotations.cancelled ?? 0), 
            icon: <XCircle className="h-4 w-4 text-[var(--color-danger)]" />,
            loading: summaryLoading 
          },
        ].map((stat, i) => (
          <Card key={i} className="p-5 flex flex-col">
            <div className="flex items-center gap-2 mb-2">
              {stat.icon}
              <span className="text-[11px] font-semibold uppercase tracking-widest text-[var(--color-text-secondary)]">
                {stat.label}
              </span>
            </div>
            {stat.loading ? (
              <Skeleton className="h-8 w-16 mt-1" />
            ) : (
              <span className="text-3xl font-bold text-[var(--color-text-primary)]">
                {stat.value}
              </span>
            )}
          </Card>
        ))}
      </div>

      {/* Export Table */}
      <Card className="overflow-hidden">
        <div className="px-5 py-4 border-b border-[var(--color-border)] flex items-center justify-between">
          <div>
            <h3 className="text-[14px] font-semibold text-[var(--color-text-primary)]">
              Quotation Reports
            </h3>
            <p className="text-[12px] text-[var(--color-text-secondary)] mt-0.5">
              Export detailed comparison and response data to PDF.
            </p>
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--color-border)] bg-[var(--color-surface)]">
                <th className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-widest text-[var(--color-text-secondary)]">
                  Quotation
                </th>
                <th className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-widest text-[var(--color-text-secondary)]">
                  Budget
                </th>
                <th className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-widest text-[var(--color-text-secondary)]">
                  Deadline
                </th>
                <th className="px-5 py-3 text-left text-[11px] font-semibold uppercase tracking-widest text-[var(--color-text-secondary)]">
                  Status
                </th>
                <th className="px-5 py-3 text-right text-[11px] font-semibold uppercase tracking-widest text-[var(--color-text-secondary)]">
                  Action
                </th>
              </tr>
            </thead>
            <tbody>
              {listLoading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <tr key={i} className="border-b border-[var(--color-border)]">
                    {Array.from({ length: 5 }).map((_, j) => (
                      <td key={j} className="px-5 py-4">
                        <Skeleton className="h-4 w-full" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : quotations.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-16">
                    <EmptyState
                      icon={<AlertCircle className="h-6 w-6" />}
                      title="No Quotations Available"
                      description="There are no quotations to export at this time."
                    />
                  </td>
                </tr>
              ) : (
                quotations.map((q) => (
                  <tr
                    key={q._id}
                    className="border-b border-[var(--color-border)] last:border-0 hover:bg-[var(--color-surface)] transition-colors"
                  >
                    <td className="px-5 py-4">
                      <p className="font-mono text-[12px] text-[var(--color-text-secondary)]">
                        {q.quotationId}
                      </p>
                      <p className="text-[13px] font-medium text-[var(--color-text-primary)] line-clamp-1">
                        {q.title}
                      </p>
                    </td>
                    <td className="px-5 py-4 text-[13px] text-[var(--color-text-secondary)]">
                      {q.estimatedBudget ? `$${q.estimatedBudget.toLocaleString()}` : "—"}
                    </td>
                    <td className="px-5 py-4 text-[12px] text-[var(--color-text-secondary)]">
                      {new Date(q.deadline).toLocaleDateString("en-US", {
                        day: "2-digit", month: "short", year: "numeric",
                      })}
                    </td>
                    <td className="px-5 py-4">
                      <Badge variant={STATUS_COLOR[q.status as QuotationStatus] ?? "default"}>
                        {q.status}
                      </Badge>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <Button
                        size="sm"
                        variant="outline"
                        className="gap-2"
                        disabled={exportingId === q._id}
                        onClick={() => handleExport(q._id, q.title)}
                      >
                        <Printer className="h-3.5 w-3.5" />
                        {exportingId === q._id ? "Exporting…" : "Export PDF"}
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
