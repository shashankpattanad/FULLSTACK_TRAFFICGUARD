import React, { useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Camera, Edit2, Plus, QrCode, Search } from "lucide-react";
import api, { getAuthUser } from "../services/api";

const VIOLATION_AMOUNTS = {
  "No Helmet": 500,
  "Signal Violation": 1000,
  "No Seat Belt": 1000,
  "Over-Speeding": 2000,
};

function TrafficFines() {
  const user = getAuthUser();
  const isAdmin = user?.role === "admin";

  const [challans, setChallans] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedEvidence, setSelectedEvidence] = useState(null);
  const [selectedQr, setSelectedQr] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // Admin: New / Edit Challan Form
  const [editingId, setEditingId] = useState(null);
  const [newChallan, setNewChallan] = useState({
    vehicleId: "",
    violationType: "No Helmet",
    location: "",
    violationDate: new Date().toISOString().slice(0, 10),
  });

  const loadChallans = async (query = search, status = statusFilter) => {
    try {
      const res = await api.get("/challans", {
        params: { search: query, status },
      });
      setChallans(res.data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load traffic fines.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadChallans();
    if (isAdmin) {
      api
        .get("/vehicles")
        .then((res) => {
          setVehicles(res.data);
          if (res.data.length > 0) {
            setNewChallan((prev) => ({ ...prev, vehicleId: res.data[0]._id }));
          }
        })
        .catch(() => {});
    }
  }, [isAdmin]);

  const handleSearch = (e) => {
    e.preventDefault();
    loadChallans(search, statusFilter);
  };

  const handleCreateChallan = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    try {
      if (editingId) {
        await api.put(`/challans/${editingId}`, newChallan);
        setMessage("Challan updated successfully!");
        setEditingId(null);
      } else {
        await api.post("/challans", newChallan);
        setMessage("New challan issued with auto-calculated fine!");
      }
      setNewChallan((prev) => ({ ...prev, location: "" }));
      await loadChallans();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          (editingId ? "Failed to update challan." : "Failed to issue challan.")
      );
    }
  };

  const handleEditChallan = (challan) => {
    setEditingId(challan._id);
    setNewChallan({
      vehicleId: challan.vehicle?._id || "",
      violationType: challan.violationType,
      location: challan.location || "",
      violationDate: challan.violationDate
        ? new Date(challan.violationDate).toISOString().slice(0, 10)
        : new Date().toISOString().slice(0, 10),
    });
    setMessage("");
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleStatusChange = async (id, nextStatus) => {
    setError("");
    setMessage("");
    try {
      await api.patch(`/challans/${id}/status`, { status: nextStatus });
      setMessage("Challan status updated.");
      await loadChallans();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update status.");
    }
  };

  return (
    <div className="page-content">
      <h1>Traffic Fines & Challans</h1>
      <p>
        Search using Challan ID or vehicle number, inspect violation details, demo evidence,
        and scan QR Code challans.
      </p>

      {/* Admin: Issue / Edit Challan with Automatic Fine Calculation */}
      {isAdmin && (
        <div className="stat-card">
          <h3>
            {editingId
              ? "Edit Traffic Challan (Admin)"
              : "Issue New Traffic Challan (Admin)"}
          </h3>
          <form onSubmit={handleCreateChallan} className="form-grid">
            <div>
              <label>Select Vehicle</label>
              <select
                value={newChallan.vehicleId}
                onChange={(e) =>
                  setNewChallan({ ...newChallan, vehicleId: e.target.value })
                }
                required
              >
                <option value="">-- Choose Registered Vehicle --</option>
                {vehicles.map((v) => (
                  <option key={v._id} value={v._id}>
                    {v.registrationNumber} ({v.vehicleType})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label>Violation Category</label>
              <select
                value={newChallan.violationType}
                onChange={(e) =>
                  setNewChallan({ ...newChallan, violationType: e.target.value })
                }
              >
                {Object.keys(VIOLATION_AMOUNTS).map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label>Auto-Calculated Fine</label>
              <input
                type="text"
                value={`₹${VIOLATION_AMOUNTS[newChallan.violationType]}`}
                readOnly
                className="readonly-input"
              />
            </div>

            <div>
              <label>Location</label>
              <input
                type="text"
                placeholder="e.g. MG Road Signal"
                value={newChallan.location}
                onChange={(e) =>
                  setNewChallan({ ...newChallan, location: e.target.value })
                }
                required
              />
            </div>

            <div>
              <label>Violation Date</label>
              <input
                type="date"
                value={newChallan.violationDate}
                onChange={(e) =>
                  setNewChallan({ ...newChallan, violationDate: e.target.value })
                }
              />
            </div>

            <div className="form-actions">
              <button type="submit">
                <Plus size={16} /> {editingId ? "Update Challan" : "Generate Challan"}
              </button>
              {editingId && (
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => {
                    setEditingId(null);
                    setNewChallan((prev) => ({ ...prev, location: "" }));
                  }}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>
      )}

      {/* Search & Filter Bar */}
      <div className="stat-card">
        <form onSubmit={handleSearch} className="search-bar">
          <div className="search-input-wrap">
            <Search size={18} color="#64748b" />
            <input
              type="text"
              placeholder="Search by Challan ID (e.g. TG1001) or Vehicle Number..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => {
              const next = e.target.value;
              setStatusFilter(next);
              loadChallans(search, next);
            }}
          >
            <option value="All">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Paid">Paid</option>
            <option value="Disputed">Disputed</option>
            <option value="Cancelled">Cancelled</option>
          </select>

          <button type="submit">Search</button>
        </form>

        {message && <p className="success-msg">{message}</p>}
        {error && <p className="error">{error}</p>}
      </div>

      {/* Challans List */}
      {loading ? (
        <div className="stat-card">Loading challans...</div>
      ) : challans.length === 0 ? (
        <div className="stat-card">No matching traffic challans found.</div>
      ) : (
        <div className="cards-grid">
          {challans.map((c) => (
            <div key={c._id} className="stat-card">
              <div className="stat-top">
                <h3>Challan ID: {c.challanId}</h3>
                <span className={`badge badge-${c.status.toLowerCase()}`}>
                  {c.status}
                </span>
              </div>

              <p>
                <strong>Violation:</strong> {c.violationType}
              </p>
              <p>
                <strong>Vehicle:</strong> {c.vehicle?.registrationNumber} (
                {c.vehicle?.vehicleType})
              </p>
              <p>
                <strong>Fine Amount:</strong> ₹{c.fineAmount}
              </p>
              <p>
                <strong>Location:</strong> {c.location}
              </p>
              <p>
                <strong>Violation Date:</strong>{" "}
                {new Date(c.violationDate).toLocaleDateString()}
              </p>

              <div className="card-actions">
                <button
                  type="button"
                  className="btn-small btn-secondary"
                  onClick={() => setSelectedEvidence(c)}
                >
                  <Camera size={14} /> Evidence Image
                </button>
                <button
                  type="button"
                  className="btn-small"
                  onClick={() => setSelectedQr(c)}
                >
                  <QrCode size={14} /> QR Challan
                </button>
              </div>

              {isAdmin && (
                <div className="admin-inline">
                  <button
                    type="button"
                    className="btn-small btn-secondary"
                    onClick={() => handleEditChallan(c)}
                  >
                    <Edit2 size={14} /> Edit
                  </button>
                  <label>Status:</label>
                  <select
                    value={c.status}
                    onChange={(e) => handleStatusChange(c._id, e.target.value)}
                  >
                    <option value="Pending">Pending</option>
                    <option value="Paid">Paid</option>
                    <option value="Disputed">Disputed</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Demo Evidence Modal */}
      {selectedEvidence && (
        <div className="modal-backdrop" onClick={() => setSelectedEvidence(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h3>Demo Traffic Camera Evidence — {selectedEvidence.challanId}</h3>
            <div className="evidence-box">
              <svg viewBox="0 0 360 180" className="evidence-svg">
                <rect width="360" height="180" rx="10" fill="#0f172a" />
                <rect x="20" y="130" width="320" height="28" fill="#334155" />
                <line
                  x1="30"
                  y1="144"
                  x2="330"
                  y2="144"
                  stroke="#facc15"
                  strokeDasharray="16 12"
                  strokeWidth="3"
                />
                <circle cx="315" cy="36" r="14" fill="#ef4444" />
                <rect x="95" y="72" width="150" height="58" rx="12" fill="#38bdf8" />
                <circle cx="130" cy="132" r="15" fill="#cbd5e1" />
                <circle cx="215" cy="132" r="15" fill="#cbd5e1" />
                <rect x="132" y="102" width="78" height="18" rx="3" fill="#ffffff" />
                <text
                  x="171"
                  y="115"
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight="bold"
                  fill="#0f172a"
                >
                  {selectedEvidence.vehicle?.registrationNumber || "DEMO PLATE"}
                </text>
                <text x="20" y="28" fontSize="11" fill="#86efac">
                  CAM-04 • {selectedEvidence.location}
                </text>
                <text x="20" y="46" fontSize="11" fill="#f8fafc">
                  {selectedEvidence.violationType} | ₹{selectedEvidence.fineAmount}
                </text>
              </svg>
            </div>
            <p className="muted">
              Academic prototype camera snapshot for Challan{" "}
              <strong>{selectedEvidence.challanId}</strong>.
            </p>
            <button type="button" onClick={() => setSelectedEvidence(null)}>
              Close
            </button>
          </div>
        </div>
      )}

      {/* QR Code Challan Modal */}
      {selectedQr && (
        <div className="modal-backdrop" onClick={() => setSelectedQr(null)}>
          <div className="modal-card center" onClick={(e) => e.stopPropagation()}>
            <h3>QR Code Challan — {selectedQr.challanId}</h3>
            <div className="qr-wrap">
              <QRCodeSVG
                value={JSON.stringify({
                  challanId: selectedQr.challanId,
                  vehicle: selectedQr.vehicle?.registrationNumber,
                  violation: selectedQr.violationType,
                  amount: selectedQr.fineAmount,
                  status: selectedQr.status,
                })}
                size={180}
              />
            </div>
            <p>
              <strong>{selectedQr.vehicle?.registrationNumber}</strong> —{" "}
              {selectedQr.violationType} (₹{selectedQr.fineAmount})
            </p>
            <p className="muted">Scan to verify challan details in TrafficGuard.</p>
            <button type="button" onClick={() => setSelectedQr(null)}>
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default TrafficFines;
