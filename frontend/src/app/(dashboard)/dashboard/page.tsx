"use client";

import React from "react";
import Link from "next/link";
import { useAuth } from "@/lib/auth-context";
import { useDashboard } from "@/hooks/useDashboard";
import { StatsCard } from "@/components/dashboard/stats-card";
import { ChartCard } from "@/components/dashboard/chart-card";
import { AnalyticsCard } from "@/components/dashboard/analytics-card";
import { VendorPerformanceCard } from "@/components/dashboard/vendor-performance";
import { RecentActivity } from "@/components/dashboard/recent-activity";
import { buttonVariants } from "@/components/ui/button";
import { Plus, Users, FileText, Activity, CheckCircle2, Send, ClipboardList, Award } from "lucide-react";

export default function DashboardPage() {
  const { user } = useAuth();
  const { data, isLoading, isError } = useDashboard();

  if (isError) {
    return (
      <div className="p-8 flex items-center justify-center h-full">
        <p className="text-[var(--color-danger)] font-medium text-center">
          Failed to load dashboard data. Ensure the backend API is reachable.
        </p>
      </div>
    );
  }

  const isVendor = data?.vendorView === true;

  // Dynamic stat card configuration based on role
  const statCards = isVendor
    ? [
        {
          label: "Assigned RFQs",
          value: data?.stats.totalVendors,
          subLabel: "Quotation requests assigned to you",
          icon: <ClipboardList className="w-5 h-5" />,
          gradientFrom: "from-[#8C5A2B]/20",
          gradientTo: "to-[#8C5A2B]/5",
          borderColor: "border-[#8C5A2B]/20",
          iconBg: "bg-[#8C5A2B]/15",
          iconColor: "text-[#8C5A2B]",
        },
        {
          label: "Submitted Bids",
          value: data?.stats.activeQuotations,
          subLabel: "Quotation bids you've submitted",
          icon: <Send className="w-5 h-5" />,
          gradientFrom: "from-[#89A7B5]/20",
          gradientTo: "to-[#89A7B5]/5",
          borderColor: "border-[#89A7B5]/20",
          iconBg: "bg-[#89A7B5]/15",
          iconColor: "text-[#89A7B5]",
        },
        {
          label: "Pending RFQs",
          value: data?.stats.pendingQuotations,
          subLabel: "RFQs awaiting your bid",
          icon: <FileText className="w-5 h-5" />,
          gradientFrom: "from-[#D9A441]/20",
          gradientTo: "to-[#D9A441]/5",
          borderColor: "border-[#D9A441]/20",
          iconBg: "bg-[#D9A441]/15",
          iconColor: "text-[#D9A441]",
        },
        {
          label: "Approved Bids",
          value: data?.stats.approvedQuotations,
          subLabel: "Your bids that have been approved",
          icon: <Award className="w-5 h-5" />,
          gradientFrom: "from-[#4CAF6D]/20",
          gradientTo: "to-[#4CAF6D]/5",
          borderColor: "border-[#4CAF6D]/20",
          iconBg: "bg-[#4CAF6D]/15",
          iconColor: "text-[#4CAF6D]",
        },
      ]
    : [
        {
          label: "Total Vendors",
          value: data?.stats.totalVendors,
          subLabel: "Total active vendor profiles",
          icon: <Users className="w-5 h-5" />,
          gradientFrom: "from-[#8C5A2B]/20",
          gradientTo: "to-[#8C5A2B]/5",
          borderColor: "border-[#8C5A2B]/20",
          iconBg: "bg-[#8C5A2B]/15",
          iconColor: "text-[#8C5A2B]",
        },
        {
          label: "Active Quotations",
          value: data?.stats.activeQuotations,
          subLabel: "Quotations in progress",
          icon: <Activity className="w-5 h-5" />,
          gradientFrom: "from-[#89A7B5]/20",
          gradientTo: "to-[#89A7B5]/5",
          borderColor: "border-[#89A7B5]/20",
          iconBg: "bg-[#89A7B5]/15",
          iconColor: "text-[#89A7B5]",
        },
        {
          label: "Pending Review",
          value: data?.stats.pendingQuotations,
          subLabel: "Requires immediate attention",
          icon: <FileText className="w-5 h-5" />,
          gradientFrom: "from-[#D9A441]/20",
          gradientTo: "to-[#D9A441]/5",
          borderColor: "border-[#D9A441]/20",
          iconBg: "bg-[#D9A441]/15",
          iconColor: "text-[#D9A441]",
        },
        {
          label: "Approved",
          value: data?.stats.approvedQuotations,
          subLabel: "Successfully finalized",
          icon: <CheckCircle2 className="w-5 h-5" />,
          gradientFrom: "from-[#4CAF6D]/20",
          gradientTo: "to-[#4CAF6D]/5",
          borderColor: "border-[#4CAF6D]/20",
          iconBg: "bg-[#4CAF6D]/15",
          iconColor: "text-[#4CAF6D]",
        },
      ];

  return (
    <div className="flex-1 flex flex-col p-8 space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between pb-2">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-[var(--color-text-primary)]">
            Dashboard
          </h2>
          <p className="text-[var(--color-text-secondary)] mt-1 text-sm">
            Welcome back, {user?.fullName?.split(" ")[0] ?? "User"}. Here&apos;s today&apos;s overview.
          </p>
        </div>
        {user?.role !== "Vendor" && (
          <Link href="/quotations/create" className={buttonVariants({ variant: "default", className: "gap-2" })}>
            <Plus className="h-4 w-4" />
            New Quotation
          </Link>
        )}
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card) => (
          <StatsCard
            key={card.label}
            label={card.label}
            value={card.value}
            subLabel={card.subLabel}
            icon={card.icon}
            gradientFrom={card.gradientFrom}
            gradientTo={card.gradientTo}
            borderColor={card.borderColor}
            iconBg={card.iconBg}
            iconColor={card.iconColor}
            isLoading={isLoading}
          />
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <ChartCard data={data?.chartData} isLoading={isLoading} />
        <AnalyticsCard stats={data?.stats} isLoading={isLoading} />
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {!isVendor && <VendorPerformanceCard vendors={data?.topVendors} isLoading={isLoading} />}
        <RecentActivity activities={data?.recentActivities} isLoading={isLoading} />
      </div>
    </div>
  );
}
