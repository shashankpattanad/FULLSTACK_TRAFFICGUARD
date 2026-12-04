const express = require("express");
const Challan = require("../models/Challan");
const Vehicle = require("../models/Vehicle");
const { VIOLATION_FINES } = require("../config/fines");
const { protect, requireAdmin } = require("../middleware/auth");

const router = express.Router();

// GET /api/challans/categories - Returns violation categories & auto-calculated fine amounts
router.get("/categories", (req, res) => {
  return res.json(VIOLATION_FINES);
});

// GET /api/challans - Search & view challans
router.get("/", protect, async (req, res) => {
  try {
    const { search, status } = req.query;
    const filter = req.auth.role === "admin" ? {} : { owner: req.auth.id };

    if (status && status !== "All") {
      filter.status = status;
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), "i");
      const matchingVehicles = await Vehicle.find({ registrationNumber: regex }).select("_id");
      filter.$or = [
        { challanId: regex },
        { violationType: regex },
        { location: regex },
        { vehicle: { $in: matchingVehicles.map((v) => v._id) } },
      ];
    }

    const challans = await Challan.find(filter)
      .populate("vehicle", "registrationNumber vehicleType model")
      .populate("owner", "name email phone")
      .sort({ violationDate: -1 });

    return res.json(challans);
  } catch (err) {
    return res.status(500).json({ message: "Failed to load challans.", error: err.message });
  }
});

// POST /api/challans - Admin issues a new challan with automatic fine calculation
router.post("/", protect, requireAdmin, async (req, res) => {
  try {
    const { vehicleId, violationType, location, violationDate, evidenceImage } = req.body;

    if (!vehicleId || !violationType || !location) {
      return res
        .status(400)
        .json({ message: "Vehicle, violation category, and location are required." });
    }

    const fineAmount = VIOLATION_FINES[violationType];
    if (!fineAmount) {
      return res.status(400).json({ message: "Invalid violation category selected." });
    }

    const vehicle = await Vehicle.findById(vehicleId);
    if (!vehicle) {
      return res.status(404).json({ message: "Selected vehicle not found." });
    }

    const count = await Challan.countDocuments();
    const challanId = `TG${1001 + count + Math.floor(Math.random() * 90)}`;

    const challan = await Challan.create({
      challanId,
      vehicle: vehicle._id,
      owner: vehicle.owner,
      violationType,
      fineAmount, // Automatic fine calculation
      location,
      violationDate: violationDate ? new Date(violationDate) : new Date(),
      evidenceImage: evidenceImage || "demo-camera-capture",
      status: "Pending",
      issuedBy: req.auth.id,
    });

    const populated = await Challan.findById(challan._id)
      .populate("vehicle", "registrationNumber vehicleType model")
      .populate("owner", "name email phone");

    return res.status(201).json(populated);
  } catch (err) {
    return res.status(500).json({ message: "Failed to issue challan.", error: err.message });
  }
});

// PUT /api/challans/:id - Admin edits challan details (auto-recalculates fine if violation changes)
router.put("/:id", protect, requireAdmin, async (req, res) => {
  try {
    const { vehicleId, violationType, location, violationDate, status } = req.body;
    const challan = await Challan.findById(req.params.id);

    if (!challan) {
      return res.status(404).json({ message: "Challan not found." });
    }

    if (vehicleId) {
      const vehicle = await Vehicle.findById(vehicleId);
      if (!vehicle) {
        return res.status(404).json({ message: "Selected vehicle not found." });
      }
      challan.vehicle = vehicle._id;
      challan.owner = vehicle.owner;
    }

    if (violationType) {
      const fineAmount = VIOLATION_FINES[violationType];
      if (!fineAmount) {
        return res.status(400).json({ message: "Invalid violation category selected." });
      }
      challan.violationType = violationType;
      challan.fineAmount = fineAmount;
    }

    if (location !== undefined) challan.location = location;
    if (violationDate) challan.violationDate = new Date(violationDate);
    if (status && ["Pending", "Paid", "Disputed", "Cancelled"].includes(status)) {
      challan.status = status;
    }

    await challan.save();

    const populated = await Challan.findById(challan._id)
      .populate("vehicle", "registrationNumber vehicleType model")
      .populate("owner", "name email phone");

    return res.json(populated);
  } catch (err) {
    return res.status(500).json({ message: "Failed to update challan.", error: err.message });
  }
});

// PATCH /api/challans/:id/status - Admin updates challan status
router.patch("/:id/status", protect, requireAdmin, async (req, res) => {
  try {
    const { status } = req.body;
    const allowed = ["Pending", "Paid", "Disputed", "Cancelled"];
    if (!allowed.includes(status)) {
      return res.status(400).json({ message: "Invalid status value." });
    }

    const challan = await Challan.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    )
      .populate("vehicle", "registrationNumber vehicleType model")
      .populate("owner", "name email phone");

    if (!challan) {
      return res.status(404).json({ message: "Challan not found." });
    }

    return res.json(challan);
  } catch (err) {
    return res.status(500).json({ message: "Failed to update challan status.", error: err.message });
  }
});

module.exports = router;
