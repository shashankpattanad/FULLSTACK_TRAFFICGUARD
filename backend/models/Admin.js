const mongoose = require("mongoose");

const adminSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    badgeId: { type: String, required: true, unique: true, trim: true },
    department: { type: String, default: "Traffic Enforcement Division" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Admin", adminSchema);
