const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    phone: { type: String, unique: true },

    password: { type: String, required: true },

    referralCode: { type: String, unique: true, index: true },
    referredBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null, index: true },

    walletBalance: { type: Number, default: 0 },

    totalROIReceived: { type: Number, default: 0 },
    totalLevelIncome: { type: Number, default: 0 },

    isActive: { type: Boolean, default: true },
    role: { type: String, enum: ["USER", "ADMIN"], default: "USER" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
