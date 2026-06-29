import React, { useState, useEffect } from "react";
import { X, User, Mail, Shield, Phone, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";

interface UserFormDialogProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const EMPTY = {
  fullName: "",
  email: "",
  password: "",
  role: "Procurement Officer",
  phone: "",
  companyName: "",
  businessAddress: "",
};

export function UserFormDialog({ open, onClose, onSuccess }: UserFormDialogProps) {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState<Partial<typeof EMPTY>>({});
  const [serverError, setServerError] = useState("");
  const [isPending, setIsPending] = useState(false);

  useEffect(() => {
    if (open) {
      setForm(EMPTY);
      setErrors({});
      setServerError("");
    }
  }, [open]);

  const set = (key: keyof typeof EMPTY) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm((prev) => ({ ...prev, [key]: e.target.value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const validate = () => {
    const errs: typeof errors = {};
    if (!form.fullName.trim()) errs.fullName = "Full name is required";
    if (!form.email.trim()) errs.email = "Email is required";
    else if (!/^\S+@\S+\.\S+$/.test(form.email)) errs.email = "Invalid email format";
    if (!form.password.trim() || form.password.length < 6) errs.password = "Password must be at least 6 characters";
    if (!form.role) errs.role = "Role is required";
    
    if (form.role === "Vendor") {
      if (!form.companyName.trim()) errs.companyName = "Company Name is required for vendors";
      if (!form.businessAddress.trim()) errs.businessAddress = "Business Address is required for vendors";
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

    setIsPending(true);
    setServerError("");

    try {
      const res = await api.post("/users", form);
      if (res.data.success) {
        onSuccess();
        onClose();
      } else {
        setServerError(res.data.message || "Failed to create user");
      }
    } catch (err: any) {
      setServerError(err.response?.data?.message || err.message || "Something went wrong.");
    } finally {
      setIsPending(false);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-md max-h-[90vh] overflow-y-auto bg-[var(--color-card)] border border-[var(--color-border)] rounded-[var(--radius-lg)] shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--color-border)] sticky top-0 bg-[var(--color-card)] z-10">
          <h2 className="text-[15px] font-semibold text-[var(--color-text-primary)]">
            Add New User
          </h2>
          <button onClick={onClose} disabled={isPending} className="text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]">
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          {serverError && (
            <div className="rounded-[var(--radius-md)] bg-[var(--color-danger)]/10 border border-[var(--color-danger)]/20 px-4 py-3 text-sm text-[var(--color-danger)]">
              {serverError}
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-[12px] font-medium text-[var(--color-text-secondary)] flex items-center gap-1.5">
              <User className="h-3.5 w-3.5" /> Full Name <span className="text-[var(--color-danger)]">*</span>
            </label>
            <Input
              value={form.fullName}
              onChange={set("fullName")}
              placeholder="e.g. Jane Doe"
              className={errors.fullName ? "border-[var(--color-danger)]" : ""}
            />
            {errors.fullName && <p className="text-[11px] text-[var(--color-danger)]">{errors.fullName}</p>}
          </div>

          <div className="space-y-1.5">
            <label className="text-[12px] font-medium text-[var(--color-text-secondary)] flex items-center gap-1.5">
              <Mail className="h-3.5 w-3.5" /> Email Address <span className="text-[var(--color-danger)]">*</span>
            </label>
            <Input
              type="email"
              value={form.email}
              onChange={set("email")}
              placeholder="jane.doe@company.com"
              className={errors.email ? "border-[var(--color-danger)]" : ""}
            />
            {errors.email && <p className="text-[11px] text-[var(--color-danger)]">{errors.email}</p>}
          </div>

          <div className="space-y-1.5">
            <label className="text-[12px] font-medium text-[var(--color-text-secondary)] flex items-center gap-1.5">
              <Lock className="h-3.5 w-3.5" /> Password <span className="text-[var(--color-danger)]">*</span>
            </label>
            <Input
              type="password"
              value={form.password}
              onChange={set("password")}
              placeholder="Minimum 6 characters"
              className={errors.password ? "border-[var(--color-danger)]" : ""}
            />
            {errors.password && <p className="text-[11px] text-[var(--color-danger)]">{errors.password}</p>}
          </div>

          <div className="space-y-1.5">
            <label className="text-[12px] font-medium text-[var(--color-text-secondary)] flex items-center gap-1.5">
              <Shield className="h-3.5 w-3.5" /> Role <span className="text-[var(--color-danger)]">*</span>
            </label>
            <select
              value={form.role}
              onChange={set("role")}
              className="w-full h-9 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-background)] px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-brand)]/30 text-[var(--color-text-primary)]"
            >
              <option value="Administrator">Administrator</option>
              <option value="Procurement Officer">Procurement Officer</option>
              <option value="Vendor">Vendor</option>
            </select>
          </div>

          {form.role === "Vendor" && (
            <>
              <div className="space-y-1.5 p-3 rounded-lg border border-[var(--color-brand)]/20 bg-[var(--color-brand)]/5 animate-in fade-in slide-in-from-top-2">
                <p className="text-[12px] font-medium text-[var(--color-brand)] mb-2">Vendor Details Required</p>
                <div className="space-y-3">
                  <div className="space-y-1">
                    <label className="text-[11px] font-medium text-[var(--color-text-secondary)]">
                      Company Name <span className="text-[var(--color-danger)]">*</span>
                    </label>
                    <Input
                      value={form.companyName}
                      onChange={set("companyName")}
                      placeholder="e.g. Acme Corp"
                      className={`h-8 text-sm ${errors.companyName ? "border-[var(--color-danger)]" : ""}`}
                    />
                    {errors.companyName && <p className="text-[10px] text-[var(--color-danger)]">{errors.companyName}</p>}
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] font-medium text-[var(--color-text-secondary)]">
                      Business Address <span className="text-[var(--color-danger)]">*</span>
                    </label>
                    <Input
                      value={form.businessAddress}
                      onChange={set("businessAddress")}
                      placeholder="e.g. 123 Business Rd"
                      className={`h-8 text-sm ${errors.businessAddress ? "border-[var(--color-danger)]" : ""}`}
                    />
                    {errors.businessAddress && <p className="text-[10px] text-[var(--color-danger)]">{errors.businessAddress}</p>}
                  </div>
                </div>
              </div>
            </>
          )}

          <div className="space-y-1.5">
            <label className="text-[12px] font-medium text-[var(--color-text-secondary)] flex items-center gap-1.5">
              <Phone className="h-3.5 w-3.5" /> Phone Number
            </label>
            <Input
              value={form.phone}
              onChange={set("phone")}
              placeholder="+1 (555) 000-0000"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-4 border-t border-[var(--color-border)]">
            <Button type="button" variant="outline" size="sm" onClick={onClose} disabled={isPending}>
              Cancel
            </Button>
            <Button type="submit" size="sm" disabled={isPending}>
              {isPending ? "Creating..." : "Create User"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
