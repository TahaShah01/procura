import mongoose, { Schema, Document, Model } from "mongoose";
import { VendorStatus } from "../types";

export interface IVendorDocument extends Document {
  vendorName: string;
  companyName: string;
  email: string;
  contactNumber: string;
  businessAddress: string;
  status: VendorStatus;
  notes?: string;
  performanceScore?: number;
  createdBy: mongoose.Types.ObjectId;
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const VendorSchema = new Schema<IVendorDocument>(
  {
    vendorName: {
      type: String,
      required: [true, "Vendor name is required"],
      trim: true,
    },
    companyName: {
      type: String,
      required: [true, "Company name is required"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Please enter a valid email"],
    },
    contactNumber: {
      type: String,
      required: [true, "Contact number is required"],
      trim: true,
    },
    businessAddress: {
      type: String,
      required: [true, "Business address is required"],
      trim: true,
    },
    status: {
      type: String,
      enum: ["Active", "Inactive", "Suspended"],
      default: "Active",
    },
    notes: {
      type: String,
      trim: true,
    },
    performanceScore: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Index for search
VendorSchema.index({ vendorName: "text", companyName: "text", email: "text" });
VendorSchema.index({ email: 1 });
VendorSchema.index({ isDeleted: 1, status: 1 });

const Vendor: Model<IVendorDocument> =
  mongoose.models.Vendor ?? mongoose.model<IVendorDocument>("Vendor", VendorSchema);

export default Vendor;
