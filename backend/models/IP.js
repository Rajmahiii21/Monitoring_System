const mongoose = require("mongoose");

const ipSchema = new mongoose.Schema({
  ip: String,
  status: { type: String, default: "unknown" },
  lastChecked: Date
});

module.exports = mongoose.model("IP", ipSchema);