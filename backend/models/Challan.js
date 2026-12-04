const mongoose = require("mongoose");

const challanSchema = new mongoose.Schema(
  {
    challanId: { type: String, required: true, unique: true, trim: true },
    vehicle: { type: mongoose.Schema.Types.ObjectId, ref: "Vehicle", required: true },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    violationType: {
      type: String,
      enum: ["No Helmet", "Signal Violation", "No Seat Belt", "Over-Speeding"],
      required: true,
    },
    fineAmount: { type: Number, required: true },
    location: { type: String, required: true, trim: true },
    violationDate: { type: Date, default: Date.now },
    evidenceImage: { type: String, default: "" },
    status: {
      type: String,
      enum: ["Pending", "Paid", "Disputed", "Cancelled"],
      default: "Pending",
    },
    issuedBy: { type: mongoose.Schema.Types.ObjectId, ref: "Admin" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Challan", challanSchema);
