require("dotenv").config();
const app = require("./app");
const connectDB = require("./config/db");
const { startDailyPayoutCron } = require("./corn/payout.corn");

const PORT = process.env.PORT || 5000;

connectDB();

//  Start cron
startDailyPayoutCron();

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
