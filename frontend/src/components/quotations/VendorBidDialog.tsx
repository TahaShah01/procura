"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";
import { X, DollarSign, Clock, ShieldCheck, FileText } from "lucide-react";

interface VendorBidDialogProps {
  open: boolean;
  onClose: () => void;
  quotationId: string;
  onSuccess: () => void;
}

export function VendorBidDialog({ open, onClose, quotationId, onSuccess }: VendorBidDialogProps) {
  const [proposedAmount, setProposedAmount] = useState("");
  const [deliveryDuration, setDeliveryDuration] = useState("");
  const [paymentTerms, setPaymentTerms] = useState("");
  const [warranty, setWarranty] = useState("");
  const [validityPeriod, setValidityPeriod] = useState("");
  const [additionalNotes, setAdditionalNotes] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  if (!open) return null;

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!proposedAmount || Number(proposedAmount) <= 0) errs.proposedAmount = "Enter a valid amount greater than 0";
    if (!deliveryDuration.trim()) errs.deliveryDuration = "Delivery duration is required";
    return errs;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) {
      setErrors(errs);
      return;
    }

    setIsLoading(true);
    setServerError("");

    try {
      const res = await api.post(`/quotations/${quotationId}/responses`, {
        proposedAmount: Number(proposedAmount),
        deliveryDuration,
        paymentTerms,
        warranty,
        validityPeriod,
        additionalNotes,
      });
      if (res.data.success) {
        onSuccess();
        onClose();
      } else {
        setServerError(res.data.message || "Failed to submit bid");
      }
    } catch (err: any) {
      setServerError(err.response?.data?.message || "Failed to submit bid");
    }
    setIsLoading(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto bg-[var(--color-card)] border border-[var(--color-border)] rounded-[var(--radius-lg)] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--color-border)] sticky top-0 bg-[var(--color-card)] z-10">
          <h2 className="text-[15px] font-semibold text-[var(--color-text-primary)]">Submit Quotation Bid</h2>
          <button onClick={onClose} disabled={isLoading} className="text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]">
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          {serverError && (
            <div className="rounded-[var(--radius-md)] bg-[var(--color-danger)]/10 border border-[var(--color-danger)]/20 px-4 py-3 text-sm text-[var(--color-danger)]">
              {serverError}
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            {/* Proposed Amount */}
            <div className="space-y-1.5">
              <label className="text-[12px] font-medium text-[var(--color-text-secondary)] flex items-center gap-1.5">
                <DollarSign className="h-3.5 w-3.5" /> Proposed Amount <span className="text-[var(--color-danger)]">*</span>
              </label>
              <Input
                type="number"
                value={proposedAmount}
                onChange={(e) => { setProposedAmount(e.target.value); setErrors(p => ({ ...p, proposedAmount: "" })); }}
                placeholder="0.00"
                className={errors.proposedAmount ? "border-[var(--color-danger)]" : ""}
              />
              {errors.proposedAmount && <p className="text-[11px] text-[var(--color-danger)]">{errors.proposedAmount}</p>}
            </div>

            {/* Delivery Duration */}
            <div className="space-y-1.5">
              <label className="text-[12px] font-medium text-[var(--color-text-secondary)] flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5" /> Delivery Duration <span className="text-[var(--color-danger)]">*</span>
              </label>
              <Input
                value={deliveryDuration}
                onChange={(e) => { setDeliveryDuration(e.target.value); setErrors(p => ({ ...p, deliveryDuration: "" })); }}
                placeholder="e.g. 15 days after PO"
                className={errors.deliveryDuration ? "border-[var(--color-danger)]" : ""}
              />
              {errors.deliveryDuration && <p className="text-[11px] text-[var(--color-danger)]">{errors.deliveryDuration}</p>}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Payment Terms */}
            <div className="space-y-1.5">
              <label className="text-[12px] font-medium text-[var(--color-text-secondary)]">Payment Terms</label>
              <Input
                value={paymentTerms}
                onChange={(e) => setPaymentTerms(e.target.value)}
                placeholder="e.g. Net 30"
              />
            </div>

            {/* Validity Period */}
            <div className="space-y-1.5">
              <label className="text-[12px] font-medium text-[var(--color-text-secondary)] flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5" /> Validity Period
              </label>
              <Input
                value={validityPeriod}
                onChange={(e) => setValidityPeriod(e.target.value)}
                placeholder="e.g. 30 days"
              />
            </div>
          </div>

          {/* Warranty */}
          <div className="space-y-1.5">
            <label className="text-[12px] font-medium text-[var(--color-text-secondary)]">Warranty</label>
            <Input
              value={warranty}
              onChange={(e) => setWarranty(e.target.value)}
              placeholder="e.g. 1 year manufacturer warranty"
            />
          </div>

          {/* Additional Notes */}
          <div className="space-y-1.5">
            <label className="text-[12px] font-medium text-[var(--color-text-secondary)] flex items-center gap-1.5">
              <FileText className="h-3.5 w-3.5" /> Additional Notes
            </label>
            <textarea
              className="w-full px-3 py-2 text-sm bg-[var(--color-background)] text-[var(--color-text-primary)] border border-[var(--color-border)] rounded-[var(--radius-md)] min-h-[80px] focus:outline-none focus:ring-2 focus:ring-[var(--color-brand)]/30 resize-none placeholder:text-[var(--color-text-secondary)]"
              value={additionalNotes}
              onChange={(e) => setAdditionalNotes(e.target.value)}
              placeholder="Additional notes for the procurement officer..."
            />
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-[var(--color-border)]">
            <Button type="button" variant="outline" size="sm" onClick={onClose} disabled={isLoading}>Cancel</Button>
            <Button type="submit" size="sm" disabled={isLoading}>
              {isLoading ? "Submitting..." : "Submit Bid"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
