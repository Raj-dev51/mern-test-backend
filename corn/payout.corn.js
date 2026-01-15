const cron = require("node-cron");
const CronRun = require("../models/corn.model");
const { calculateDailyROIForAllInvestments } = require("../services/payout.service");

function formatDateYYYYMMDD(dateObj) {
  const yyyy = dateObj.getFullYear();
  const mm = String(dateObj.getMonth() + 1).padStart(2, "0");
  const dd = String(dateObj.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

exports.startDailyPayoutCron = () => {
  cron.schedule("0 0 * * *", async () => {
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const runDateKey = formatDateYYYYMMDD(today);
      const jobName = "DAILY_ROI_PAYOUT";

      // job-level idempotency
      const alreadyRan = await CronRun.findOne({ jobName, runDate: runDateKey });
      if (alreadyRan) {
        console.log(` Cron already ran for ${runDateKey}, skipping`);
        return;
      }

      const result = await calculateDailyROIForAllInvestments(today);

      await CronRun.create({ jobName, runDate: runDateKey });

      console.log(" Daily payout completed:", result);
    } catch (err) {
      console.error(" Daily payout cron error:", err.message);
    }
  });

  console.log(" Daily payout cron started (Runs at 12:00 AM daily)");
};
