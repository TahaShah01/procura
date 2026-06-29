"use client";

import React, { useState, use } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Edit2, Trash2, Mail, Phone, MapPin, Building2 } from "lucide-react";
import { useVendor, useDeleteVendor } from "@/hooks/useVendors";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { VendorFormDialog } from "@/components/vendors/VendorFormDialog";
import { VendorStatus } from "@/types";
import { useAuth } from "@/lib/auth-context";

const STATUS_COLOR: Record<VendorStatus, "success" | "default" | "destructive"> = {
  Active: "success",
  Inactive: "default",
  Suspended: "destructive",
};

function initials(name: string) {
  return name.split(" ").slice(0, 2).map((w) => w[0]?.toUpperCase()).join("");
}

export default function VendorDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { user } = useAuth();
  const { data: vendor, isLoading, isError } = useVendor(id);
  const deleteVendor = useDeleteVendor();

  const [editOpen, setEditOpen] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const canManage =
    user?.role === "Administrator" || user?.role === "Procurement Officer";

  const handleDelete = async () => {
    await deleteVendor.mutateAsync(id);
    router.push("/vendors");
  };

  if (isError) {
    return (
      <div className="p-8 flex flex-col items-center justify-center gap-4">
        <p className="text-[var(--color-danger)]">Failed to load vendor.</p>
        <Button variant="outline" onClick={() => router.push("/vendors")}>
          Back to Vendors
        </Button>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col p-8 space-y-6">
      {/* Breadcrumb */}
      <div className="flex items-center justify-between">
        <nav className="flex items-center gap-2 text-sm text-[var(--color-text-secondary)]">
          <Link
            href="/vendors"
            className="flex items-center gap-1.5 hover:text-[var(--color-text-primary)] transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Vendors
          </Link>
          <span>/</span>
          <span className="text-[var(--color-text-primary)] font-medium">
            {isLoading ? "Loading…" : vendor?.companyName}
          </span>
        </nav>

        {canManage && !isLoading && vendor && (
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              className="gap-2"
              onClick={() => setEditOpen(true)}
            >
              <Edit2 className="h-3.5 w-3.5" />
              Edit
            </Button>
            <Button
              variant="destructive"
              size="sm"
              className="gap-2"
              onClick={() => setShowDeleteConfirm(true)}
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete
            </Button>
          </div>
        )}
      </div>

      {/* Vendor Hero */}
      <Card className="p-6">
        <div className="flex items-start gap-5">
          {isLoading ? (
            <>
              <Skeleton className="w-16 h-16 rounded-full flex-shrink-0" />
              <div className="flex-1 space-y-3">
                <Skeleton className="h-6 w-48" />
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-4 w-64" />
              </div>
            </>
          ) : vendor ? (
            <>
              <div className="w-16 h-16 rounded-full bg-[var(--color-brand)]/10 flex items-center justify-center text-[var(--color-brand)] text-2xl font-bold flex-shrink-0">
                {initials(vendor.companyName)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 flex-wrap">
                  <h1 className="text-xl font-bold text-[var(--color-text-primary)]">
                    {vendor.companyName}
                  </h1>
                  <Badge variant={STATUS_COLOR[vendor.status]}>{vendor.status}</Badge>
                  {vendor.performanceScore !== undefined && (
                    <Badge variant="outline" className="border-[var(--color-brand)] text-[var(--color-brand)] gap-1">
                      ⭐ {vendor.performanceScore} / 100
                    </Badge>
                  )}
                </div>
                <p className="text-sm text-[var(--color-text-secondary)] mt-1">
                  {vendor.vendorName}
                </p>
                <div className="flex flex-wrap gap-x-6 gap-y-2 mt-4 text-sm text-[var(--color-text-secondary)]">
                  <span className="flex items-center gap-2">
                    <Mail className="h-3.5 w-3.5" />
                    {vendor.email}
                  </span>
                  <span className="flex items-center gap-2">
                    <Phone className="h-3.5 w-3.5" />
                    {vendor.contactNumber}
                  </span>
                  <span className="flex items-center gap-2">
                    <MapPin className="h-3.5 w-3.5" />
                    {vendor.businessAddress}
                  </span>
                </div>
              </div>
            </>
          ) : null}
        </div>
      </Card>

      {/* Details Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="p-6 space-y-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex gap-4">
                <Skeleton className="h-4 w-28 flex-shrink-0" />
                <Skeleton className="h-4 flex-1" />
              </div>
            ))}
          </Card>
          <Card className="p-6 space-y-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-4 w-full" />
            ))}
          </Card>
        </div>
      ) : vendor ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="p-6">
            <h3 className="text-[13px] font-semibold text-[var(--color-text-primary)] uppercase tracking-widest mb-5">
              Contact Details
            </h3>
            <div className="space-y-4">
              {[
                { label: "Vendor Name", value: vendor.vendorName, icon: <Building2 className="h-3.5 w-3.5" /> },
                { label: "Email", value: vendor.email, icon: <Mail className="h-3.5 w-3.5" /> },
                { label: "Phone", value: vendor.contactNumber, icon: <Phone className="h-3.5 w-3.5" /> },
                { label: "Address", value: vendor.businessAddress, icon: <MapPin className="h-3.5 w-3.5" /> },
                { label: "Added On", value: new Date(vendor.createdAt).toLocaleDateString("en-US", { day: "2-digit", month: "long", year: "numeric" }) },
              ].map(({ label, value, icon }) => (
                <div key={label} className="flex gap-4">
                  <span className="text-[12px] text-[var(--color-text-secondary)] w-28 flex-shrink-0 pt-0.5 flex items-start gap-1.5">
                    {icon}
                    {label}
                  </span>
                  <span className="text-[13px] text-[var(--color-text-primary)]">{value}</span>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="text-[13px] font-semibold text-[var(--color-text-primary)] uppercase tracking-widest mb-5">
              Notes
            </h3>
            {vendor.notes ? (
              <p className="text-[13px] text-[var(--color-text-secondary)] leading-relaxed">
                {vendor.notes}
              </p>
            ) : (
              <p className="text-[13px] text-[var(--color-text-secondary)] italic">
                No notes added for this vendor.
              </p>
            )}
          </Card>
        </div>
      ) : null}

      {/* Delete Confirm */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-sm bg-[var(--color-card)] border border-[var(--color-border)] rounded-[var(--radius-lg)] p-6 space-y-4 shadow-2xl">
            <h3 className="text-[15px] font-semibold text-[var(--color-text-primary)]">
              Delete Vendor
            </h3>
            <p className="text-sm text-[var(--color-text-secondary)]">
              Are you sure you want to delete{" "}
              <span className="font-medium text-[var(--color-text-primary)]">
                {vendor?.companyName}
              </span>
              ? This action cannot be undone.
            </p>
            <div className="flex gap-2 justify-end pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowDeleteConfirm(false)}
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={handleDelete}
                disabled={deleteVendor.isPending}
              >
                {deleteVendor.isPending ? "Deleting…" : "Delete"}
              </Button>
            </div>
          </div>
        </div>
      )}

      <VendorFormDialog
        open={editOpen}
        onClose={() => setEditOpen(false)}
        vendor={vendor ?? null}
      />
    </div>
  );
}
