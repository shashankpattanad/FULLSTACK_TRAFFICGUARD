const mongoose = require("mongoose");

const disputeSchema = new mongoose.Schema(
  {
    challan: { type: mongoose.Schema.Types.ObjectId, ref: "Challan", required: true },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    reason: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ["Pending", "Under Review", "Approved", "Rejected"],
      default: "Pending",
    },
    adminRemarks: { type: String, default: "" },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: "Admin" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Dispute", disputeSchema);
