const router = require("express").Router();
const { auth } = require("../middleware/auth.middleware");
const { createInvestment } = require("../controllers/investment.controller");

router.post("/", auth, createInvestment);

module.exports = router;
