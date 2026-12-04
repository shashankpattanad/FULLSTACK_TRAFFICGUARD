const express = require("express");
const Payment = require("../models/Payment");
const Challan = require("../models/Challan");
const { protect, requireAdmin } = require("../middleware/auth");

const router = express.Router();

// GET /api/payments - View payment transaction history
router.get("/", protect, async (req, res) => {
  try {
    const filter = req.auth.role === "admin" ? {} : { owner: req.auth.id };
    const payments = await Payment.find(filter)
      .populate({
        path: "challan",
        select: "challanId violationType fineAmount location violationDate",
        populate: { path: "vehicle", select: "registrationNumber vehicleType" },
      })
      .populate("owner", "name email phone")
      .sort({ paidAt: -1 });

    return res.json(payments);
  } catch (err) {
    return res.status(500).json({ message: "Failed to load payments.", error: err.message });
  }
});

// POST /api/payments/simulate - Simulate fine payment & generate receipt
router.post("/simulate", protect, async (req, res) => {
  try {
    const { challanId, paymentMethod = "UPI" } = req.body;

    const challan = await Challan.findById(challanId);
    if (!challan) {
      return res.status(404).json({ message: "Challan not found." });
    }

    if (req.auth.role !== "admin" && String(challan.owner) !== req.auth.id) {
      return res.status(403).json({ message: "Not authorized to pay this challan." });
    }

    if (challan.status === "Paid") {
      return res.status(400).json({ message: "This challan is already paid." });
    }

    const suffix = Date.now().toString().slice(-6);
    const payment = await Payment.create({
      receiptNumber: `RCPT-${suffix}`,
      challan: challan._id,
      owner: challan.owner,
      amount: challan.fineAmount,
      paymentMethod,
      transactionId: `TXN${suffix}${Math.floor(10 + Math.random() * 90)}`,
      status: "Completed",
    });

    challan.status = "Paid";
    await challan.save();

    const populated = await Payment.findById(payment._id)
      .populate({
        path: "challan",
        select: "challanId violationType fineAmount location violationDate",
        populate: { path: "vehicle", select: "registrationNumber vehicleType" },
      })
      .populate("owner", "name email phone");

    return res.status(201).json(populated);
  } catch (err) {
    return res.status(500).json({ message: "Payment simulation failed.", error: err.message });
  }
});

// PATCH /api/payments/:id/verify - Admin verifies simulated payment record
router.patch("/:id/verify", protect, requireAdmin, async (req, res) => {
  try {
    const payment = await Payment.findByIdAndUpdate(
      req.params.id,
      { status: "Verified" },
      { new: true }
    );

    if (!payment) {
      return res.status(404).json({ message: "Payment record not found." });
    }

    return res.json(payment);
  } catch (err) {
    return res.status(500).json({ message: "Failed to verify payment.", error: err.message });
  }
});

module.exports = router;
