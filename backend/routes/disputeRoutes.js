const express = require("express");
const Dispute = require("../models/Dispute");
const Challan = require("../models/Challan");
const { protect, requireAdmin } = require("../middleware/auth");

const router = express.Router();

// GET /api/disputes - View disputes
router.get("/", protect, async (req, res) => {
  try {
    const filter = req.auth.role === "admin" ? {} : { owner: req.auth.id };
    const disputes = await Dispute.find(filter)
      .populate({
        path: "challan",
        select: "challanId violationType fineAmount location status",
        populate: { path: "vehicle", select: "registrationNumber vehicleType" },
      })
      .populate("owner", "name email")
      .sort({ createdAt: -1 });

    return res.json(disputes);
  } catch (err) {
    return res.status(500).json({ message: "Failed to load disputes.", error: err.message });
  }
});

// POST /api/disputes - Submit a dispute for an incorrect challan
router.post("/", protect, async (req, res) => {
  try {
    const { challanId, reason, description } = req.body;

    if (!challanId || !reason || !description) {
      return res.status(400).json({ message: "Challan, reason, and description are required." });
    }

    const challan = await Challan.findById(challanId);
    if (!challan) {
      return res.status(404).json({ message: "Challan not found." });
    }

    if (req.auth.role !== "admin" && String(challan.owner) !== req.auth.id) {
      return res.status(403).json({ message: "Not authorized to dispute this challan." });
    }

    if (challan.status === "Paid") {
      return res.status(400).json({ message: "Paid challans cannot be disputed." });
    }

    const dispute = await Dispute.create({
      challan: challan._id,
      owner: challan.owner,
      reason,
      description,
      status: "Pending",
    });

    challan.status = "Disputed";
    await challan.save();

    const populated = await Dispute.findById(dispute._id)
      .populate({
        path: "challan",
        select: "challanId violationType fineAmount location status",
        populate: { path: "vehicle", select: "registrationNumber vehicleType" },
      })
      .populate("owner", "name email");

    return res.status(201).json(populated);
  } catch (err) {
    return res.status(500).json({ message: "Failed to submit dispute.", error: err.message });
  }
});

// PATCH /api/disputes/:id - Admin reviews and updates dispute status
router.patch("/:id", protect, requireAdmin, async (req, res) => {
  try {
    const { status, adminRemarks = "" } = req.body;
    const allowed = ["Pending", "Under Review", "Approved", "Rejected"];
    if (!allowed.includes(status)) {
      return res.status(400).json({ message: "Invalid dispute status." });
    }

    const dispute = await Dispute.findById(req.params.id);
    if (!dispute) {
      return res.status(404).json({ message: "Dispute not found." });
    }

    dispute.status = status;
    dispute.adminRemarks = adminRemarks;
    dispute.reviewedBy = req.auth.id;
    await dispute.save();

    // Update linked challan status automatically when resolved
    if (status === "Approved") {
      await Challan.findByIdAndUpdate(dispute.challan, { status: "Cancelled" });
    } else if (status === "Rejected") {
      const ch = await Challan.findById(dispute.challan);
      if (ch && ch.status !== "Paid") {
        ch.status = "Pending";
        await ch.save();
      }
    }

    const populated = await Dispute.findById(dispute._id)
      .populate({
        path: "challan",
        select: "challanId violationType fineAmount location status",
        populate: { path: "vehicle", select: "registrationNumber vehicleType" },
      })
      .populate("owner", "name email");

    return res.json(populated);
  } catch (err) {
    return res.status(500).json({ message: "Failed to review dispute.", error: err.message });
  }
});

module.exports = router;
