const mongoose = require("mongoose");

const roiHistorySchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    investmentId: { type: mongoose.Schema.Types.ObjectId, ref: "Investment", required: true, index: true },

    date: { type: Date, required: true },
    roiAmount: { type: Number, required: true, min: 0 },
    roiPercent: { type: Number, required: true },

    status: { type: String, enum: ["CREDITED", "REVERSED"], default: "CREDITED" },
  },
  { timestamps: true }
);

roiHistorySchema.index({ investmentId: 1, date: 1 }, { unique: true });

module.exports = mongoose.model("ROIHistory", roiHistorySchema);
