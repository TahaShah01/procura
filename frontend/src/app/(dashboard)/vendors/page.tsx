"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Plus, Search, Users } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { useVendors, useDeleteVendor } from "@/hooks/useVendors";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { IVendor, VendorStatus } from "@/types";
import { VendorFormDialog } from "@/components/vendors/VendorFormDialog";

const STATUS_COLOR: Record<VendorStatus, "success" | "default" | "destructive"> = {
  Active: "success",
  Inactive: "default",
  Suspended: "destructive",
};

function initials(name: string) {
  return name
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");
}

export default function VendorsPage() {
  const { user } = useAuth();
  const { data: vendors = [], isLoading, isError } = useVendors();
  const deleteVendor = useDeleteVendor();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [formOpen, setFormOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<IVendor | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const canManage =
    user?.role === "Administrator" || user?.role === "Procurement Officer";

  const filtered = vendors.filter((v) => {
    const matchSearch =
      !search ||
      v.vendorName.toLowerCase().includes(search.toLowerCase()) ||
      v.companyName.toLowerCase().includes(search.toLowerCase()) ||
      v.email.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === "All" || v.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const handleDelete = async (id: string) => {
    await deleteVendor.mutateAsync(id);
    setDeleteId(null);
  };

  return (
    <div className="flex-1 flex flex-col p-8 space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-[var(--color-text-primary)]">
            Vendors
          </h2>
          <p className="text-sm text-[var(--color-text-secondary)] mt-1">
            {vendors.length} vendor{vendors.length !== 1 ? "s" : ""} registered
          </p>
        </div>
        {canManage && (
          <Button
            onClick={() => {
              setEditTarget(null);
              setFormOpen(true);
            }}
            className="gap-2"
          >
            <Plus className="h-4 w-4" />
            Add Vendor
          </Button>
        )}
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--color-text-secondary)]" />
            <input
              type="text"
              placeholder="Search vendors by name, company or email…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-sm rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-background)] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-secondary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-brand)]/30"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-sm rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-background)] text-[var(--color-text-primary)] px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[var(--color-brand)]/30"
          >
            {["All", "Active", "Inactive", "Suspended"].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </div>
      </Card>

      {/* Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--color-border)] bg-[var(--color-surface)]">
                {["Vendor", "Company", "Email", "Phone", "Status", "Added", ""].map(
                  (h) => (
                    <th
                      key={h}
                      className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-widest text-[var(--color-text-secondary)]"
                    >
                      {h}
                    </th>
                  )
                )}
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <tr
                    key={i}
                    className="border-b border-[var(--color-border)] last:border-0"
                  >
                    {Array.from({ length: 7 }).map((_, j) => (
                      <td key={j} className="px-4 py-3">
                        <Skeleton className="h-4 w-full" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : isError ? (
                <tr>
                  <td colSpan={7} className="px-4 py-16 text-center">
                    <p className="text-[var(--color-danger)] text-sm">
                      Failed to load vendors. Is the backend running?
                    </p>
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-16">
                    <EmptyState
                      icon={<Users className="h-6 w-6" />}
                      title="No Vendors Found"
                      description={
                        search
                          ? "Try adjusting your search or filter."
                          : "Get started by adding your first vendor."
                      }
                      action={
                        canManage && !search ? (
                          <Button
                            size="sm"
                            onClick={() => {
                              setEditTarget(null);
                              setFormOpen(true);
                            }}
                          >
                            Add Vendor
                          </Button>
                        ) : undefined
                      }
                    />
                  </td>
                </tr>
              ) : (
                filtered.map((vendor) => (
                  <tr
                    key={vendor._id}
                    className="border-b border-[var(--color-border)] last:border-0 hover:bg-[var(--color-surface)] transition-colors"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-[var(--color-brand)]/10 flex items-center justify-center text-[var(--color-brand)] text-xs font-bold flex-shrink-0">
                          {initials(vendor.companyName)}
                        </div>
                        <Link
                          href={`/vendors/${vendor._id}`}
                          className="font-medium text-[var(--color-text-primary)] hover:text-[var(--color-brand)] transition-colors"
                        >
                          {vendor.vendorName}
                        </Link>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-[var(--color-text-secondary)]">
                      {vendor.companyName}
                    </td>
                    <td className="px-4 py-3 text-[var(--color-text-secondary)]">
                      {vendor.email}
                    </td>
                    <td className="px-4 py-3 text-[var(--color-text-secondary)]">
                      {vendor.contactNumber}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={STATUS_COLOR[vendor.status]}>
                        {vendor.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-[var(--color-text-secondary)]">
                      {new Date(vendor.createdAt).toLocaleDateString("en-US", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2 justify-end">
                        <Link
                          href={`/vendors/${vendor._id}`}
                          className="text-xs text-[var(--color-brand)] hover:underline"
                        >
                          View
                        </Link>
                        {canManage && (
                          <>
                            <button
                              onClick={() => {
                                setEditTarget(vendor);
                                setFormOpen(true);
                              }}
                              className="text-xs text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDelete(vendor._id)}
                              disabled={deleteVendor.isPending && deleteId === vendor._id}
                              className="text-xs text-[var(--color-danger)] hover:opacity-80 disabled:opacity-40"
                            >
                              Delete
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <VendorFormDialog
        open={formOpen}
        onClose={() => setFormOpen(false)}
        vendor={editTarget}
      />
    </div>
  );
}
