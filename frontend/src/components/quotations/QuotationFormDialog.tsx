"use client";

import React, { useState, useEffect } from "react";
import { X, Calendar, DollarSign, Tag, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCreateQuotation, useUpdateQuotation, QuotationFormData } from "@/hooks/useQuotations";
import { useVendors } from "@/hooks/useVendors";
import { IQuotationListItem } from "@/hooks/useQuotations";

interface QuotationFormDialogProps {
  open: boolean;
  onClose: () => void;
  quotation?: IQuotationListItem | null;
}

const EMPTY: QuotationFormData = {
  title: "",
  description: "",
  category: "",
  estimatedBudget: undefined,
  deadline: "",
  assignedVendors: [],
};

export function QuotationFormDialog({ open, onClose, quotation }: QuotationFormDialogProps) {
  const isEdit = !!quotation;
  const createQuotation = useCreateQuotation();
  const updateQuotation = useUpdateQuotation();
  const { data: vendors = [] } = useVendors();

  const [form, setForm] = useState<QuotationFormData>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof QuotationFormData, string>>>({});
  const [serverError, setServerError] = useState("");

  useEffect(() => {
    if (open) {
      setForm(
        quotation
          ? {
              title: quotation.title,
              description: quotation.description,
              category: quotation.category ?? "",
              estimatedBudget: quotation.estimatedBudget,
              deadline: quotation.deadline
                ? new Date(quotation.deadline).toISOString().split("T")[0]
                : "",
              assignedVendors: quotation.assignedVendors.map((v) => v._id),
            }
          : EMPTY
      );
      setErrors({});
      setServerError("");
    }
  }, [open, quotation]);

  const set =
    (key: keyof QuotationFormData) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      setForm((prev) => ({
        ...prev,
        [key]: key === "estimatedBudget" ? (e.target.value ? Number(e.target.value) : undefined) : e.target.value,
      }));
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    };

  const toggleVendor = (id: string) => {
    setForm((prev) => ({
      ...prev,
      assignedVendors: prev.assignedVendors?.includes(id)
        ? prev.assignedVendors.filter((v) => v !== id)
        : [...(prev.assignedVendors ?? []), id],
    }));
  };

  const validate = () => {
    const errs: typeof errors = {};
    if (!form.title.trim()) errs.title = "Title is required";
    if (!form.description.trim()) errs.description = "Description is required";
    if (!form.deadline) errs.deadline = "Deadline is required";
    else if (new Date(form.deadline) < new Date() && !isEdit)
      errs.deadline = "Deadline must be in the future";
    return errs;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    try {
      if (isEdit && quotation) {
        await updateQuotation.mutateAsync({ id: quotation._id, data: form });
      } else {
        await createQuotation.mutateAsync(form);
      }
      onClose();
    } catch (err: any) {
      setServerError(err.message || "Something went wrong. Please try again.");
    }
  };

  const isPending = createQuotation.isPending || updateQuotation.isPending;
  const activeVendors = vendors.filter((v) => v.status === "Active");

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-2xl max-h-[90vh] flex flex-col bg-[var(--color-card)] border border-[var(--color-border)] rounded-[var(--radius-lg)] shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--color-border)] flex-shrink-0">
          <h2 className="text-[15px] font-semibold text-[var(--color-text-primary)]">
            {isEdit ? "Edit Quotation Request" : "New Quotation Request"}
          </h2>
          <button onClick={onClose} disabled={isPending} className="text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]">
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {serverError && (
            <div className="rounded-[var(--radius-md)] bg-[var(--color-danger)]/10 border border-[var(--color-danger)]/20 px-4 py-3 text-sm text-[var(--color-danger)]">
              {serverError}
            </div>
          )}

          {/* Title */}
          <div className="space-y-1.5">
            <label className="text-[12px] font-medium text-[var(--color-text-secondary)] flex items-center gap-1.5">
              <FileText className="h-3.5 w-3.5" /> Title <span className="text-[var(--color-danger)]">*</span>
            </label>
            <Input
              value={form.title}
              onChange={set("title")}
              placeholder="e.g. Office Supplies Procurement Q3"
              className={errors.title ? "border-[var(--color-danger)]" : ""}
            />
            {errors.title && <p className="text-[11px] text-[var(--color-danger)]">{errors.title}</p>}
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <label className="text-[12px] font-medium text-[var(--color-text-secondary)]">
              Description <span className="text-[var(--color-danger)]">*</span>
            </label>
            <textarea
              value={form.description}
              onChange={set("description")}
              rows={3}
              placeholder="Detailed description of what is being procured…"
              className={`w-full text-sm rounded-[var(--radius-md)] border ${errors.description ? "border-[var(--color-danger)]" : "border-[var(--color-border)]"} bg-[var(--color-background)] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-secondary)] px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[var(--color-brand)]/30 resize-none`}
            />
            {errors.description && <p className="text-[11px] text-[var(--color-danger)]">{errors.description}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Category */}
            <div className="space-y-1.5">
              <label className="text-[12px] font-medium text-[var(--color-text-secondary)] flex items-center gap-1.5">
                <Tag className="h-3.5 w-3.5" /> Category
              </label>
              <Input value={form.category ?? ""} onChange={set("category")} placeholder="e.g. IT Equipment" />
            </div>

            {/* Budget */}
            <div className="space-y-1.5">
              <label className="text-[12px] font-medium text-[var(--color-text-secondary)] flex items-center gap-1.5">
                <DollarSign className="h-3.5 w-3.5" /> Estimated Budget
              </label>
              <Input
                type="number"
                min={0}
                value={form.estimatedBudget ?? ""}
                onChange={set("estimatedBudget")}
                placeholder="0.00"
              />
            </div>
          </div>

          {/* Deadline */}
          <div className="space-y-1.5">
            <label className="text-[12px] font-medium text-[var(--color-text-secondary)] flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5" /> Deadline <span className="text-[var(--color-danger)]">*</span>
            </label>
            <Input
              type="date"
              value={form.deadline}
              onChange={set("deadline")}
              className={errors.deadline ? "border-[var(--color-danger)]" : ""}
            />
            {errors.deadline && <p className="text-[11px] text-[var(--color-danger)]">{errors.deadline}</p>}
          </div>

          {/* Assign Vendors */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-[12px] font-medium text-[var(--color-text-secondary)]">
                Assign Vendors ({form.assignedVendors?.length ?? 0} selected)
              </label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-7 text-[11px] gap-1 text-[var(--color-brand)] border-[var(--color-brand)]/30 hover:bg-[var(--color-brand)]/10"
                onClick={async () => {
                  try {
                    const { apiFetch } = require("@/lib/api");
                    const res = await apiFetch("/api/vendors/recommend");
                    const data = await res.json();
                    if (data.success && data.data) {
                      setForm(prev => ({
                        ...prev,
                        assignedVendors: Array.from(new Set([...(prev.assignedVendors || []), ...data.data.map((v: any) => v._id)]))
                      }));
                    }
                  } catch (e) {
                    console.error("Failed to recommend vendors", e);
                  }
                }}
              >
                ✨ Auto-Recommend
              </Button>
            </div>
            <div className="max-h-40 overflow-y-auto border border-[var(--color-border)] rounded-[var(--radius-md)] divide-y divide-[var(--color-border)]">
              {activeVendors.length === 0 ? (
                <p className="px-4 py-3 text-[12px] text-[var(--color-text-secondary)]">
                  No active vendors available.
                </p>
              ) : (
                activeVendors.map((v) => (
                  <label
                    key={v._id}
                    className="flex items-center gap-3 px-4 py-2.5 cursor-pointer hover:bg-[var(--color-surface)] transition-colors"
                  >
                    <input
                      type="checkbox"
                      checked={form.assignedVendors?.includes(v._id) ?? false}
                      onChange={() => toggleVendor(v._id)}
                      className="accent-[var(--color-brand)] h-4 w-4 rounded"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-[13px] font-medium text-[var(--color-text-primary)] truncate">
                        {v.companyName}
                      </p>
                      <p className="text-[11px] text-[var(--color-text-secondary)] truncate">{v.email}</p>
                    </div>
                  </label>
                ))
              )}
            </div>
          </div>
        </form>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 px-6 py-4 border-t border-[var(--color-border)] flex-shrink-0">
          <Button type="button" variant="outline" size="sm" onClick={onClose} disabled={isPending}>
            Cancel
          </Button>
          <Button type="submit" size="sm" disabled={isPending} onClick={handleSubmit}>
            {isPending ? (isEdit ? "Saving…" : "Creating…") : isEdit ? "Save Changes" : "Create Request"}
          </Button>
        </div>
      </div>
    </div>
  );
}
