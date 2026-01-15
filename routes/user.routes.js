const router = require("express").Router();
const { auth } = require("../middleware/auth.middleware");
const { getDashboard } = require("../controllers/user.controller");

router.get("/dashboard", auth, getDashboard);

module.exports = router;
