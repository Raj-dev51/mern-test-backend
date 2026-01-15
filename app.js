const express = require("express");
const cors = require("cors");
const morgan = require("morgan");

const authRoutes = require("./routes/auth.routes");
const investmentRoutes = require("./routes/investment.routes");
const userRoutes = require("./routes/user.routes");
const referralRoutes = require("./routes/referral.routes");
const adminRoutes = require("./routes/admin.routes");

// const { notFound } = require("./middleware/error.middleware");

const app = express();

app.use(
  cors({
    origin: "*", 
  })
);
app.use(express.json());
app.use(morgan("dev"));

app.get("/", (req, res) => {
  res.send("✅ Investment Referral API Running...");
});

app.use("/api/auth", authRoutes);
app.use("/api/investments", investmentRoutes);
app.use("/api/users", userRoutes);
app.use("/api/referrals", referralRoutes);
app.use("/api/admin", adminRoutes);

app.use(notFound);

module.exports = app;
