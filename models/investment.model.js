const mongoose = require("mongoose");

const investmentSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },

    amount: { type: Number, required: true, min: 1 },

    plan: {
      type: String,
      required: true,
      enum: ["BASIC", "STANDARD", "PREMIUM"],
    },

    roiPercentPerDay: { type: Number, required: true },

    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },

    status: {
      type: String,
      enum: ["ACTIVE", "COMPLETED", "CANCELLED"],
      default: "ACTIVE",
      index: true,
    },

    totalROIAccumulated: { type: Number, default: 0 },
    lastROICalculatedDate: { type: Date, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Investment", investmentSchema);
