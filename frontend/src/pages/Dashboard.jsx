import React, { useEffect, useState } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Bar, Doughnut } from "react-chartjs-2";
import { AlertTriangle, Car, CheckCircle, FileText, Users } from "lucide-react";
import api, { getAuthUser } from "../services/api";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

function Dashboard() {
  const user = getAuthUser();
  const isAdmin = user?.role === "admin";

  const [data, setData] = useState(null);
  const [adminUsers, setAdminUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadDashboard() {
      try {
        const res = await api.get("/dashboard");
        setData(res.data);

        if (isAdmin) {
          const usersRes = await api.get("/auth/users");
          setAdminUsers(usersRes.data);
        }
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load dashboard data.");
      } finally {
        setLoading(false);
      }
    }
    loadDashboard();
  }, [isAdmin]);

  if (loading) {
    return (
      <div className="page-content">
        <h1>Dashboard</h1>
        <p>Loading TrafficGuard analytics...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-content">
        <h1>Dashboard</h1>
        <p className="error">{error}</p>
      </div>
    );
  }

  const stats = data?.stats || {};
  const monthlyStats = data?.monthlyStats || [];
  const violationAnalytics = data?.violationAnalytics || [];

  const monthlyChartData = {
    labels: monthlyStats.length ? monthlyStats.map((m) => m.label) : ["No Data"],
    datasets: [
      {
        label: "Paid Fines (₹)",
        data: monthlyStats.length ? monthlyStats.map((m) => m.paid) : [0],
        backgroundColor: "#167c52",
        borderRadius: 6,
      },
      {
        label: "Pending Fines (₹)",
        data: monthlyStats.length ? monthlyStats.map((m) => m.pending) : [0],
        backgroundColor: "#f59e0b",
        borderRadius: 6,
      },
    ],
  };

  const violationChartData = {
    labels: violationAnalytics.map((v) => v.category),
    datasets: [
      {
        data: violationAnalytics.map((v) => v.count),
        backgroundColor: ["#0ea5e9", "#f59e0b", "#6366f1", "#ef4444"],
        borderWidth: 1,
      },
    ],
  };

  return (
    <div className="page-content">
      <div className="page-header">
        <div>
          <h1>{isAdmin ? "Admin Control Dashboard" : "Owner Dashboard"}</h1>
          <p>
            Welcome back, {user?.name}. Overview of traffic fines, vehicles, and violation
            analytics.
          </p>
        </div>
      </div>

      {/* Summary Metric Cards */}
      <div className="stats-container">
        <div className="stat-card">
          <div className="stat-top">
            <h3>Total Traffic Fines</h3>
            <FileText size={20} color="#167c52" />
          </div>
          <h2>{stats.totalChallans || 0}</h2>
          <p className="muted">₹{stats.totalFineAmount || 0} total value</p>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <h3>Pending Fines</h3>
            <AlertTriangle size={20} color="#d97706" />
          </div>
          <h2 className="text-amber">{stats.pendingCount || 0}</h2>
          <p className="muted">₹{stats.pendingAmount || 0} due</p>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <h3>Paid Fines</h3>
            <CheckCircle size={20} color="#167c52" />
          </div>
          <h2>{stats.paidCount || 0}</h2>
          <p className="muted">₹{stats.paidAmount || 0} settled</p>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <h3>Registered Vehicles</h3>
            <Car size={20} color="#0284c7" />
          </div>
          <h2>{stats.vehicleCount || 0}</h2>
          <p className="muted">{stats.openDisputes || 0} open disputes</p>
        </div>
      </div>

      {/* Chart.js Analytics */}
      <div className="grid-2">
        <div className="stat-card">
          <h3>Monthly Fine Statistics</h3>
          <div className="chart-box">
            <Bar
              data={monthlyChartData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { position: "bottom" } },
              }}
            />
          </div>
        </div>

        <div className="stat-card">
          <h3>Traffic Analytics (Common Violations)</h3>
          <div className="chart-box">
            <Doughnut
              data={violationChartData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { position: "bottom" } },
              }}
            />
          </div>
        </div>
      </div>

      {/* Recent Violations & Vehicle Information */}
      <div className="grid-2">
        <div className="stat-card">
          <h3>Recent Violations</h3>
          {data?.recentViolations?.length ? (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Challan ID</th>
                    <th>Vehicle</th>
                    <th>Violation</th>
                    <th>Amount</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {data.recentViolations.map((c) => (
                    <tr key={c._id}>
                      <td><strong>{c.challanId}</strong></td>
                      <td>{c.vehicle?.registrationNumber || "-"}</td>
                      <td>{c.violationType}</td>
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
          ) : (
            <p className="muted">No violations recorded yet.</p>
          )}
        </div>

        <div className="stat-card">
          <h3>Vehicle Information</h3>
          {data?.vehicles?.length ? (
            <div className="list-stack">
              {data.vehicles.map((v) => (
                <div key={v._id} className="mini-item">
                  <div>
                    <strong>{v.registrationNumber}</strong>
                    <p className="muted">
                      {v.vehicleType} {v.model ? `• ${v.model}` : ""}
                    </p>
                  </div>
                  <span className="badge badge-info">{v.color || "Registered"}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="muted">No vehicles registered yet.</p>
          )}
        </div>
      </div>

      {/* Admin Registered Users Table */}
      {isAdmin && (
        <div className="stat-card">
          <div className="stat-top">
            <h3>Registered Vehicle Owners ({adminUsers.length})</h3>
            <Users size={20} color="#167c52" />
          </div>
          {adminUsers.length ? (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Address</th>
                  </tr>
                </thead>
                <tbody>
                  {adminUsers.map((u) => (
                    <tr key={u._id}>
                      <td><strong>{u.name}</strong></td>
                      <td>{u.email}</td>
                      <td>{u.phone || "-"}</td>
                      <td>{u.address || "-"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="muted">No owners registered yet.</p>
          )}
        </div>
      )}
    </div>
  );
}

export default Dashboard;
