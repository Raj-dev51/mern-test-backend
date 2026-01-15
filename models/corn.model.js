const mongoose = require("mongoose");

const cronRunSchema = new mongoose.Schema(
  {
    jobName: { type: String, required: true },
    runDate: { type: String, required: true } 
  },
  { timestamps: true }
);

cronRunSchema.index({ jobName: 1, runDate: 1 }, { unique: true });

module.exports = mongoose.model("CronRun", cronRunSchema);
