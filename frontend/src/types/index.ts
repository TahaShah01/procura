// ──────────────────────────────────────────
// Core Types
// ──────────────────────────────────────────

export type UserRole = "Administrator" | "Procurement Officer" | "Vendor";

export type RFQStatus = "Draft" | "Published" | "Cancelled" | "Closed";

export type BidStatus = "Draft" | "Submitted" | "Under Review" | "Approved" | "Rejected" | "Withdrawn";

// For backward compatibility while refactoring, though it's best to remove this
export type QuotationStatus = RFQStatus | BidStatus;

export interface AuthUser {
  id: string;
  _id: string;
  fullName: string;
  email: string;
  role: UserRole;
  phone?: string;
  isActive: boolean;
  lastLogin?: string;
  createdAt?: string;
}

export type VendorStatus = "Active" | "Inactive" | "Suspended";

export interface IVendor {
  _id: string;
  vendorName: string;
  companyName: string;
  email: string;
  contactNumber: string;
  businessAddress: string;
  status: VendorStatus;
  notes?: string;
  performanceScore?: number;
  createdAt: string;
}

export type VendorFormData = Omit<IVendor, "_id" | "createdAt" | "performanceScore">;

export interface IQuotationRequest {
  _id: string;
  quotationId: string;
  title: string;
  description: string;
  category?: string;
  estimatedBudget?: number;
  deadline: string;
  status: RFQStatus;
  createdBy: { _id: string; fullName: string; email: string; role?: string };
  assignedVendors: {
    _id: string;
    companyName: string;
    vendorName?: string;
    email: string;
    status?: string;
  }[];
  responses?: IQuotationResponse[];
  createdAt: string;
  updatedAt: string;
}

export interface IQuotationResponse {
  _id: string;
  requestId: string;
  vendorId: {
    _id: string;
    companyName: string;
    vendorName?: string;
    email: string;
  };
  proposedAmount: number;
  totalAmount?: number; // legacy
  deliveryDuration: string;
  deliveryTerms?: string; // legacy
  paymentTerms?: string;
  warranty?: string;
  validityPeriod?: string;
  additionalNotes?: string;
  remarks?: string; // legacy
  attachment?: string;
  status: BidStatus;
  submittedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface INotification {
  _id: string;
  userId: string;
  type: "info" | "success" | "warning" | "error";
  title: string;
  message: string;
  entity?: string;
  entityId?: string;
  isRead: boolean;
  createdAt: string;
}
