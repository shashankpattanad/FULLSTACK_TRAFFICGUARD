const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema(
  {
    receiptNumber: { type: String, required: true, unique: true },
    challan: { type: mongoose.Schema.Types.ObjectId, ref: "Challan", required: true },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    amount: { type: Number, required: true },
    paymentMethod: {
      type: String,
      enum: ["UPI", "Debit Card", "Credit Card", "Net Banking"],
      default: "UPI",
    },
    transactionId: { type: String, required: true, unique: true },
    status: {
      type: String,
      enum: ["Completed", "Verified"],
      default: "Completed",
    },
    paidAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Payment", paymentSchema);
