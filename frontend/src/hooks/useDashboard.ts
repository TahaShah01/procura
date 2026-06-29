import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";

export interface DashboardData {
  stats: {
    totalVendors: number;
    activeQuotations: number;
    pendingQuotations: number;
    approvedQuotations: number;
  };
  recentActivities: {
    _id: string;
    action: string;
    details?: string;
    timestamp?: string;
    createdAt?: string;
    userId?: { fullName: string };
  }[];
  topVendors: {
    name: string;
    count: number;
    pct: number;
  }[];
  chartData: {
    month: string;
    requested: number;
    submitted: number;
    approved: number;
  }[];
  vendorView?: boolean;
}

export function useDashboard() {
  return useQuery({
    queryKey: ["dashboard", "summary"],
    queryFn: async (): Promise<DashboardData> => {
      const response = await apiFetch("/api/dashboard/summary");
      if (!response.ok) {
        throw new Error("Failed to fetch dashboard data");
      }
      const result = await response.json();
      return result.data;
    },
  });
}
