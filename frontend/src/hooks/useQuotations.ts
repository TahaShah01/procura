import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import { IQuotationRequest, IQuotationResponse, QuotationStatus } from "@/types";

// Extended type for the populated list view
export interface IQuotationListItem {
  _id: string;
  quotationId: string;
  title: string;
  description: string;
  category?: string;
  estimatedBudget?: number;
  deadline: string;
  status: QuotationStatus;
  createdAt: string;
  updatedAt: string;
  createdBy?: { fullName: string; email: string };
  assignedVendors: { _id: string; companyName: string; email: string }[];
}

export interface IQuotationDetail extends IQuotationListItem {
  responses: IQuotationResponse[];
}

export interface QuotationFormData {
  title: string;
  description: string;
  category?: string;
  estimatedBudget?: number;
  deadline: string;
  assignedVendors?: string[];
}

interface QuotationsResponse {
  items: IQuotationListItem[];
  pagination: { total: number; page: number; limit: number; totalPages: number };
}

// ─── Hooks ───────────────────────────────────────────────────────────────────

export function useQuotations(params?: {
  page?: number;
  limit?: number;
  status?: string;
  search?: string;
  sortBy?: string;
  order?: string;
}) {
  const qs = new URLSearchParams();
  if (params?.page) qs.set("page", String(params.page));
  if (params?.limit) qs.set("limit", String(params.limit));
  if (params?.status && params.status !== "All") qs.set("status", params.status);
  if (params?.search) qs.set("search", params.search);
  if (params?.sortBy) qs.set("sortBy", params.sortBy);
  if (params?.order) qs.set("order", params.order);

  return useQuery({
    queryKey: ["quotations", params],
    queryFn: async (): Promise<QuotationsResponse> => {
      const response = await apiFetch(`/api/quotations?${qs.toString()}`);
      if (!response.ok) throw new Error("Failed to fetch quotations");
      const result = await response.json();
      return result.data;
    },
  });
}

export function useQuotation(id: string) {
  return useQuery({
    queryKey: ["quotations", id],
    queryFn: async (): Promise<IQuotationDetail> => {
      const response = await apiFetch(`/api/quotations/${id}`);
      if (!response.ok) throw new Error("Failed to fetch quotation");
      const result = await response.json();
      return result.data;
    },
    enabled: !!id,
  });
}

export function useCreateQuotation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: QuotationFormData): Promise<IQuotationRequest> => {
      const response = await apiFetch("/api/quotations", {
        method: "POST",
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.message || "Failed to create quotation");
      }
      const result = await response.json();
      return result.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["quotations"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard", "summary"] });
    },
  });
}

export function useUpdateQuotation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<QuotationFormData> }) => {
      const response = await apiFetch(`/api/quotations/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.message || "Failed to update quotation");
      }
      return response.json();
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ["quotations"] });
      queryClient.invalidateQueries({ queryKey: ["quotations", id] });
    },
  });
}

export function useUpdateQuotationStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: QuotationStatus }) => {
      const response = await apiFetch(`/api/quotations/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.message || "Failed to update status");
      }
      return response.json();
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ["quotations"] });
      queryClient.invalidateQueries({ queryKey: ["quotations", id] });
      queryClient.invalidateQueries({ queryKey: ["dashboard", "summary"] });
    },
  });
}

export function useDeleteQuotation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const response = await apiFetch(`/api/quotations/${id}`, { method: "DELETE" });
      if (!response.ok) throw new Error("Failed to delete quotation");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["quotations"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard", "summary"] });
    },
  });
}
