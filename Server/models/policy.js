import mongoose from "mongoose";

const policySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    planId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Plan",
      required: true,
    },

    // Unique Policy Number
    policyNumber: { type: String, unique: true, required: true },

    // Status
    status: {
      type: String,
      enum: ["active", "expired", "pending_renewal", "renewed", "cancelled"],
      default: "active",
    },
    // Dates
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },

    // Financial info (important!)
    premium: { type: Number, required: true },
    currency: { type: String, default: "ETB" }, // ETB

    // Plan snapshot (frozen at purchase time)
    planSnapshot: {
      name: String,
      coverageAmount: Number,
      planType: String,
    },

    // Renewal info
    currentPeriodEnd: { type: Date },
    renewalCount: { type: Number, default: 0 },
    lastRenewedAt: { type: Date },
    renewalHistory: [
      {
        oldEndDate: { type: Date },
        newEndDate: { type: Date },
        periodStart: { type: Date },
        periodEnd: { type: Date },
        premium: { type: Number },
        paymentMethod: { type: String, default: "bank_transfer" },
        paymentStatus: {
          type: String,
          enum: ["pending", "verified", "rejected"],
          default: "pending",
        },
        paymentReference: { type: String },
        receiptUrl: { type: String },
        requestedAt: { type: Date, default: Date.now },
        approvedAt: { type: Date },
        approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
      },
    ],

    // Cancellation info
    cancellationReason: { type: String },
    cancelledAt: { type: Date },

    // Soft delete
    isDeleted: { type: Boolean, default: false },

    // Audit fields
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

// ---- Indexes for performance ----
policySchema.index({ userId: 1 });
policySchema.index({ planId: 1 });
policySchema.index({ status: 1 });
policySchema.index({ endDate: 1 });
policySchema.index({ isDeleted: 1 });

export default mongoose.model("Policy", policySchema);
