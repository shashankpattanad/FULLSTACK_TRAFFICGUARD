import React, { useEffect, useState } from "react";
import { Car, Edit2, Eye, Plus, Trash2 } from "lucide-react";
import api, { getAuthUser } from "../services/api";

const INITIAL_FORM = {
  registrationNumber: "",
  vehicleType: "Car",
  model: "",
  color: "",
};

function Vehicles() {
  const user = getAuthUser();
  const isAdmin = user?.role === "admin";

  const [vehicles, setVehicles] = useState([]);
  const [form, setForm] = useState(INITIAL_FORM);
  const [editingId, setEditingId] = useState(null);
  const [historyData, setHistoryData] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const loadVehicles = async () => {
    try {
      const res = await api.get("/vehicles");
      setVehicles(res.data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load vehicles.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadVehicles();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    try {
      if (editingId) {
        await api.put(`/vehicles/${editingId}`, form);
        setMessage("Vehicle information updated.");
      } else {
        await api.post("/vehicles", form);
        setMessage("Vehicle registered successfully.");
      }
      setForm(INITIAL_FORM);
      setEditingId(null);
      await loadVehicles();
    } catch (err) {
      setError(err.response?.data?.message || "Could not save vehicle.");
    }
  };

  const handleEdit = (vehicle) => {
    setEditingId(vehicle._id);
    setForm({
      registrationNumber: vehicle.registrationNumber,
      vehicleType: vehicle.vehicleType,
      model: vehicle.model || "",
      color: vehicle.color || "",
    });
    setMessage("");
    setError("");
  };

  const handleDelete = async (id) => {
    setError("");
    setMessage("");
    try {
      await api.delete(`/vehicles/${id}`);
      if (historyData?.vehicle?._id === id) setHistoryData(null);
      setMessage("Vehicle deleted.");
      await loadVehicles();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete vehicle.");
    }
  };

  const viewFineHistory = async (id) => {
    setError("");
    try {
      const res = await api.get(`/vehicles/${id}/challans`);
      setHistoryData(res.data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch fine history.");
    }
  };

  return (
    <div className="page-content">
      <h1>{isAdmin ? "All Registered Vehicles" : "My Vehicles"}</h1>
      <p>
        Register demo vehicles (e.g. KA 12 AB 1234, GA 14 AB 5678), edit details, and
        check vehicle-wise violation history.
      </p>

      {/* Register / Edit Vehicle Form */}
      <div className="stat-card">
        <h3>{editingId ? "Edit Vehicle Information" : "Register a New Vehicle"}</h3>
        <form onSubmit={handleSubmit} className="form-grid">
          <div>
            <label>Registration Number</label>
            <input
              type="text"
              placeholder="e.g. KA 12 AB 1234"
              value={form.registrationNumber}
              onChange={(e) =>
                setForm({ ...form, registrationNumber: e.target.value })
              }
              required
            />
          </div>

          <div>
            <label>Vehicle Type</label>
            <select
              value={form.vehicleType}
              onChange={(e) => setForm({ ...form, vehicleType: e.target.value })}
            >
              <option value="Car">Car</option>
              <option value="Bike">Bike</option>
              <option value="Scooter">Scooter</option>
              <option value="Auto">Auto</option>
              <option value="Truck">Truck</option>
            </select>
          </div>

          <div>
            <label>Model</label>
            <input
              type="text"
              placeholder="e.g. Hyundai i20"
              value={form.model}
              onChange={(e) => setForm({ ...form, model: e.target.value })}
            />
          </div>

          <div>
            <label>Color</label>
            <input
              type="text"
              placeholder="e.g. White"
              value={form.color}
              onChange={(e) => setForm({ ...form, color: e.target.value })}
            />
          </div>

          <div className="form-actions">
            <button type="submit">
              <Plus size={16} /> {editingId ? "Update Vehicle" : "Register Vehicle"}
            </button>
            {editingId && (
              <button
                type="button"
                className="btn-secondary"
                onClick={() => {
                  setEditingId(null);
                  setForm(INITIAL_FORM);
                }}
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        {message && <p className="success-msg">{message}</p>}
        {error && <p className="error">{error}</p>}
      </div>

      {/* Vehicle List */}
      {loading ? (
        <div className="stat-card">Loading vehicles...</div>
      ) : vehicles.length === 0 ? (
        <div className="stat-card">No vehicles registered yet.</div>
      ) : (
        <div className="cards-grid">
          {vehicles.map((v) => (
            <div key={v._id} className="stat-card">
              <div className="stat-top">
                <h3>
                  <Car size={18} /> {v.registrationNumber}
                </h3>
                <span className="badge badge-info">{v.vehicleType}</span>
              </div>

              <p>Model: {v.model || "Not specified"}</p>
              <p>Color: {v.color || "Not specified"}</p>
              {isAdmin && v.owner && (
                <p className="muted">
                  Owner: {v.owner.name} ({v.owner.email})
                </p>
              )}
              <p className="muted">
                Challans: {v.totalChallans || 0} total • {v.pendingChallans || 0} pending
                {v.pendingAmount ? ` (₹${v.pendingAmount})` : ""}
              </p>

              <div className="card-actions">
                <button
                  type="button"
                  className="btn-small"
                  onClick={() => viewFineHistory(v._id)}
                >
                  <Eye size={14} /> Fine History
                </button>
                <button
                  type="button"
                  className="btn-small btn-secondary"
                  onClick={() => handleEdit(v)}
                >
                  <Edit2 size={14} /> Edit
                </button>
                <button
                  type="button"
                  className="btn-small btn-danger"
                  onClick={() => handleDelete(v._id)}
                >
                  <Trash2 size={14} /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Vehicle-wise Fine History */}
      {historyData && (
        <div className="stat-card">
          <div className="stat-top">
            <h3>
              Violation & Fine History: {historyData.vehicle.registrationNumber} (
              {historyData.vehicle.vehicleType})
            </h3>
            <button
              type="button"
              className="btn-small btn-secondary"
              onClick={() => setHistoryData(null)}
            >
              Close
            </button>
          </div>

          {historyData.challans.length === 0 ? (
            <p className="muted">Clean record! No traffic violations for this vehicle.</p>
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Challan ID</th>
                    <th>Violation</th>
                    <th>Location</th>
                    <th>Date</th>
                    <th>Fine</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {historyData.challans.map((c) => (
                    <tr key={c._id}>
                      <td><strong>{c.challanId}</strong></td>
                      <td>{c.violationType}</td>
                      <td>{c.location}</td>
                      <td>{new Date(c.violationDate).toLocaleDateString()}</td>
                      <td>₹{c.fineAmount}</td>
                      <td>
                        <span className={`badge badge-${c.status.toLowerCase()}`}>
                          {c.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default Vehicles;
