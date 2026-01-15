const { calculateDailyROIForAllInvestments } = require("../services/payout.service");

exports.runDailyPayoutManually = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const result = await calculateDailyROIForAllInvestments(today);

    return res.json({
      success: true,
      message: "Daily payout executed manually",
      data: result
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};
