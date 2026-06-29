import mongoose, { Schema, Document, Model } from "mongoose";
import { QuotationStatus } from "../types";

export interface IQuotationRequestDocument extends Document {
  quotationId: string;
  title: string;
  description: string;
  category?: string;
  estimatedBudget?: number;
  deadline: Date;
  status: QuotationStatus;
  createdBy: mongoose.Types.ObjectId;
  assignedVendors: mongoose.Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

const QuotationRequestSchema = new Schema<IQuotationRequestDocument>(
  {
    quotationId: { type: String, unique: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    category: String,
    estimatedBudget: { type: Number, min: 0 },
    deadline: { type: Date, required: true },
    status: {
      type: String,
      enum: ["Draft", "Published", "Cancelled", "Closed"],
      default: "Draft",
    },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    assignedVendors: [{ type: Schema.Types.ObjectId, ref: "Vendor" }],
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

// Mongoose 9: async pre-save, no next()
QuotationRequestSchema.pre("save", async function () {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const doc = this as any;
  if (doc.quotationId) return;
  const count = await QuotationRequest.countDocuments();
  const year = new Date().getFullYear();
  doc.quotationId = `Q-${year}-${String(count + 1).padStart(3, "0")}`;
});

export const QuotationRequest: Model<IQuotationRequestDocument> =
  mongoose.models.QuotationRequest ??
  mongoose.model<IQuotationRequestDocument>("QuotationRequest", QuotationRequestSchema);

export interface IQuotationResponseDocument extends Document {
  requestId: mongoose.Types.ObjectId;
  vendorId: mongoose.Types.ObjectId;
  proposedAmount: number;
  deliveryDuration: string;
  paymentTerms?: string;
  warranty?: string;
  validityPeriod?: string;
  additionalNotes?: string;
  attachment?: string;
  status: string; // mapped to BidStatus enum
  submittedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const QuotationResponseSchema = new Schema<IQuotationResponseDocument>(
  {
    requestId: { type: Schema.Types.ObjectId, ref: "QuotationRequest", required: true },
    vendorId: { type: Schema.Types.ObjectId, ref: "Vendor", required: true },
    proposedAmount: { type: Number, required: true, min: 0 },
    deliveryDuration: { type: String, required: true, trim: true },
    paymentTerms: String,
    warranty: String,
    validityPeriod: String,
    additionalNotes: String,
    attachment: String,
    status: {
      type: String,
      enum: ["Draft", "Submitted", "Under Review", "Approved", "Rejected", "Withdrawn"],
      default: "Submitted",
    },
    submittedAt: Date,
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

export const QuotationResponse: Model<IQuotationResponseDocument> =
  mongoose.models.QuotationResponse ??
  mongoose.model<IQuotationResponseDocument>("QuotationResponse", QuotationResponseSchema);
