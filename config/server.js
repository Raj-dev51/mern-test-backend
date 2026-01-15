require("dotenv").config();
const app = require("../app");
const connectDB = require("../config/db");

let isConnected = false;

async function connectOnce() {
  if (isConnected) return;
  await connectDB();
  isConnected = true;
}

module.exports = async (req, res) => {
  await connectOnce();
  return app(req, res);
};
