const router = require("express").Router();
const { auth } = require("../middleware/auth.middleware");
const { runDailyPayoutManually } = require("../controllers/admin.controller");

router.post("/run-daily-payout", auth, runDailyPayoutManually);

module.exports = router;
