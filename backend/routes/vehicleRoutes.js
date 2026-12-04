const express = require("express");
const Vehicle = require("../models/Vehicle");
const Challan = require("../models/Challan");
const { protect } = require("../middleware/auth");

const router = express.Router();

// GET /api/vehicles - List vehicles (owner sees theirs, admin sees all)
router.get("/", protect, async (req, res) => {
  try {
    const filter = req.auth.role === "admin" ? {} : { owner: req.auth.id };
    const vehicles = await Vehicle.find(filter)
      .populate("owner", "name email phone")
      .sort({ createdAt: -1 });

    // Attach quick challan counts per vehicle
    const challans = await Challan.find(
      req.auth.role === "admin" ? {} : { owner: req.auth.id }
    ).select("vehicle status fineAmount");

    const enriched = vehicles.map((v) => {
      const vChallans = challans.filter((c) => String(c.vehicle) === String(v._id));
      const pendingFines = vChallans.filter((c) => c.status === "Pending" || c.status === "Disputed");
      return {
        ...v.toObject(),
        totalChallans: vChallans.length,
        pendingChallans: pendingFines.length,
        pendingAmount: pendingFines.reduce((sum, c) => sum + c.fineAmount, 0),
      };
    });

    return res.json(enriched);
  } catch (err) {
    return res.status(500).json({ message: "Failed to load vehicles.", error: err.message });
  }
});

// POST /api/vehicles - Register a new vehicle
router.post("/", protect, async (req, res) => {
  try {
    const { registrationNumber, vehicleType, model, color, ownerId } = req.body;

    if (!registrationNumber || !vehicleType) {
      return res.status(400).json({ message: "Registration number and vehicle type are required." });
    }

    const formattedReg = registrationNumber.trim().toUpperCase();
    const existing = await Vehicle.findOne({ registrationNumber: formattedReg });
    if (existing) {
      return res.status(400).json({ message: "This registration number is already registered." });
    }

    const targetOwner = req.auth.role === "admin" && ownerId ? ownerId : req.auth.id;
    const vehicle = await Vehicle.create({
      owner: targetOwner,
      registrationNumber: formattedReg,
      vehicleType,
      model: model || "",
      color: color || "",
    });

    return res.status(201).json(vehicle);
  } catch (err) {
    return res.status(500).json({ message: "Failed to register vehicle.", error: err.message });
  }
});

// PUT /api/vehicles/:id - Edit vehicle information
router.put("/:id", protect, async (req, res) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id);
    if (!vehicle) {
      return res.status(404).json({ message: "Vehicle not found." });
    }

    if (req.auth.role !== "admin" && String(vehicle.owner) !== req.auth.id) {
      return res.status(403).json({ message: "Not authorized to edit this vehicle." });
    }

    const { registrationNumber, vehicleType, model, color } = req.body;
    if (registrationNumber) vehicle.registrationNumber = registrationNumber.trim().toUpperCase();
    if (vehicleType) vehicle.vehicleType = vehicleType;
    if (model !== undefined) vehicle.model = model;
    if (color !== undefined) vehicle.color = color;

    await vehicle.save();
    return res.json(vehicle);
  } catch (err) {
    return res.status(500).json({ message: "Failed to update vehicle.", error: err.message });
  }
});

// DELETE /api/vehicles/:id - Delete a vehicle
router.delete("/:id", protect, async (req, res) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id);
    if (!vehicle) {
      return res.status(404).json({ message: "Vehicle not found." });
    }

    if (req.auth.role !== "admin" && String(vehicle.owner) !== req.auth.id) {
      return res.status(403).json({ message: "Not authorized to delete this vehicle." });
    }

    await vehicle.deleteOne();
    return res.json({ message: "Vehicle deleted successfully." });
  } catch (err) {
    return res.status(500).json({ message: "Failed to delete vehicle.", error: err.message });
  }
});

// GET /api/vehicles/:id/challans - View vehicle-wise fine history & violation records
router.get("/:id/challans", protect, async (req, res) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id);
    if (!vehicle) {
      return res.status(404).json({ message: "Vehicle not found." });
    }

    if (req.auth.role !== "admin" && String(vehicle.owner) !== req.auth.id) {
      return res.status(403).json({ message: "Not authorized to view these records." });
    }

    const challans = await Challan.find({ vehicle: vehicle._id }).sort({ violationDate: -1 });
    return res.json({ vehicle, challans });
  } catch (err) {
    return res.status(500).json({ message: "Failed to load vehicle fine history.", error: err.message });
  }
});

module.exports = router;
