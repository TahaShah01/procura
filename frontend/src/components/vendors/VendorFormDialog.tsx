"use client";

import React, { useState, useEffect } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCreateVendor, useUpdateVendor } from "@/hooks/useVendors";
import { IVendor, VendorFormData } from "@/types";

interface VendorFormDialogProps {
  open: boolean;
  onClose: () => void;
  vendor: IVendor | null;
}

type ExtendedVendorFormData = VendorFormData & { password?: string };

const EMPTY: ExtendedVendorFormData = {
  vendorName: "",
  companyName: "",
  email: "",
  contactNumber: "",
  businessAddress: "",
  status: "Active",
  notes: "",
  password: "",
};

export function VendorFormDialog({ open, onClose, vendor }: VendorFormDialogProps) {
  const createVendor = useCreateVendor();
  const updateVendor = useUpdateVendor();
  const isEdit = !!vendor;

  const [form, setForm] = useState<ExtendedVendorFormData>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof ExtendedVendorFormData, string>>>({});
  const [serverError, setServerError] = useState("");

  useEffect(() => {
    if (open) {
      setForm(
        vendor
          ? {
              vendorName: vendor.vendorName,
              companyName: vendor.companyName,
              email: vendor.email,
              contactNumber: vendor.contactNumber,
              businessAddress: vendor.businessAddress,
              status: vendor.status,
              notes: vendor.notes ?? "",
              password: "",
            }
          : EMPTY
      );
      setErrors({});
      setServerError("");
    }
  }, [open, vendor]);

  const set = (key: keyof ExtendedVendorFormData) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    setForm((prev) => ({ ...prev, [key]: e.target.value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const validate = () => {
    const errs: typeof errors = {};
    if (!form.vendorName.trim()) errs.vendorName = "Vendor name is required";
    if (!form.companyName.trim()) errs.companyName = "Company name is required";
    if (!form.email.trim()) errs.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      errs.email = "Enter a valid email";
    if (!form.contactNumber.trim()) errs.contactNumber = "Contact number is required";
    if (!form.businessAddress.trim()) errs.businessAddress = "Business address is required";
    
    if (!isEdit) {
      if (!form.password?.trim() || form.password.length < 6) {
        errs.password = "Password must be at least 6 characters";
      }
    }
    return errs;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) {
      setErrors(errs);
      return;
    }

    try {
      if (isEdit && vendor) {
        await updateVendor.mutateAsync({ id: vendor._id, data: form });
      } else {
        await createVendor.mutateAsync(form);
      }
      onClose();
    } catch (err: any) {
      setServerError(err.message || "Something went wrong. Please try again.");
    }
  };

  const isPending = createVendor.isPending || updateVendor.isPending;

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-lg bg-[var(--color-card)] border border-[var(--color-border)] rounded-[var(--radius-lg)] shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--color-border)]">
          <h2 className="text-[15px] font-semibold text-[var(--color-text-primary)]">
            {isEdit ? "Edit Vendor" : "Add New Vendor"}
          </h2>
          <button
            onClick={onClose}
            disabled={isPending}
            className="text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          {serverError && (
            <div className="rounded-[var(--radius-md)] bg-[var(--color-danger)]/10 border border-[var(--color-danger)]/20 px-4 py-3 text-sm text-[var(--color-danger)]">
              {serverError}
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-[12px] font-medium text-[var(--color-text-secondary)]">
                Vendor Name <span className="text-[var(--color-danger)]">*</span>
              </label>
              <Input
                value={form.vendorName}
                onChange={set("vendorName")}
                placeholder="Contact person name"
                className={errors.vendorName ? "border-[var(--color-danger)]" : ""}
              />
              {errors.vendorName && (
                <p className="text-[11px] text-[var(--color-danger)]">{errors.vendorName}</p>
              )}
            </div>
            <div className="space-y-1.5">
              <label className="text-[12px] font-medium text-[var(--color-text-secondary)]">
                Company Name <span className="text-[var(--color-danger)]">*</span>
              </label>
              <Input
                value={form.companyName}
                onChange={set("companyName")}
                placeholder="Company / Business name"
                className={errors.companyName ? "border-[var(--color-danger)]" : ""}
              />
              {errors.companyName && (
                <p className="text-[11px] text-[var(--color-danger)]">{errors.companyName}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-[12px] font-medium text-[var(--color-text-secondary)]">
                Email <span className="text-[var(--color-danger)]">*</span>
              </label>
              <Input
                type="email"
                value={form.email}
                onChange={set("email")}
                placeholder="vendor@example.com"
                className={errors.email ? "border-[var(--color-danger)]" : ""}
              />
              {errors.email && (
                <p className="text-[11px] text-[var(--color-danger)]">{errors.email}</p>
              )}
            </div>
            <div className="space-y-1.5">
              <label className="text-[12px] font-medium text-[var(--color-text-secondary)]">
                Contact Number <span className="text-[var(--color-danger)]">*</span>
              </label>
              <Input
                value={form.contactNumber}
                onChange={set("contactNumber")}
                placeholder="+60 12 345 6789"
                className={errors.contactNumber ? "border-[var(--color-danger)]" : ""}
              />
              {errors.contactNumber && (
                <p className="text-[11px] text-[var(--color-danger)]">{errors.contactNumber}</p>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[12px] font-medium text-[var(--color-text-secondary)]">
              Business Address <span className="text-[var(--color-danger)]">*</span>
            </label>
            <Input
              value={form.businessAddress}
              onChange={set("businessAddress")}
              placeholder="Full business address"
              className={errors.businessAddress ? "border-[var(--color-danger)]" : ""}
            />
            {errors.businessAddress && (
              <p className="text-[11px] text-[var(--color-danger)]">{errors.businessAddress}</p>
            )}
          </div>

          {!isEdit && (
            <div className="space-y-1.5 p-3 rounded-lg border border-[var(--color-brand)]/20 bg-[var(--color-brand)]/5 animate-in fade-in slide-in-from-top-2">
              <p className="text-[12px] font-medium text-[var(--color-brand)] mb-2">Vendor Portal Credentials</p>
              <div className="space-y-1">
                <label className="text-[11px] font-medium text-[var(--color-text-secondary)]">
                  Account Password <span className="text-[var(--color-danger)]">*</span>
                </label>
                <Input
                  type="password"
                  value={form.password}
                  onChange={set("password")}
                  placeholder="Minimum 6 characters"
                  className={`h-8 text-sm ${errors.password ? "border-[var(--color-danger)]" : ""}`}
                />
                {errors.password && <p className="text-[10px] text-[var(--color-danger)]">{errors.password}</p>}
                <p className="text-[10px] text-[var(--color-text-muted)] mt-1">
                  The vendor will use their email and this password to log in.
                </p>
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-[12px] font-medium text-[var(--color-text-secondary)]">
                Status
              </label>
              <select
                value={form.status}
                onChange={set("status")}
                className="w-full text-sm rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-background)] text-[var(--color-text-primary)] px-3 py-2 h-10 focus:outline-none focus:ring-2 focus:ring-[var(--color-brand)]/30"
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
                <option value="Suspended">Suspended</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[12px] font-medium text-[var(--color-text-secondary)]">
              Notes
            </label>
            <textarea
              value={form.notes}
              onChange={set("notes")}
              rows={3}
              placeholder="Additional notes about this vendor…"
              className="w-full text-sm rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-background)] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-secondary)] px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[var(--color-brand)]/30 resize-none"
            />
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onClose}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button type="submit" size="sm" disabled={isPending}>
              {isPending
                ? isEdit
                  ? "Saving…"
                  : "Creating…"
                : isEdit
                ? "Save Changes"
                : "Add Vendor"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
