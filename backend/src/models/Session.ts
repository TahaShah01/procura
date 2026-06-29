import mongoose, { Schema, Document, Model } from "mongoose";

export interface ISessionDocument extends Document {
  userId: mongoose.Types.ObjectId;
  tokenHash: string;
  device: string;
  ipAddress: string;
  lastActive: Date;
  expiresAt: Date;
  isCurrent?: boolean;
}

const SessionSchema = new Schema<ISessionDocument>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    tokenHash: { type: String, required: true },
    device: { type: String, default: "Unknown" },
    ipAddress: { type: String, default: "0.0.0.0" },
    lastActive: { type: Date, default: Date.now },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true }
);

SessionSchema.index({ userId: 1 });
SessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const Session: Model<ISessionDocument> =
  mongoose.models.Session ?? mongoose.model<ISessionDocument>("Session", SessionSchema);

export default Session;
