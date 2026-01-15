const mongoose = require("mongoose");
const Investment = require("../models/investment.model");
const ROIHistory = require("../models/history.model");
const ReferralIncome = require("../models/Referral.model");

exports.getDashboard = async (req, res) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.user.userId);

    const investments = await Investment.find({ userId }).sort({ createdAt: -1 });

    const roiAgg = await ROIHistory.aggregate([
      { $match: { userId, status: "CREDITED" } },
      { $group: { _id: "$userId", totalROI: { $sum: "$roiAmount" } } },
    ]);

    const levelAgg = await ReferralIncome.aggregate([
      { $match: { toUserId: userId, status: "PAID" } },
      { $group: { _id: "$toUserId", totalLevelIncome: { $sum: "$amount" } } },
    ]);

    const totalROI = roiAgg?.[0]?.totalROI || 0;
    const totalLevelIncome = levelAgg?.[0]?.totalLevelIncome || 0;

    return res.json({
      success: true,
      message: "Dashboard fetched successfully",
      data: {
        investments,
        totals: {
          totalROI,
          totalLevelIncome,
          totalIncome: totalROI + totalLevelIncome,
        },
      },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
