const Investment = require("../models/investment.model");
const User = require("../models/user.model");
const ReferralIncome = require("../models/Referral.model");

// Example: 3 levels income
const LEVEL_COMMISSION = {
  1: 0.05, // 5%
  2: 0.03, // 3%
  3: 0.02, // 2%
};

exports.createInvestment = async (req, res) => {
  try {
    const userId = req.user.userId;

    const { amount, plan, roiPercentPerDay, startDate, endDate } = req.body;

    const investment = await Investment.create({
      userId,
      amount,
      plan,
      roiPercentPerDay,
      startDate,
      endDate,
      status: "ACTIVE",
    });

    // Level income distribution
    const investor = await User.findById(userId);
    let parentId = investor?.referredBy;

    let level = 1;
    while (parentId && level <= 3) {
      const parentUser = await User.findById(parentId);
      if (!parentUser) break;

      const rate = LEVEL_COMMISSION[level] || 0;
      const commissionAmount = amount * rate;

      if (commissionAmount > 0) {
        await ReferralIncome.create({
          fromUserId: userId,
          toUserId: parentUser._id,
          investmentId: investment._id,
          level,
          amount: commissionAmount,
          status: "PAID",
        });

        await User.findByIdAndUpdate(parentUser._id, {
          $inc: {
            walletBalance: commissionAmount,
            totalLevelIncome: commissionAmount,
          },
        });
      }

      parentId = parentUser.referredBy;
      level++;
    }

    return res.status(201).json({
      success: true,
      message: "Investment created successfully",
      data: investment,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
