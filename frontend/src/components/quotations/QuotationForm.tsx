/* eslint-disable */
// @ts-nocheck
"use client";
import { apiFetch } from "@/lib/api";

import React, { useState, useEffect } from "react";
import { Modal } from "@/components/ui";
import { Button } from "@/components/ui";
import { Input, Select } from "@/components/ui";
import { IVendor } from "@/types";

interface QuotationFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (msg: string) => void;
}

const CATEGORIES = [
  { value: "", label: "Select category (optional)" },
  { value: "Construction", label: "Construction" },
  { value: "IT Equipment", label: "IT Equipment" },
  { value: "Office Supplies", label: "Office Supplies" },
  { value: "Services", label: "Services" },
  { value: "Logistics", label: "Logistics" },
  { value: "Other", label: "Other" },
];

const emptyForm = {
  title: "",
  description: "",
  category: "",
  estimatedBudget: "",
  deadline: "",
};

export function QuotationForm({ isOpen, onClose, onSuccess }: QuotationFormProps) {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [vendors, setVendors] = useState<IVendor[]>([]);
  const [selectedVendors, setSelectedVendors] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [createdId, setCreatedId] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setStep(1);
      setForm(emptyForm);
      setErrors({});
      setSelectedVendors([]);
      setCreatedId(null);

      // Load vendors for assignment
      apiFetch("/api/vendors?status=Active&limit=50", { credentials: "include" })
        .then((r) => r.json())
        .then((d) => { if (d.success) setVendors(d.data.items); })
        .catch(() => {});
    }
  }, [isOpen]);

  const update = (field: string, value: string) =>
    setForm((p) => ({ ...p, [field]: value }));

  const handleCreateRequest = async () => {
    setErrors({});
    setIsLoading(true);

    const payload = {
      ...form,
      estimatedBudget: form.estimatedBudget ? parseFloat(form.estimatedBudget) : undefined,
    };

    const res = await apiFetch("/api/quotations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(payload),
    });

    const data = await res.json();
    setIsLoading(false);

    if (data.success) {
      setCreatedId(data.data._id);
      setStep(2);
    } else if (data.errors) {
      setErrors(data.errors);
    } else {
      setErrors({ general: data.message });
    }
  };

  const handleAssignAndFinish = async () => {
    if (!createdId) return;
    setIsLoading(true);

    if (selectedVendors.length > 0) {
      await fetch(`/api/quotations/${createdId}/assign`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ vendorIds: selectedVendors }),
      });
    }

    setIsLoading(false);
    onSuccess("Quotation request created successfully");
    onClose();
  };

  const toggleVendor = (id: string) =>
    setSelectedVendors((p) => p.includes(id) ? p.filter((v) => v !== id) : [...p, id]);

  const minDate = new Date();
  minDate.setDate(minDate.getDate() + 1);
  const minDateStr = minDate.toISOString().split("T")[0];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Create Quotation Request"
      size="lg"
      footer={
        <>
          {step === 1 ? (
            <>
              <Button variant="secondary" onClick={onClose} disabled={isLoading}>Cancel</Button>
              <Button onClick={handleCreateRequest} loading={isLoading}>Next →</Button>
            </>
          ) : (
            <>
              <Button variant="secondary" onClick={() => setStep(1)} disabled={isLoading}>← Back</Button>
              <Button variant="outline" onClick={handleAssignAndFinish} disabled={isLoading}>
                Skip & Finish
              </Button>
              <Button onClick={handleAssignAndFinish} loading={isLoading} disabled={selectedVendors.length === 0}>
                Assign & Finish
              </Button>
            </>
          )}
        </>
      }
    >
      {/* Step indicator */}
      <div className="flex items-center gap-3 mb-6">
        {[
          { n: 1, label: "Basic Information" },
          { n: 2, label: "Assign Vendors" },
          { n: 3, label: "Review & Confirm" },
        ].map(({ n, label }) => (
          <div key={n} className="flex items-center gap-2">
            <div className={[
              "w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold border-2",
              step >= n
                ? "bg-[var(--primary)] border-[var(--primary)] text-white"
                : "border-[var(--border)] text-[var(--text-muted)]",
            ].join(" ")}>
              {n}
            </div>
            <span className={`text-xs font-medium hidden sm:block ${step >= n ? "text-[var(--text-primary)]" : "text-[var(--text-muted)]"}`}>
              {label}
            </span>
            {n < 3 && <div className="w-8 h-px bg-[var(--border)]" />}
          </div>
        ))}
      </div>

      {step === 1 && (
        <div className="space-y-4">
          {errors.general && (
            <div className="px-3 py-2 rounded-[var(--radius-sm)] bg-[var(--error-light)] border border-[var(--error-border)] text-sm text-[var(--error)]">
              {errors.general}
            </div>
          )}
          <Input
            label="Quotation Title"
            required
            value={form.title}
            onChange={(e) => update("title", e.target.value)}
            error={errors.title}
            placeholder="Office Renovation Materials"
          />
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-[var(--text-primary)]">
              Description <span className="text-[var(--error)]">*</span>
            </label>
            <textarea
              value={form.description}
              onChange={(e) => update("description", e.target.value)}
              placeholder="We are looking for quotations for the renovation of our new office building. Please provide your best pricing..."
              rows={4}
              className={`w-full px-3 py-2 text-sm bg-[var(--surface)] text-[var(--text-primary)] border rounded-[var(--radius-sm)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent resize-none ${errors.description ? "border-[var(--error)]" : "border-[var(--border)]"}`}
            />
            {errors.description && <p className="text-xs text-[var(--error)]">{errors.description}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Category"
              options={CATEGORIES}
              value={form.category}
              onChange={(e) => update("category", e.target.value)}
            />
            <Input
              label="Estimated Budget (Optional)"
              type="number"
              min="0"
              value={form.estimatedBudget}
              onChange={(e) => update("estimatedBudget", e.target.value)}
              error={errors.estimatedBudget}
              placeholder="$25,000"
              leftAddon={<span className="text-xs">$</span>}
            />
          </div>

          <Input
            label="Submission Deadline"
            type="date"
            required
            value={form.deadline}
            onChange={(e) => update("deadline", e.target.value)}
            error={errors.deadline}
            min={minDateStr}
          />
        </div>
      )}

      {step === 2 && (
        <div className="space-y-4">
          <p className="text-sm text-[var(--text-muted)]">
            Select vendors to assign this quotation request to. Selected vendors will be notified.
          </p>

          {selectedVendors.length > 0 && (
            <div className="px-3 py-2 rounded-[var(--radius-sm)] bg-[var(--primary-light)] text-sm text-[var(--primary)]">
              {selectedVendors.length} vendor(s) selected
            </div>
          )}

          <div className="max-h-72 overflow-y-auto space-y-2 border border-[var(--border)] rounded-[var(--radius-md)] p-3">
            {vendors.length === 0 ? (
              <p className="text-sm text-[var(--text-muted)] text-center py-4">No active vendors available</p>
            ) : (
              vendors.map((v) => {
                const isSelected = selectedVendors.includes(v._id);
                return (
                  <label
                    key={v._id}
                    className={[
                      "flex items-center gap-3 p-3 rounded-[var(--radius-sm)] cursor-pointer transition-colors",
                      isSelected ? "bg-[var(--table-selected)]" : "hover:bg-[var(--surface-hover)]",
                    ].join(" ")}
                  >
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => toggleVendor(v._id)}
                      className="w-4 h-4 rounded border-[var(--border)] text-[var(--primary)] focus:ring-[var(--primary)]"
                    />
                    <div className="w-7 h-7 rounded-full bg-[var(--primary-light)] flex items-center justify-center text-[var(--primary)] text-xs font-bold flex-shrink-0">
                      {v.companyName.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-[var(--text-primary)] truncate">{v.companyName}</p>
                      <p className="text-xs text-[var(--text-muted)] truncate">{v.email}</p>
                    </div>
                    {isSelected && (
                      <svg className="w-4 h-4 text-[var(--primary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </label>
                );
              })
            )}
          </div>
        </div>
      )}
    </Modal>
  );
}
