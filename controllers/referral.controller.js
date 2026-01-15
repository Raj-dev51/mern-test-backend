const mongoose = require("mongoose");
const User = require("../models/user.model");
const Investment = require("../models/investment.model");
const ROIHistory = require("../models/history.model");
const ReferralIncome = require("../models/Referral.model");

// ✅ helper: get totals for one user
async function getUserTotals(userId) {
  const uid = new mongoose.Types.ObjectId(userId);

  // Total Investment Amount + Count
  const investmentAgg = await Investment.aggregate([
    { $match: { userId: uid } },
    {
      $group: {
        _id: "$userId",
        totalInvestmentAmount: { $sum: "$amount" },
        totalInvestments: { $sum: 1 },
        activeInvestments: {
          $sum: { $cond: [{ $eq: ["$status", "ACTIVE"] }, 1, 0] },
        },
      },
    },
  ]);

  // Total ROI Earned
  const roiAgg = await ROIHistory.aggregate([
    { $match: { userId: uid, status: "CREDITED" } },
    {
      $group: {
        _id: "$userId",
        totalROI: { $sum: "$roiAmount" },
      },
    },
  ]);

  // Total Level Income Earned
  const levelAgg = await ReferralIncome.aggregate([
    { $match: { toUserId: uid, status: "PAID" } },
    {
      $group: {
        _id: "$toUserId",
        totalLevelIncome: { $sum: "$amount" },
      },
    },
  ]);

  const totalInvestmentAmount = investmentAgg?.[0]?.totalInvestmentAmount || 0;
  const totalInvestments = investmentAgg?.[0]?.totalInvestments || 0;
  const activeInvestments = investmentAgg?.[0]?.activeInvestments || 0;

  const totalROI = roiAgg?.[0]?.totalROI || 0;
  const totalLevelIncome = levelAgg?.[0]?.totalLevelIncome || 0;

  return {
    totalInvestmentAmount,
    totalInvestments,
    activeInvestments,
    totalROI,
    totalLevelIncome,
    totalIncome: totalROI + totalLevelIncome,
  };
}

// ✅ Build tree with totals
async function buildTreeWithTotals(userId, level = 1, maxLevel = 5) {
  if (level > maxLevel) return [];

  const children = await User.find({ referredBy: userId })
    .select("_id name email referralCode walletBalance createdAt")
    .lean();

  for (let child of children) {
    child.level = level;

    // ✅ Add totals inside referral node
    child.totals = await getUserTotals(child._id);

    // ✅ Recursive children
    child.children = await buildTreeWithTotals(child._id, level + 1, maxLevel);
  }

  return children;
}

exports.getReferralTree = async (req, res) => {
  try {
    const userId = req.user.userId;

    const tree = await buildTreeWithTotals(userId, 1, 5);

    return res.json({
      success: true,
      message: "Referral tree with totals fetched successfully",
      data: {
        userId,
        referralTree: tree,
      },
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};
