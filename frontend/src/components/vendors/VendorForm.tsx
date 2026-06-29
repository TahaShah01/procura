/* eslint-disable */
// @ts-nocheck
"use client";

import React, { useState, useEffect } from "react";
import { Modal } from "@/components/ui";
import { Button } from "@/components/ui";
import { Input, Select, Textarea } from "@/components/ui";
import { IVendor } from "@/types";

interface VendorFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (msg: string) => void;
  vendor?: IVendor | null;
}

const STATUS_OPTIONS = [
  { value: "Active", label: "Active" },
  { value: "Inactive", label: "Inactive" },
  { value: "Suspended", label: "Suspended" },
];

const emptyForm = {
  vendorName: "",
  companyName: "",
  email: "",
  contactNumber: "",
  businessAddress: "",
  status: "Active",
  notes: "",
};

export function VendorForm({ isOpen, onClose, onSuccess, vendor }: VendorFormProps) {
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);

  const isEdit = !!vendor;

  useEffect(() => {
    if (vendor) {
      setForm({
        vendorName: vendor.vendorName ?? "",
        companyName: vendor.companyName ?? "",
        email: vendor.email ?? "",
        contactNumber: vendor.contactNumber ?? "",
        businessAddress: vendor.businessAddress ?? "",
        status: vendor.status ?? "Active",
        notes: vendor.notes ?? "",
      });
    } else {
      setForm(emptyForm);
    }
    setErrors({});
  }, [vendor, isOpen]);

  const update = (field: string, value: string) =>
    setForm((p) => ({ ...p, [field]: value }));

  const handleSubmit = async () => {
    setErrors({});
    setIsLoading(true);

    const url = isEdit ? `/api/vendors/${vendor!._id}` : "/api/vendors";
    const method = isEdit ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(form),
    });

    const data = await res.json();
    setIsLoading(false);

    if (data.success) {
      onSuccess(isEdit ? "Vendor updated successfully" : "Vendor added successfully");
      onClose();
    } else if (data.errors) {
      setErrors(data.errors);
    } else {
      setErrors({ general: data.message });
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEdit ? "Edit Vendor" : "Add New Vendor"}
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isLoading}>Cancel</Button>
          <Button onClick={handleSubmit} loading={isLoading}>
            {isEdit ? "Save Changes" : "Add Vendor"}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        {errors.general && (
          <div className="px-3 py-2 rounded-[var(--radius-sm)] bg-[var(--error-light)] border border-[var(--error-border)] text-sm text-[var(--error)]">
            {errors.general}
          </div>
        )}

        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Vendor Name"
            required
            value={form.vendorName}
            onChange={(e) => update("vendorName", e.target.value)}
            error={errors.vendorName}
            placeholder="John Smith"
          />
          <Input
            label="Company Name"
            required
            value={form.companyName}
            onChange={(e) => update("companyName", e.target.value)}
            error={errors.companyName}
            placeholder="Acme Corporation"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Email Address"
            type="email"
            required
            value={form.email}
            onChange={(e) => update("email", e.target.value)}
            error={errors.email}
            placeholder="contact@acme.com"
          />
          <Input
            label="Contact Number"
            required
            value={form.contactNumber}
            onChange={(e) => update("contactNumber", e.target.value)}
            error={errors.contactNumber}
            placeholder="+1 (212) 555-0123"
          />
        </div>

        <Input
          label="Business Address"
          required
          value={form.businessAddress}
          onChange={(e) => update("businessAddress", e.target.value)}
          error={errors.businessAddress}
          placeholder="123 Business Ave, New York, NY 10001"
        />

        {isEdit && (
          <Select
            label="Status"
            options={STATUS_OPTIONS}
            value={form.status}
            onChange={(e) => update("status", e.target.value)}
            error={errors.status}
          />
        )}

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-[var(--text-primary)]">Notes</label>
          <textarea
            value={form.notes}
            onChange={(e) => update("notes", e.target.value)}
            placeholder="Optional notes about this vendor..."
            rows={3}
            className="w-full px-3 py-2 text-sm bg-[var(--surface)] text-[var(--text-primary)] border border-[var(--border)] rounded-[var(--radius-sm)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent resize-none"
          />
        </div>
      </div>
    </Modal>
  );
}
