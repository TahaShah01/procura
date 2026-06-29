import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import { QuotationStatus } from "@/types";

export interface ComparisonQuotation {
  _id: string;
  quotationId: string;
  title: string;
  status: QuotationStatus;
  deadline: string;
  estimatedBudget?: number;
  category?: string;
}

export interface ComparisonResponse {
  _id: string;
  vendorId: { _id: string; companyName: string; vendorName: string; email: string };
  proposedAmount: number;
  deliveryDuration: string;
  paymentTerms?: string;
  warranty?: string;
  additionalNotes?: string;
  status: QuotationStatus;
  submittedAt?: string;
  isBestPrice: boolean;
  isFastest: boolean;
  isBestValue: boolean;
}

export interface ComparisonData {
  quotation: ComparisonQuotation & {
    createdBy?: { fullName: string; email: string };
    assignedVendors: { _id: string; companyName: string; email: string }[];
  };
  responses: ComparisonResponse[];
  metrics: { lowestAmount: number | null; fastestDays: number | null };
}

export interface ReportsSummary {
  vendors: { total: number; active: number };
  quotations: {
    total: number;
    approved: number;
    pending: number;
    rejected: number;
    cancelled: number;
  };
  monthly: { month: string; count: number }[];
  statusBreakdown: { status: string; count: number }[];
}

// ─── Hooks ────────────────────────────────────────────────────────────────────

export function useComparableQuotations() {
  return useQuery({
    queryKey: ["comparison", "quotations"],
    queryFn: async (): Promise<ComparisonQuotation[]> => {
      const res = await apiFetch("/api/comparison/quotations");
      if (!res.ok) throw new Error("Failed to fetch comparable quotations");
      const json = await res.json();
      return json.data;
    },
  });
}

export function useComparisonData(quotationId: string) {
  return useQuery({
    queryKey: ["comparison", quotationId],
    queryFn: async (): Promise<ComparisonData> => {
      const res = await apiFetch(`/api/comparison/quotations/${quotationId}`);
      if (!res.ok) throw new Error("Failed to fetch comparison data");
      const json = await res.json();
      return json.data;
    },
    enabled: !!quotationId,
  });
}

export function useReportsSummary() {
  return useQuery({
    queryKey: ["reports", "summary"],
    queryFn: async (): Promise<ReportsSummary> => {
      const res = await apiFetch("/api/comparison/reports/summary");
      if (!res.ok) throw new Error("Failed to fetch reports summary");
      const json = await res.json();
      return json.data;
    },
  });
}

// Approve a bid from comparison (select winner) — posts to /approve endpoint
export function useApproveFromComparison() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ quotationId, responseId }: { quotationId: string; responseId: string }) => {
      const res = await apiFetch(`/api/quotations/${quotationId}/approve`, {
        method: "POST",
        body: JSON.stringify({ responseId }),
      });
      if (!res.ok) {
        const json = await res.json().catch(() => ({}));
        throw new Error(json.message || "Failed to approve quotation");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["comparison"] });
      queryClient.invalidateQueries({ queryKey: ["quotations"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard", "summary"] });
    },
  });
}
