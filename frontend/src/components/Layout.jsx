import React from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { ShieldCheck, LogOut } from "lucide-react";
import { clearAuth, getAuthUser } from "../services/api";

function Layout() {
  const navigate = useNavigate();
  const user = getAuthUser();

  const handleLogout = () => {
    clearAuth();
    navigate("/");
  };

  return (
    <div className="app-layout">
      <nav className="navbar">
        <div className="nav-brand">
          <ShieldCheck size={24} color="#86efac" />
          <h2>TrafficGuard</h2>
        </div>

        <div className="nav-links">
          <NavLink to="/dashboard">Dashboard</NavLink>
          <NavLink to="/vehicles">My Vehicles</NavLink>
          <NavLink to="/fines">Traffic Fines</NavLink>
          <NavLink to="/payments">Payments & Disputes</NavLink>
        </div>

        <div className="nav-user">
          {user && (
            <span className="user-badge">
              {user.name} ({user.role === "admin" ? "Admin" : "Owner"})
            </span>
          )}
          <button onClick={handleLogout} className="logout-btn">
            <LogOut size={15} /> Logout
          </button>
        </div>
      </nav>

      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}

export default Layout;
