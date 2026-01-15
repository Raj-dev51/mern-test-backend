const router = require("express").Router();
const { auth } = require("../middleware/auth.middleware");
const { getReferralTree } = require("../controllers/referral.controller");

router.get("/tree", auth, getReferralTree);

module.exports = router;
