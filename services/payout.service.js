const mongoose = require("mongoose");
const Investment = require("../models/investment.model");
const ROIHistory = require("../models/history.model");
const ReferralIncome = require("../models/Referral.model");
const User = require("../models/user.model");

// Commission on DAILY ROI amount
const LEVEL_COMMISSION = {
  1: 0.05,
  2: 0.03,
  3: 0.02
};

exports.calculateDailyROIForAllInvestments = async (runDate = new Date()) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const todayStart = new Date(runDate);
    todayStart.setHours(0, 0, 0, 0);

    const activeInvestments = await Investment.find({
      status: "ACTIVE",
      startDate: { $lte: todayStart },
      endDate: { $gte: todayStart }
    }).session(session);

    let roiCredits = 0;
    let levelCredits = 0;

    for (const inv of activeInvestments) {
      const dailyROI = (inv.amount * inv.roiPercentPerDay) / 100;
      if (dailyROI <= 0) continue;

      // ROI History (idempotent by unique index)
      try {
        await ROIHistory.create(
          [
            {
              userId: inv.userId,
              investmentId: inv._id,
              date: todayStart,
              roiAmount: dailyROI,
              roiPercent: inv.roiPercentPerDay
            }
          ],
          { session }
        );
      } catch (err) {
        // duplicate => already credited today
        if (err?.code === 11000) continue;
        throw err;
      }

      //  Update investment + user wallet
      await Investment.updateOne(
        { _id: inv._id },
        {
          $inc: { totalROIAccumulated: dailyROI },
          $set: { lastROICalculatedDate: todayStart }
        },
        { session }
      );

      await User.updateOne(
        { _id: inv.userId },
        {
          $inc: {
            walletBalance: dailyROI,
            totalROIReceived: dailyROI
          }
        },
        { session }
      );

      roiCredits += dailyROI;

      // Level income on ROI
      const investor = await User.findById(inv.userId).session(session);
      let parentId = investor?.referredBy;

      let level = 1;
      while (parentId && level <= 3) {
        const parentUser = await User.findById(parentId).session(session);
        if (!parentUser) break;

        const rate = LEVEL_COMMISSION[level] || 0;
        const levelIncomeAmount = dailyROI * rate;

        if (levelIncomeAmount > 0) {
          await ReferralIncome.create(
            [
              {
                fromUserId: inv.userId,
                toUserId: parentUser._id,
                investmentId: inv._id,
                level,
                amount: levelIncomeAmount,
                status: "PAID",
                paidAt: todayStart
              }
            ],
            { session }
          );

          await User.updateOne(
            { _id: parentUser._id },
            {
              $inc: {
                walletBalance: levelIncomeAmount,
                totalLevelIncome: levelIncomeAmount
              }
            },
            { session }
          );

          levelCredits += levelIncomeAmount;
        }

        parentId = parentUser.referredBy;
        level++;
      }
    }

    await session.commitTransaction();
    session.endSession();

    return {
      success: true,
      totalInvestmentsProcessed: activeInvestments.length,
      roiCredits,
      levelCredits
    };
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    throw error;
  }
};
