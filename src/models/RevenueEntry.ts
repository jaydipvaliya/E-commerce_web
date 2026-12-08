import mongoose, { Schema, type Model, type Document, type Types } from "mongoose";

export interface IRevenueEntry extends Document {
  order: Types.ObjectId;
  type: "SALE" | "REFUND";
  amount: number;
  createdAt: Date;
}

const revenueEntrySchema = new Schema<IRevenueEntry>(
  {
    order: { type: Schema.Types.ObjectId, ref: "Order", required: true },
    type: { type: String, enum: ["SALE", "REFUND"], required: true },
    amount: { type: Number, required: true },
    createdAt: { type: Date, default: Date.now, index: true },
  },
  { versionKey: false }
);

// Prevent duplicate SALE or REFUND ledger entries for the same order
revenueEntrySchema.index({ order: 1, type: 1 }, { unique: true });

const RevenueEntry: Model<IRevenueEntry> =
  mongoose.models.RevenueEntry ||
  mongoose.model<IRevenueEntry>("RevenueEntry", revenueEntrySchema);

export default RevenueEntry;
