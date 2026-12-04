const express = require("express");
const Challan = require("../models/Challan");
const Vehicle = require("../models/Vehicle");
const Dispute = require("../models/Dispute");
const { protect } = require("../middleware/auth");

const router = express.Router();

const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// GET /api/dashboard - Aggregated stats, recent violations, vehicles, and Chart.js analytics
router.get("/", protect, async (req, res) => {
  try {
    const scopeFilter = req.auth.role === "admin" ? {} : { owner: req.auth.id };

    const [challans, vehicles, openDisputes] = await Promise.all([
      Challan.find(scopeFilter)
        .populate("vehicle", "registrationNumber vehicleType model")
        .populate("owner", "name email")
        .sort({ violationDate: -1 }),
      Vehicle.find(scopeFilter).sort({ createdAt: -1 }),
      Dispute.countDocuments({ ...scopeFilter, status: { $in: ["Pending", "Under Review"] } }),
    ]);

    const pendingChallans = challans.filter((c) => c.status === "Pending" || c.status === "Disputed");
    const paidChallans = challans.filter((c) => c.status === "Paid");

    // Monthly fine statistics (for Chart.js Bar chart)
    const monthlyMap = {};
    challans.forEach((c) => {
      const dt = new Date(c.violationDate);
      const key = `${MONTH_NAMES[dt.getMonth()]} ${dt.getFullYear()}`;
      if (!monthlyMap[key]) {
        monthlyMap[key] = { label: key, total: 0, paid: 0, pending: 0 };
      }
      monthlyMap[key].total += c.fineAmount;
      if (c.status === "Paid") monthlyMap[key].paid += c.fineAmount;
      if (c.status === "Pending" || c.status === "Disputed") monthlyMap[key].pending += c.fineAmount;
    });

    // Traffic analytics by violation category (for Chart.js Doughnut chart)
    const categoryCounts = {
      "No Helmet": 0,
      "Signal Violation": 0,
      "No Seat Belt": 0,
      "Over-Speeding": 0,
    };
    challans.forEach((c) => {
      categoryCounts[c.violationType] = (categoryCounts[c.violationType] || 0) + 1;
    });

    return res.json({
      stats: {
        totalChallans: challans.length,
        totalFineAmount: challans.reduce((s, c) => s + c.fineAmount, 0),
        pendingCount: pendingChallans.length,
        pendingAmount: pendingChallans.reduce((s, c) => s + c.fineAmount, 0),
        paidCount: paidChallans.length,
        paidAmount: paidChallans.reduce((s, c) => s + c.fineAmount, 0),
        vehicleCount: vehicles.length,
        openDisputes,
      },
      recentViolations: challans.slice(0, 5),
      vehicles: vehicles.slice(0, 5),
      monthlyStats: Object.values(monthlyMap).reverse(),
      violationAnalytics: Object.entries(categoryCounts).map(([category, count]) => ({
        category,
        count,
      })),
    });
  } catch (err) {
    return res.status(500).json({ message: "Failed to load dashboard data.", error: err.message });
  }
});

module.exports = router;
