const express = require("express");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const Admin = require("../models/Admin");
const { protect, requireAdmin } = require("../middleware/auth");

const router = express.Router();

// POST /api/auth/register - Register a new Vehicle Owner
router.post("/register", async (req, res) => {
  try {
    const { name, email, password, phone, address } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "Name, email, and password are required." });
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(400).json({ message: "An account with this email already exists." });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      phone: phone || "",
      address: address || "",
    });

    return res.status(201).json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: "user",
      },
    });
  } catch (err) {
    return res.status(500).json({ message: "Registration failed.", error: err.message });
  }
});

// POST /api/auth/login - Login as Vehicle Owner or Traffic Admin
router.post("/login", async (req, res) => {
  try {
    const { email, password, role = "user" } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required." });
    }

    const normalizedEmail = email.toLowerCase();
    const Model = role === "admin" ? Admin : User;
    const account = await Model.findOne({ email: normalizedEmail });

    if (!account) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const isMatch = await bcrypt.compare(password, account.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    return res.json({
      user: {
        id: account._id,
        name: account.name,
        email: account.email,
        badgeId: account.badgeId || undefined,
        role,
      },
    });
  } catch (err) {
    return res.status(500).json({ message: "Login failed.", error: err.message });
  }
});

// GET /api/auth/users - Admin: view registered vehicle owners
router.get("/users", protect, requireAdmin, async (req, res) => {
  try {
    const users = await User.find().select("-password").sort({ createdAt: -1 });
    return res.json(users);
  } catch (err) {
    return res.status(500).json({ message: "Failed to load users.", error: err.message });
  }
});

module.exports = router;
