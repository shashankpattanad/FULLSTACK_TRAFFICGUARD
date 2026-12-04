# TrafficGuard – Smart Traffic Fine Management System

TrafficGuard is a full-stack **MERN + MongoDB** web application inspired by India's e-Challan system. It enables vehicle owners to manage registered vehicles, view traffic violations, simulate fine payments, download digital receipts, and submit disputes, while providing Traffic Administrators with tools to issue/edit challans, verify payments, review disputes, and monitor traffic analytics.

---

## Tech Stack

- **Frontend:** React.js (Vite), React Router, Axios, Chart.js (`react-chartjs-2`), `qrcode.react`, `lucide-react`
- **Backend:** Node.js, Express.js
- **Database:** MongoDB Atlas with Mongoose
- **Security:** `bcryptjs` password hashing

---

## Core Features

1. **Dashboard:** Total, pending, and paid fine summary cards, recent violations, vehicle overview, monthly fine statistics, and violation category analytics (Chart.js).
2. **My Vehicles:** Register demo vehicles (e.g., `KA 12 AB 1234`, `GA 14 AB 5678`), edit/delete vehicle details, and view vehicle-wise fine history.
3. **Traffic Fines:** Search by Challan ID or vehicle number, view demo camera evidence, generate scannable **QR Code Challans**, and (for Admins) issue or edit challans with **Automatic Fine Calculation**:
   - `No Helmet`: ₹500
   - `Signal Violation`: ₹1,000
   - `No Seat Belt`: ₹1,000
   - `Over-Speeding`: ₹2,000
4. **Payments & Disputes:** Simulated 4-method payment modal (`UPI`, `Debit Card`, `Credit Card`, `Net Banking`), downloadable `.txt` **Digital Receipts**, transaction history, and dispute submission/review workflow.

---

## Project Structure

```text
TRAFFICGUARD/
├── backend/
│   ├── config/         # MongoDB connection & violation fine mapping
│   ├── middleware/     # Auth & Admin role middleware
│   ├── models/         # User, Admin, Vehicle, Challan, Payment, Dispute
│   ├── routes/         # REST API endpoints
│   ├── seed/           # Demo data seeder (npm run seed)
│   └── server.js
└── frontend/
    ├── src/
    │   ├── assets/     # Background illustrations
    │   ├── components/ # Shared Layout & Navbar
    │   ├── pages/      # Login, Dashboard, Vehicles, TrafficFines, PaymentsDisputes
    │   └── services/   # Axios API client
    └── vite.config.js
```

---

## Getting Started

### 1. Backend Setup
```powershell
cd backend
npm install
```
Create `backend/.env` (see `backend/.env.example`):
```env
PORT=5000
MONGO_URI=your_mongodb_atlas_connection_string
```
Seed demo data (optional):
```powershell
npm run seed
```
Start the backend server:
```powershell
npm run dev
```

### 2. Frontend Setup
```powershell
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173/` in your browser.
