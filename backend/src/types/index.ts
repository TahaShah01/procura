// ============================================================
// PROCURA — Shared TypeScript Types
// ============================================================

export type UserRole = "Administrator" | "Procurement Officer" | "Vendor";

export type VendorStatus = "Active" | "Inactive" | "Suspended";

export type RFQStatus = "Draft" | "Published" | "Cancelled" | "Closed";

export type BidStatus = "Draft" | "Submitted" | "Under Review" | "Approved" | "Rejected" | "Withdrawn";

export type QuotationStatus = RFQStatus | BidStatus;

// ──────────────────────────────────────────
// User
// ──────────────────────────────────────────
export interface IUser {
  _id: string;
  fullName: string;
  email: string;
  password?: string;
  role: UserRole;
  phone?: string;
  profilePicture?: string;
  isActive: boolean;
  rememberMe?: boolean;
  resetPasswordToken?: string;
  resetPasswordExpires?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  profilePicture?: string;
}

export interface LoginActivity {
  _id: string;
  userId: string;
  action: "login" | "logout";
  ipAddress?: string;
  device?: string;
  timestamp: Date;
}

// ──────────────────────────────────────────
// Vendor
// ──────────────────────────────────────────
export interface IVendor {
  _id: string;
  vendorName: string;
  companyName: string;
  email: string;
  contactNumber: string;
  businessAddress: string;
  status: VendorStatus;
  notes?: string;
  quotationCount?: number;
  totalSpent?: number;
  createdBy: string;
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface VendorFormData {
  vendorName: string;
  companyName: string;
  email: string;
  contactNumber: string;
  businessAddress: string;
  status?: VendorStatus;
  notes?: string;
}

// ──────────────────────────────────────────
// Quotation
// ──────────────────────────────────────────
export interface IQuotationRequest {
  _id: string;
  quotationId: string; // e.g. Q-2024-018
  title: string;
  description: string;
  category?: string;
  estimatedBudget?: number;
  deadline: Date;
  status: RFQStatus;
  createdBy: string;
  assignedVendors: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface IQuotationResponse {
  _id: string;
  requestId: string;
  vendorId: string;
  proposedAmount: number;
  deliveryDuration: string;
  paymentTerms?: string;
  warranty?: string;
  additionalNotes?: string;
  attachment?: string;
  status: BidStatus;
  submittedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface QuotationHistory {
  _id: string;
  quotationId: string;
  action: string;
  performedBy: string;
  details?: string;
  timestamp: Date;
}

// ──────────────────────────────────────────
// API Response
// ──────────────────────────────────────────
export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  errors?: Record<string, string>;
}

// ──────────────────────────────────────────
// Activity Log
// ──────────────────────────────────────────
export interface IActivityLog {
  _id: string;
  userId: string;
  action: string;
  entity?: string;
  entityId?: string;
  details?: string;
  ipAddress?: string;
  timestamp: Date;
}

// ──────────────────────────────────────────
// Pagination
// ──────────────────────────────────────────
export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  pagination: PaginationMeta;
}
