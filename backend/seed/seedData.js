require("dotenv").config();
const bcrypt = require("bcryptjs");
const connectDB = require("../config/db");
const User = require("../models/User");
const Admin = require("../models/Admin");
const Vehicle = require("../models/Vehicle");
const Challan = require("../models/Challan");
const Payment = require("../models/Payment");
const Dispute = require("../models/Dispute");
const { VIOLATION_FINES } = require("../config/fines");

/**
 * Populates MongoDB Atlas with the exact demo vehicles, violations, and accounts
 * described in the TrafficGuard project plan.
 */
async function seed() {
  await connectDB();

  await Promise.all([
    User.deleteMany({}),
    Admin.deleteMany({}),
    Vehicle.deleteMany({}),
    Challan.deleteMany({}),
    Payment.deleteMany({}),
    Dispute.deleteMany({}),
  ]);

  const ownerPassword = await bcrypt.hash("User@123", 10);
  const adminPassword = await bcrypt.hash("Admin@123", 10);

  const owner = await User.create({
    name: "Rahul Sharma",
    email: "user@example.com",
    password: ownerPassword,
    phone: "9876543210",
    address: "Bengaluru, Karnataka",
  });

  const admin = await Admin.create({
    name: "Inspector Vikram Rao",
    email: "admin@example.com",
    password: adminPassword,
    badgeId: "TG-ADMIN-01",
    department: "City Traffic Enforcement",
  });

  // Vehicles matching the handwritten notebook examples
  const car = await Vehicle.create({
    owner: owner._id,
    registrationNumber: "KA 12 AB 1234",
    vehicleType: "Car",
    model: "Hyundai i20",
    color: "White",
  });

  const bike = await Vehicle.create({
    owner: owner._id,
    registrationNumber: "GA 14 AB 5678",
    vehicleType: "Bike",
    model: "Royal Enfield Classic 350",
    color: "Black",
  });

  const challan1 = await Challan.create({
    challanId: "TG1001",
    vehicle: bike._id,
    owner: owner._id,
    violationType: "No Helmet",
    fineAmount: VIOLATION_FINES["No Helmet"],
    location: "MG Road Junction",
    violationDate: new Date("2026-10-12"),
    evidenceImage: "demo-camera-capture",
    status: "Pending",
    issuedBy: admin._id,
  });

  const challan2 = await Challan.create({
    challanId: "TG1002",
    vehicle: car._id,
    owner: owner._id,
    violationType: "Signal Violation",
    fineAmount: VIOLATION_FINES["Signal Violation"],
    location: "Indiranagar 100ft Road",
    violationDate: new Date("2026-10-20"),
    evidenceImage: "demo-camera-capture",
    status: "Paid",
    issuedBy: admin._id,
  });

  const challan3 = await Challan.create({
    challanId: "TG1003",
    vehicle: car._id,
    owner: owner._id,
    violationType: "No Seat Belt",
    fineAmount: VIOLATION_FINES["No Seat Belt"],
    location: "Outer Ring Road",
    violationDate: new Date("2026-11-05"),
    evidenceImage: "demo-camera-capture",
    status: "Disputed",
    issuedBy: admin._id,
  });

  const challan4 = await Challan.create({
    challanId: "TG1004",
    vehicle: car._id,
    owner: owner._id,
    violationType: "Over-Speeding",
    fineAmount: VIOLATION_FINES["Over-Speeding"],
    location: "Airport Expressway",
    violationDate: new Date("2026-11-18"),
    evidenceImage: "demo-camera-capture",
    status: "Pending",
    issuedBy: admin._id,
  });

  await Payment.create({
    receiptNumber: "RCPT-100201",
    challan: challan2._id,
    owner: owner._id,
    amount: challan2.fineAmount,
    paymentMethod: "UPI",
    transactionId: "TXN99887766",
    status: "Verified",
    paidAt: new Date("2026-10-22"),
  });

  await Dispute.create({
    challan: challan3._id,
    owner: owner._id,
    reason: "Wrong Vehicle Captured",
    description: "Camera image appears blurry; seat belt was fastened during driving.",
    status: "Under Review",
  });

  console.log("Seeded TrafficGuard database successfully!");
  console.log("Demo Owner -> user@example.com / User@123");
  console.log("Demo Admin -> admin@example.com / Admin@123");
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err.message);
  process.exit(1);
});
