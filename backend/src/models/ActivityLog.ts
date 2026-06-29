import mongoose, { Schema, Document, Model } from "mongoose";

// ──────────────────────────────────────────
// Activity Log
// ──────────────────────────────────────────
export interface IActivityLogDocument extends Document {
  userId: mongoose.Types.ObjectId;
  action: string;
  entity?: string;
  entityId?: string;
  details?: string;
  ipAddress?: string;
  timestamp: Date;
}

const ActivityLogSchema = new Schema<IActivityLogDocument>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    action: {
      type: String,
      required: true,
      trim: true,
    },
    entity: {
      type: String,
      trim: true,
    },
    entityId: {
      type: String,
    },
    details: {
      type: String,
      trim: true,
    },
    ipAddress: {
      type: String,
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: false,
  }
);

ActivityLogSchema.index({ userId: 1, timestamp: -1 });
ActivityLogSchema.index({ action: 1 });

export const ActivityLog: Model<IActivityLogDocument> =
  mongoose.models.ActivityLog ??
  mongoose.model<IActivityLogDocument>("ActivityLog", ActivityLogSchema);

// ──────────────────────────────────────────
// Quotation History
// ──────────────────────────────────────────
export interface IQuotationHistoryDocument extends Document {
  quotationId: mongoose.Types.ObjectId;
  action: string;
  performedBy: mongoose.Types.ObjectId;
  details?: string;
  timestamp: Date;
}

const QuotationHistorySchema = new Schema<IQuotationHistoryDocument>(
  {
    quotationId: {
      type: Schema.Types.ObjectId,
      ref: "QuotationRequest",
      required: true,
    },
    action: {
      type: String,
      required: true,
      enum: ["Created", "Assigned", "Updated", "Submitted", "Approved", "Rejected", "Cancelled", "Withdrawn"],
    },
    performedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    details: {
      type: String,
      trim: true,
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: false }
);

QuotationHistorySchema.index({ quotationId: 1, timestamp: -1 });

export const QuotationHistory: Model<IQuotationHistoryDocument> =
  mongoose.models.QuotationHistory ??
  mongoose.model<IQuotationHistoryDocument>("QuotationHistory", QuotationHistorySchema);

// ──────────────────────────────────────────
// Login Activity
// ──────────────────────────────────────────
export interface ILoginActivityDocument extends Document {
  userId: mongoose.Types.ObjectId;
  action: "login" | "logout";
  ipAddress?: string;
  device?: string;
  timestamp: Date;
}

const LoginActivitySchema = new Schema<ILoginActivityDocument>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    action: {
      type: String,
      enum: ["login", "logout"],
      required: true,
    },
    ipAddress: String,
    device: String,
    timestamp: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: false }
);

LoginActivitySchema.index({ userId: 1, timestamp: -1 });

export const LoginActivity: Model<ILoginActivityDocument> =
  mongoose.models.LoginActivity ??
  mongoose.model<ILoginActivityDocument>("LoginActivity", LoginActivitySchema);
