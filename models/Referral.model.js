const mongoose = require("mongoose");

const referralIncomeSchema = new mongoose.Schema(
  {
    fromUserId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    toUserId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },

    investmentId: { type: mongoose.Schema.Types.ObjectId, ref: "Investment", required: true, index: true },

    level: { type: Number, required: true, min: 1 },
    amount: { type: Number, required: true, min: 0 },

    status: { type: String, enum: ["PENDING", "PAID"], default: "PAID" },
    paidAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model("ReferralIncome", referralIncomeSchema);
